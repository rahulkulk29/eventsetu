// Initialize register page
function initRegisterPage() {
  const registerForm = document.getElementById('register-form');
  const registerError = document.getElementById('register-error');
  const googleRegister = document.getElementById('google-register');
  const passwordToggles = document.querySelectorAll('.password-toggle');
  
  // Handle form submission
  if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      // Get form data
      const displayName = document.getElementById('displayName').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const agreeTerms = document.getElementById('agreeTerms').checked;
      
      // Reset error state
      hideRegisterError();
      
      // Validate form data
      if (!displayName || !email || !password || !confirmPassword) {
        showRegisterError('Please fill in all fields.');
        return;
      }
      
      if (password !== confirmPassword) {
        showRegisterError('Passwords do not match.');
        return;
      }
      
      if (password.length < 6) {
        showRegisterError('Password must be at least 6 characters long.');
        return;
      }
      
      if (!agreeTerms) {
        showRegisterError('You must agree to the Terms of Service and Privacy Policy.');
        return;
      }
      
      try {
        // Show loading state
        const submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        
        // Register with email and password
        await registerWithEmail(email, password, displayName);
        
        // Redirect after successful registration
        redirectAfterRegistration();
      } catch (error) {
        console.error('Registration error:', error);
        showRegisterError(error.message || 'Registration failed. Please try again.');
        
        // Reset button state
        submitButton.disabled = false;
        submitButton.innerHTML = 'Create Account';
      }
    });
  }
  
  // Handle Google registration
  if (googleRegister) {
    googleRegister.addEventListener('click', async function() {
      try {
        // Show loading state
        googleRegister.disabled = true;
        googleRegister.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting to Google...';
        
        // Register with Google
        await loginWithGoogle();
        
        // Redirect after successful registration
        redirectAfterRegistration();
      } catch (error) {
        console.error('Google registration error:', error);
        showRegisterError(error.message || 'Registration with Google failed. Please try again.');
        
        // Reset button state
        googleRegister.disabled = false;
        googleRegister.innerHTML = '<img src="assets/images/google-icon.svg" alt="Google" class="social-icon"> Sign up with Google';
      }
    });
  }
  
  // Toggle password visibility
  if (passwordToggles) {
    passwordToggles.forEach(toggle => {
      toggle.addEventListener('click', function() {
        const passwordInput = this.previousElementSibling;
        const icon = this.querySelector('i');
        
        if (passwordInput.type === 'password') {
          passwordInput.type = 'text';
          icon.classList.remove('fa-eye');
          icon.classList.add('fa-eye-slash');
        } else {
          passwordInput.type = 'password';
          icon.classList.remove('fa-eye-slash');
          icon.classList.add('fa-eye');
        }
      });
    });
  }
  
  // Handle redirect parameter
  checkForRedirectParam();
}

// Show registration error message
function showRegisterError(message) {
  const registerError = document.getElementById('register-error');
  if (registerError) {
    registerError.textContent = message;
    registerError.style.display = 'block';
  }
}

// Hide registration error message
function hideRegisterError() {
  const registerError = document.getElementById('register-error');
  if (registerError) {
    registerError.style.display = 'none';
  }
}

// Check for redirect parameter
function checkForRedirectParam() {
  const urlParams = new URLSearchParams(window.location.search);
  const redirectUrl = urlParams.get('redirect');
  
  if (redirectUrl) {
    // Store redirect URL in localStorage
    localStorage.setItem('redirectAfterLogin', redirectUrl);
  }
}

// Redirect after successful registration
function redirectAfterRegistration() {
  // Check for redirect URL
  const redirectUrl = localStorage.getItem('redirectAfterLogin');
  
  if (redirectUrl) {
    // Clear redirect URL and navigate
    localStorage.removeItem('redirectAfterLogin');
    window.location.href = redirectUrl;
  } else {
    // Default redirect to home
    window.location.href = '/index.html';
  }
}

// Initialize page when document is loaded
document.addEventListener('DOMContentLoaded', function() {
  initRegisterPage();
});