from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
from models import db, Course
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

@app.route('/')
def index():
    courses = Course.query.order_by(Course.created_at.desc()).limit(8).all()
    return render_template('index.html', courses=courses)

@app.route('/api/courses')
def api_courses():
    courses = Course.query.order_by(Course.created_at.desc()).all()
    return jsonify([course.to_dict() for course in courses])

@app.route('/api/courses/<int:course_id>')
def api_course(course_id):
    course = Course.query.get_or_404(course_id)
    return jsonify(course.to_dict())

# Admin Routes
@app.route('/admin')
def admin_list():
    courses = Course.query.order_by(Course.created_at.desc()).all()
    return render_template('admin/list.html', courses=courses)

@app.route('/admin/courses/new')
def admin_new():
    return render_template('admin/form.html', course=None)

@app.route('/admin/courses', methods=['POST'])
def admin_create():
    try:
        course = Course(
            title=request.form['title'],
            description=request.form['description'],
            duration=request.form['duration'],
            rating=float(request.form['rating']) if request.form['rating'] else 0.0,
            price=float(request.form['price']) if request.form['price'] else 0.00,
            original_price=float(request.form['original_price']) if request.form['original_price'] else 0.00,
            image=request.form['image'],
            category=request.form['category']
        )
        db.session.add(course)
        db.session.commit()
        flash('Course created successfully!', 'success')
    except Exception as e:
        db.session.rollback()
        flash(f'Error creating course: {str(e)}', 'error')
    return redirect(url_for('admin_list'))

@app.route('/admin/courses/<int:course_id>/edit')
def admin_edit(course_id):
    course = Course.query.get_or_404(course_id)
    return render_template('admin/form.html', course=course)

@app.route('/admin/courses/<int:course_id>', methods=['POST'])
def admin_update(course_id):
    course = Course.query.get_or_404(course_id)
    try:
        course.title = request.form['title']
        course.description = request.form['description']
        course.duration = request.form['duration']
        course.rating = float(request.form['rating']) if request.form['rating'] else 0.0
        course.price = float(request.form['price']) if request.form['price'] else 0.00
        course.original_price = float(request.form['original_price']) if request.form['original_price'] else 0.00
        course.image = request.form['image']
        course.category = request.form['category']
        db.session.commit()
        flash('Course updated successfully!', 'success')
    except Exception as e:
        db.session.rollback()
        flash(f'Error updating course: {str(e)}', 'error')
    return redirect(url_for('admin_list'))

@app.route('/admin/courses/<int:course_id>/delete', methods=['POST'])
def admin_delete(course_id):
    course = Course.query.get_or_404(course_id)
    try:
        db.session.delete(course)
        db.session.commit()
        flash('Course deleted successfully!', 'success')
    except Exception as e:
        db.session.rollback()
        flash(f'Error deleting course: {str(e)}', 'error')
    return redirect(url_for('admin_list'))

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)