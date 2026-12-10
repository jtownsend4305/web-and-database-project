// user.js - Handles Registration and Login form submissions

const USER_API_BASE = '/users';

// 1. Registration Form Handling
const registerForm = document.getElementById('register-form');

if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const user = {
            userName: document.getElementById('username')?.value.trim() ?? '',
            firstName: document.getElementById('first-name')?.value.trim() ?? '',
            lastName: document.getElementById('last-name')?.value.trim() ?? '',
            email: document.getElementById('email')?.value.trim() ?? '',
            password: document.getElementById('password')?.value ?? ''
        };

        try {
            const response = await fetch(`${USER_API_BASE}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(user)
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            localStorage.setItem('user', JSON.stringify(data));
            registerForm.reset();
            window.location.href = 'notes.html';
        } catch (err) {
            console.error('Registration Error:', err.message);
        }
    });
}

// 2. Login Form Handling
const loginForm = document.getElementById('login-form');

if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const loginCredentials = {
            userName: document.getElementById('user-login')?.value.trim() ?? '',
            email: document.getElementById('user-login')?.value.trim() ?? '',
            password: document.getElementById('login-password')?.value ?? ''
        };

        try {
            const response = await fetch(`${USER_API_BASE}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginCredentials)
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            localStorage.setItem('user', JSON.stringify(data));
            loginForm.reset();
            window.location.href = 'notes.html';
        } catch (err) {
            console.error('Login Error:', err.message);
        }
    });
}