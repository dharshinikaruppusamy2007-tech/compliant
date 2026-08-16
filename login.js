document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const inputs = form.querySelectorAll('input');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginBtn = document.getElementById('loginBtn');
    let currentRole = 'student';

    if (tabBtns.length > 0) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentRole = btn.getAttribute('data-role');

                if (currentRole === 'student') {
                    loginBtn.textContent = 'Login as Student';
                } else if (currentRole === 'hod') {
                    loginBtn.textContent = 'Login as HOD';
                } else {
                    loginBtn.textContent = 'Login as Principal';
                }
            });
        });
    }

    // Toggle password visibility
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);

            // Toggle icon
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // Add focus/blur effects for validation clearing and triggering
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const formGroup = input.closest('.form-group');
            if (formGroup && formGroup.classList.contains('error')) {
                validateField(input);
            }
        });

        input.addEventListener('blur', () => {
            if (input.value.trim() !== '') {
                validateField(input);
            }
        });
    });

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let isValid = true;

            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });

            if (isValid) {
                const submitBtn = form.querySelector('.btn-primary');
                const originalText = submitBtn.innerHTML;

                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> LOGGING IN...';
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.8';
                submitBtn.style.cursor = 'not-allowed';

                // Save simulated user based on form input
                const emailInput = document.getElementById('email').value;
                const baseName = emailInput.split('@')[0] || 'User';
                // Capitalize first letter
                const formattedName = baseName.charAt(0).toUpperCase() + baseName.slice(1);

                const user = {
                    id: 'U-' + Math.floor(1000 + Math.random() * 9000),
                    email: emailInput,
                    name: formattedName,
                    role: currentRole
                };
                localStorage.setItem('campusPulseUser', JSON.stringify(user));

                setTimeout(() => {
                    if (currentRole === 'student') {
                        window.location.href = 'student-dashboard.html';
                    } else {
                        window.location.href = 'admin-dashboard.html';
                    }
                }, 1500);
            }
        });
    }

    function validateField(field) {
        const formGroup = field.closest('.form-group');
        let isValid = true;

        if (field.value.trim() === '') {
            isValid = false;
        } else if (field.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = emailRegex.test(field.value.trim());
        }

        if (formGroup) {
            if (!isValid) {
                formGroup.classList.add('error');
            } else {
                formGroup.classList.remove('error');
            }
        }

        return isValid;
    }
});
