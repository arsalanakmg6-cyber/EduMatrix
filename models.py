from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Course(db.Model):
    __tablename__ = 'course'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    duration = db.Column(db.String(50))
    rating = db.Column(db.Numeric(2, 1), default=0.0)
    price = db.Column(db.Numeric(10, 2), default=0.00)
    original_price = db.Column(db.Numeric(10, 2), default=0.00)
    image = db.Column(db.String(500))
    category = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'duration': self.duration,
            'rating': float(self.rating) if self.rating else 0.0,
            'price': float(self.price) if self.price else 0.00,
            'original_price': float(self.original_price) if self.original_price else 0.00,
            'image': self.image,
            'category': self.category,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }