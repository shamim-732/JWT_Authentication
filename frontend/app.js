document.addEventListener('DOMContentLoaded', () => {
    // API
    const API_BASE_URL = 'http://localhost:3000/api/user';

    // --- DOM Elements ---
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');

    const registerForm = document.getElementById('register-form');
    const regNameInput = document.getElementById('reg-name');
    const regEmailInput = document.getElementById('reg-email');
    const regPasswordInput = document.getElementById('reg-password');
    const registerError = document.getElementById('register-error');
    const registerSuccess = document.getElementById('register-success');

    const protectedArea = document.getElementById('protected-area');
    const welcomeMessage = document.getElementById('welcome-message');
    const logoutButton = document.getElementById('logout-button');
    const fetchUsersButton = document.getElementById('fetch-users-button');
    const usersList = document.getElementById('users-list');
    const usersLoadingError = document.getElementById('users-loading-error');

    // --- JWT Token State ---
    const getToken = () => localStorage.getItem('token');
    const saveToken = token => localStorage.setItem('token', token);
    const removeToken = () => localStorage.removeItem('token');

    // --- UI Update ---
    const updateUI = (email) => {
        const token = getToken();
        const authContainer = document.querySelector('.main-auth-container');

        if (token) {
            authContainer.style.display = 'none';
            protectedArea.style.display = 'block';
            welcomeMessage.textContent = `Welcome, ${email || 'User'}! You are successfully logged in.`;
            fetchUsers();
        } else {
            authContainer.style.display = 'flex';
            protectedArea.style.display = 'none';
            usersList.innerHTML = '<li>Please login first.</li>';
        }
    };

    // --- Register ---
    const handleRegistration = async (e) => {
        e.preventDefault();
        registerError.textContent = '';
        registerSuccess.textContent = '';

        const name = regNameInput.value;
        const email = regEmailInput.value;
        const password = regPasswordInput.value;

        try {
            const response = await fetch(`${API_BASE_URL}/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                registerSuccess.textContent = `User "${email}" registered successfully! You may now login.`;
                regNameInput.value = '';
                regEmailInput.value = '';
                regPasswordInput.value = '';
            } else {
                registerError.textContent = data.error || 'Registration failed.';
            }

        } catch (err) {
            registerError.textContent = 'Network error: Unable to reach server.';
        }
    };

    // --- Login ---
    const handleLogin = async (e) => {
        e.preventDefault();
        loginError.textContent = '';

        const email = emailInput.value;
        const password = passwordInput.value;

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                saveToken(data.token);
                updateUI(data.user.email);
                emailInput.value = '';
                passwordInput.value = '';
            } else {
                loginError.textContent = data.error || 'Login failed: Invalid email or password.';
            }

        } catch (err) {
            loginError.textContent = 'Network error: Unable to reach server.';
        }
    };

    // --- Fetch Protected Users ---
    const fetchUsers = async () => {
        usersLoadingError.textContent = '';
        usersList.innerHTML = '<li>Loading...</li>';

        const token = getToken();

        if (!token) {
            usersLoadingError.textContent = 'No authentication token found.';
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/getall`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();

            if (response.ok) {
                usersList.innerHTML = data
                    .map(u => `<li>ID: ${u.id}, Email: ${u.email}, Name: ${u.name || 'N/A'}</li>`)
                    .join('');
            } else if (response.status === 401) {
                usersLoadingError.textContent = 'Session expired or invalid token. Logging out...';
                handleLogout();
            } else {
                usersLoadingError.textContent = data.error || 'Failed to load users.';
            }

        } catch {
            usersLoadingError.textContent = 'Network error.';
        }
    };

    // --- Logout ---
    const handleLogout = () => {
        removeToken();
        updateUI();
        alert('You have been logged out.');
    };

    // --- Event Listeners ---
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegistration);
    logoutButton.addEventListener('click', handleLogout);
    fetchUsersButton.addEventListener('click', fetchUsers);

    // --- Auto-login on Page Load ---
    if (getToken()) {
        updateUI('Restored User');
    } else {
        updateUI(null);
    }
});
