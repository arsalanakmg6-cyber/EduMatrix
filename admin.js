document.addEventListener('DOMContentLoaded', function() {
    // Image preview for course form
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('imagePreview');
    
    if (imageInput && imagePreview) {
        imageInput.addEventListener('input', function() {
            if (this.value) {
                imagePreview.src = this.value;
                imagePreview.style.display = 'block';
            } else {
                imagePreview.style.display = 'none';
            }
        });
    }

    // Form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = this.querySelectorAll('[required]');
            let valid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    valid = false;
                    field.style.borderColor = 'var(--error-color)';
                    
                    // Add error message
                    let errorMsg = field.parentNode.querySelector('.error-message');
                    if (!errorMsg) {
                        errorMsg = document.createElement('div');
                        errorMsg.className = 'error-message';
                        errorMsg.style.color = 'var(--error-color)';
                        errorMsg.style.fontSize = '0.8rem';
                        errorMsg.style.marginTop = '0.25rem';
                        field.parentNode.appendChild(errorMsg);
                    }
                    errorMsg.textContent = 'This field is required';
                } else {
                    field.style.borderColor = '';
                    const errorMsg = field.parentNode.querySelector('.error-message');
                    if (errorMsg) {
                        errorMsg.remove();
                    }
                }
            });
            
            if (!valid) {
                e.preventDefault();
                
                // Show flash message
                showFlashMessage('Please fill in all required fields', 'error');
            }
        });
    });

    // Price comparison and discount display
    const priceInput = document.getElementById('price');
    const originalPriceInput = document.getElementById('original_price');
    
    if (priceInput && originalPriceInput) {
        function updatePriceDisplay() {
            const price = parseFloat(priceInput.value) || 0;
            const originalPrice = parseFloat(originalPriceInput.value) || 0;
            
            if (originalPrice > price && originalPrice > 0) {
                // Show discount badge if needed
                let discountBadge = document.querySelector('.discount-badge');
                if (!discountBadge) {
                    discountBadge = document.createElement('div');
                    discountBadge.className = 'discount-badge';
                    discountBadge.style.background = 'var(--success-color)';
                    discountBadge.style.color = 'white';
                    discountBadge.style.padding = '0.25rem 0.5rem';
                    discountBadge.style.borderRadius = '4px';
                    discountBadge.style.fontSize = '0.8rem';
                    discountBadge.style.marginTop = '0.5rem';
                    originalPriceInput.parentNode.appendChild(discountBadge);
                }
                
                const discount = Math.round((1 - price / originalPrice) * 100);
                discountBadge.textContent = `${discount}% OFF`;
            } else {
                const discountBadge = document.querySelector('.discount-badge');
                if (discountBadge) {
                    discountBadge.remove();
                }
            }
        }
        
        priceInput.addEventListener('input', updatePriceDisplay);
        originalPriceInput.addEventListener('input', updatePriceDisplay);
        updatePriceDisplay(); // Initial check
    }

    // Auto-format duration input
    const durationInput = document.getElementById('duration');
    if (durationInput) {
        durationInput.addEventListener('blur', function() {
            const value = this.value.trim();
            if (value && !value.match(/\d+[hm]\s*\d*[hm]?/)) {
                this.style.borderColor = 'var(--warning-color)';
            } else {
                this.style.borderColor = '';
            }
        });
    }

    // Enhanced delete confirmation
    const deleteForms = document.querySelectorAll('.delete-form');
    deleteForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
                e.preventDefault();
            }
        });
    });

    // Real-time form saving indicator
    let saveTimeout;
    const form = document.querySelector('.admin-form');
    if (form) {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                clearTimeout(saveTimeout);
                
                const saveIndicator = document.getElementById('save-indicator') || createSaveIndicator();
                saveIndicator.textContent = 'Unsaved changes...';
                saveIndicator.style.color = 'var(--warning-color)';
                
                saveTimeout = setTimeout(() => {
                    saveIndicator.textContent = 'All changes saved';
                    saveIndicator.style.color = 'var(--success-color)';
                }, 1000);
            });
        });
        
        function createSaveIndicator() {
            const indicator = document.createElement('div');
            indicator.id = 'save-indicator';
            indicator.style.fontSize = '0.8rem';
            indicator.style.marginTop = '1rem';
            indicator.style.fontWeight = '600';
            form.appendChild(indicator);
            return indicator;
        }
    }
});

// Flash message utility
function showFlashMessage(message, type = 'info') {
    const flashContainer = document.querySelector('.flash-messages') || createFlashContainer();
    
    const flashMessage = document.createElement('div');
    flashMessage.className = `flash-message ${type}`;
    flashMessage.textContent = message;
    
    flashContainer.appendChild(flashMessage);
    
    setTimeout(() => {
        flashMessage.style.opacity = '0';
        flashMessage.style.transform = 'translateX(100%)';
        setTimeout(() => flashMessage.remove(), 300);
    }, 5000);
}

function createFlashContainer() {
    const container = document.createElement('div');
    container.className = 'flash-messages';
    document.body.appendChild(container);
    return container;
}

// Course data management
const CourseManager = {
    async loadCourses() {
        try {
            const response = await fetch('/api/courses');
            return await response.json();
        } catch (error) {
            console.error('Failed to load courses:', error);
            showFlashMessage('Failed to load courses', 'error');
            return [];
        }
    },
    
    async deleteCourse(courseId) {
        try {
            const response = await fetch(`/admin/courses/${courseId}/delete`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            
            if (response.ok) {
                showFlashMessage('Course deleted successfully', 'success');
                return true;
            } else {
                throw new Error('Delete failed');
            }
        } catch (error) {
            console.error('Failed to delete course:', error);
            showFlashMessage('Failed to delete course', 'error');
            return false;
        }
    }
};