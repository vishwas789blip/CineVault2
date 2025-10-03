// js/auth.js

/**
 * Checks authentication status and redirects to login if necessary (for index.html).
 */
function checkAuthStatus() {
    // Check if we are on the main movie page (identified by 'movie-grid' element)
    if (document.getElementById('movie-grid') && localStorage.getItem('loggedIn') !== 'true') {
        // If not logged in, redirect to login page
        window.location.href = 'login.html';
    }
}

/**
 * Handles the logic for the login.html page (tab switching, form submission).
 */
function handleAuthPage() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginError = document.getElementById('login-error');
    const signupError = document.getElementById('signup-error');

    // --- Tab Switching Logic ---
    if (tabLogin && tabSignup) {
        tabLogin.addEventListener('click', () => {
            tabLogin.classList.add('active');
            tabSignup.classList.remove('active');
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
            loginError.textContent = '';
            signupError.textContent = '';
        });

        tabSignup.addEventListener('click', () => {
            tabSignup.classList.add('active');
            tabLogin.classList.remove('active');
            signupForm.style.display = 'block';
            loginForm.style.display = 'none';
            loginError.textContent = '';
            signupError.textContent = '';
        });
    }

    // --- Sign Up Logic ---
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            signupError.textContent = '';

            const username = document.getElementById('signup-username').value.trim();
            const password = document.getElementById('signup-password').value;

            if (!username || !password) {
                signupError.textContent = 'Error: Please fill in all fields.';
                return;
            }

            let users = JSON.parse(localStorage.getItem('users')) || [];

            if (users.find(u => u.username === username)) {
                signupError.textContent = 'Error: Username already exists.';
                return;
            }

            // 1. Store new user
            users.push({ username, password });
            localStorage.setItem('users', JSON.stringify(users));
            
            // 2. Set loggedIn flag
            localStorage.setItem('loggedIn', 'true');
            
            // 3. Show a quick alert and redirect immediately
            alert('Signup Successful! Welcome to CineVault.');
            window.location.href = 'index.html'; // Direct jump to main page
        });
    }

    // --- Log In Logic ---
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            loginError.textContent = '';

            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;

            let users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.username === username && u.password === password);

            if (user) {
                // 1. Set loggedIn flag
                localStorage.setItem('loggedIn', 'true');
                
                // 2. Show a quick alert and redirect immediately
                alert('Login Successful! Redirecting to the main page.');
                window.location.href = 'index.html'; // Direct jump to main page
            } else {
                loginError.textContent = 'Error: Invalid username or password.';
            }
        });
    }
}

// --- Execution ---
document.addEventListener('DOMContentLoaded', () => {
    // Attach auth handler if on the login page
    if (document.getElementById('login-form')) {
        handleAuthPage();
    }
    // Attach checkAuthStatus globally (used by index.html)
    window.checkAuthStatus = checkAuthStatus; 
});