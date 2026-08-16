document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');
    const inputs = form.querySelectorAll('input, select');

    // Add focus/blur effects for validation clearing and triggering
    inputs.forEach(input => {
        // Clear error styling on input
        input.addEventListener('input', () => {
            const formGroup = input.closest('.form-group');
            if (formGroup.classList.contains('error')) {
                validateField(input);
            }
        });
        
        // Validate on blur if there's content or if it was previously focused
        input.addEventListener('blur', () => {
            if(input.value.trim() !== '') {
                validateField(input);
            }
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        
        // Validate all fields on submit
        inputs.forEach(input => {
            if (!validateField(input)) {
                isValid = false;
            }
        });

        if (isValid) {
            // Form is valid
            const submitBtn = form.querySelector('.btn-primary');
            const originalText = submitBtn.innerHTML;
            
            // Show loading state
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> CREATING...';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.8';
            submitBtn.style.cursor = 'not-allowed';
            
            // Simulate API call and success response
            setTimeout(() => {
                alert('Account created successfully!');
                
                // Reset button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                submitBtn.style.cursor = 'pointer';
                
                // Reset form
                form.reset();
                
                // Remove any remaining validation states
                inputs.forEach(input => {
                    const formGroup = input.closest('.form-group');
                    formGroup.classList.remove('error');
                });
            }, 1500);
        }
    });

    function validateField(field) {
        const formGroup = field.closest('.form-group');
        let isValid = true;

        if (field.value.trim() === '') {
            isValid = false;
        } else if (field.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = emailRegex.test(field.value.trim());
        } else if (field.type === 'password') {
            isValid = field.value.length >= 6;
        }

        if (!isValid) {
            formGroup.classList.add('error');
        } else {
            formGroup.classList.remove('error');
        }

        return isValid;
    }
});
