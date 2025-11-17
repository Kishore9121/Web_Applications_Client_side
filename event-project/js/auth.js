document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('currentUser')) {
        window.location.href = 'app.html';
    }

    const loginContainer = document.getElementById('login-container');
    const registerContainer = document.getElementById('register-container');
    const showLogin = document.getElementById('showLogin');
    const showRegister = document.getElementById('showRegister');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');

    if (showLogin) {
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.style.display = 'block';
            registerContainer.style.display = 'none';
        });
    }

    if (showRegister) {
        showRegister.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.style.display = 'none';
            registerContainer.style.display = 'block';
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('registerEmail').value;
            const pass = document.getElementById('registerPass').value;

            const users = JSON.parse(localStorage.getItem('users')) || [];

            if (users.find(user => user.email === email)) {
                alert('An account with this email already exists!');
                return;
            }

            // Create new user object with new fields
            const newUser = {
                email: email,
                pass: pass,
                displayName: email.split('@')[0], // Default display name
                profilePicUrl: "" // Default empty picture
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            alert('Registration successful! Please log in.');
            if (showLogin) {
                showLogin.click();
            }
            registerForm.reset();
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const pass = document.getElementById('loginPass').value;

            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            const user = users.find(user => user.email === email && user.pass === pass);

            if (user) {
                sessionStorage.setItem('currentUser', user.email);
                window.location.href = 'app.html';
            } else {
                alert('Invalid email or password.');
            }
        });
    }
});