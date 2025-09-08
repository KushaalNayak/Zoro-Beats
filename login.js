// DOM Elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginFormElement = document.getElementById('loginFormElement');
const registerFormElement = document.getElementById('registerFormElement');
const successMessage = document.getElementById('successMessage');
const toastContainer = document.getElementById('toastContainer');

// Mock user database for demonstration
const mockUsers = [
    {
        email: 'demo@zorobeats.com',
        password: 'demo123',
        name: 'Demo User'
    },
    {
        email: 'admin@zorobeats.com',
        password: 'admin123',
        name: 'Admin User'
    }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkRememberedUser();
});

// Setup event listeners
function setupEventListeners() {
    // Login form submission
    loginFormElement.addEventListener('submit', handleLogin);
    
    // Register form submission
    registerFormElement.addEventListener('submit', handleRegister);
    
    // Social login buttons
    document.querySelectorAll('.btn-social').forEach(button => {
        button.addEventListener('click', handleSocialLogin);
    });
    
    // Form input animations
    document.querySelectorAll('.input-wrapper input').forEach(input => {
        input.addEventListener('focus', handleInputFocus);
        input.addEventListener('blur', handleInputBlur);
    });
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate inputs
    if (!email || !password) {
        showToast('error', 'Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showToast('error', 'Please enter a valid email address');
        return;
    }
    
    // Show loading state
    const submitBtn = loginFormElement.querySelector('.btn-primary');
    setButtonLoading(submitBtn, true);
    
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Check credentials
        const user = mockUsers.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Save user data
            if (rememberMe) {
                localStorage.setItem('rememberedUser', JSON.stringify({ email, name: user.name }));
            } else {
                localStorage.removeItem('rememberedUser');
            }
            
            // Store session
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            
            // Show success message
            showSuccessMessage();
            
            // Redirect to music room after delay
            setTimeout(() => {
                window.location.href = 'music-room.html';
            }, 3000);
            
        } else {
            showToast('error', 'Invalid email or password');
        }
        
    } catch (error) {
        showToast('error', 'Login failed. Please try again.');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle register form submission
async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validate inputs
    if (!name || !email || !password || !confirmPassword) {
        showToast('error', 'Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showToast('error', 'Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showToast('error', 'Password must be at least 6 characters long');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('error', 'Passwords do not match');
        return;
    }
    
    if (!agreeTerms) {
        showToast('error', 'Please agree to the terms and conditions');
        return;
    }
    
    // Check if user already exists
    if (mockUsers.find(u => u.email === email)) {
        showToast('error', 'User with this email already exists');
        return;
    }
    
    // Show loading state
    const submitBtn = registerFormElement.querySelector('.btn-primary');
    setButtonLoading(submitBtn, true);
    
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Add new user to mock database
        const newUser = { name, email, password };
        mockUsers.push(newUser);
        
        showToast('success', 'Account created successfully! Please sign in.');
        
        // Switch to login form
        setTimeout(() => {
            switchForm('login');
            document.getElementById('loginEmail').value = email;
        }, 1000);
        
    } catch (error) {
        showToast('error', 'Registration failed. Please try again.');
    } finally {
        setButtonLoading(submitBtn, false);
    }
}

// Handle social login
function handleSocialLogin(e) {
    e.preventDefault();
    const provider = e.currentTarget.classList.contains('google') ? 'Google' : 'GitHub';
    showToast('warning', `${provider} login is not implemented in this demo`);
}

// Switch between login and register forms
function switchForm(type) {
    if (type === 'register') {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        registerForm.style.animation = 'slideInRight 0.3s ease';
        
        // Scroll to the registration form smoothly
        setTimeout(() => {
            const loginSection = document.getElementById('login');
            const formContainer = loginSection.querySelector('.form-container');
            formContainer.scrollIntoView({ 
                behavior: 'smooth',
                block: 'center'
            });
        }, 100);
    } else {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        loginForm.style.animation = 'slideInLeft 0.3s ease';
        
        // Scroll to the login form smoothly
        setTimeout(() => {
            const loginSection = document.getElementById('login');
            const formContainer = loginSection.querySelector('.form-container');
            formContainer.scrollIntoView({ 
                behavior: 'smooth',
                block: 'center'
            });
        }, 100);
    }
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.toggle-password');
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Handle input focus
function handleInputFocus(e) {
    const wrapper = e.target.parentElement;
    wrapper.style.transform = 'scale(1.02)';
}

// Handle input blur
function handleInputBlur(e) {
    const wrapper = e.target.parentElement;
    wrapper.style.transform = 'scale(1)';
}

// Set button loading state
function setButtonLoading(button, loading) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Show success message
function showSuccessMessage() {
    successMessage.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Show toast notification
function showToast(type, message, title = null) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconMap = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    const titleMap = {
        success: 'Success',
        error: 'Error',
        warning: 'Warning'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconMap[type]}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title || titleMap[type]}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Check for remembered user
function checkRememberedUser() {
    const remembered = localStorage.getItem('rememberedUser');
    if (remembered) {
        const user = JSON.parse(remembered);
        document.getElementById('loginEmail').value = user.email;
        document.getElementById('rememberMe').checked = true;
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideInLeft {
        from {
            transform: translateX(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .form-section {
        animation: slideInLeft 0.3s ease;
    }
`;
document.head.appendChild(style);

// Export functions for global access
window.switchForm = switchForm;
window.togglePassword = togglePassword;
