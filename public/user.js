// user.js - Auth, dynamic nav, and basic account updates

const USER_API_BASE = '/users';

function getLoggedInUser() {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return parsed && parsed.user_id ? parsed : null;
    } catch {
        return null;
    }
}

function updateNavAuthState() {
    const user = getLoggedInUser();
    const registerLink = document.getElementById('nav-register');
    const loginLink = document.getElementById('nav-login');
    const logoutBtn = document.getElementById('nav-logout');

    if (user) {
        if (registerLink) registerLink.style.display = 'none';
        if (loginLink) loginLink.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    } else {
        if (registerLink) registerLink.style.display = '';
        if (loginLink) loginLink.style.display = '';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateNavAuthState();

    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            updateNavAuthState();
            window.location.href = 'login.html';
        });
    }

    // Populate account update inputs if present on notes.html
    const user = getLoggedInUser();
    const accountForm = document.getElementById('account-form');
    if (user && accountForm) {
        const uInput = document.getElementById('update-username');
        const eInput = document.getElementById('update-email');
        if (uInput) uInput.value = user.userName || '';
        if (eInput) eInput.value = user.email || '';
    }
});

// Registration
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const msgEl = document.getElementById('auth-message');

        const payload = {
            firstName: document.getElementById('first-name')?.value.trim() ?? '',
            lastName: document.getElementById('last-name')?.value.trim() ?? '',
            userName: document.getElementById('username')?.value.trim() ?? '',
            email: document.getElementById('email')?.value.trim() ?? '',
            password: document.getElementById('password')?.value ?? ''
        };

        try {
            const response = await fetch(`${USER_API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Registration failed');

            localStorage.setItem('user', JSON.stringify(data));
            registerForm.reset();
            window.location.href = 'notes.html';
        } catch (err) {
            if (msgEl) msgEl.textContent = err.message;
            console.error('Registration Error:', err.message);
        }
    });
}

// Login -> redirect to notes.html
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const msgEl = document.getElementById('auth-message');

        const loginValue = document.getElementById('user-login')?.value.trim() ?? '';
        const payload = {
            userName: loginValue,
            email: loginValue,
            password: document.getElementById('login-password')?.value ?? ''
        };

        try {
            const response = await fetch(`${USER_API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Login failed');

            localStorage.setItem('user', JSON.stringify(data));
            loginForm.reset();
            window.location.href = 'notes.html';
        } catch (err) {
            if (msgEl) msgEl.textContent = err.message;
            console.error('Login Error:', err.message);
        }
    });
}

// Update username, email, or password (bare minimum)
const accountForm = document.getElementById('account-form');
if (accountForm) {
    accountForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const msgEl = document.getElementById('account-message');
        const user = getLoggedInUser();
        if (!user) return;

        const body = {
            userName: document.getElementById('update-username')?.value.trim() ?? '',
            email: document.getElementById('update-email')?.value.trim() ?? ''
        };

        const newPassword = document.getElementById('update-password')?.value ?? '';
        if (newPassword.length > 0) {
            body.password = newPassword;
        }

        try {
            const response = await fetch(`${USER_API_BASE}/update/${user.user_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Account update failed');

            const updatedUser = {
                ...user,
                userName: data.userName ?? body.userName,
                email: data.email ?? body.email
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            document.getElementById('update-password').value = '';
            if (msgEl) msgEl.textContent = 'Account updated.';
        } catch (err) {
            if (msgEl) msgEl.textContent = err.message;
            console.error('Account Update Error:', err.message);
        }
    });
}