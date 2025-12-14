// 1. Register the Service Worker (PWA install and offline caching)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Register service-worker.js from the root
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => console.log('Service Worker Registered successfully.'))
            .catch(error => console.log('Service Worker Registration failed: ', error));
    });
}

// 2. Persistent Offline Authentication Check
const token = localStorage.getItem("aegis_token");

// If a token exists, and the user is on the index (login) page, redirect
// This allows the app to bypass the login screen immediately upon offline launch.
if (token && window.location.pathname.endsWith('index.html')) {
    window.location.href = "home.html";
}

// 3. Login Logic
const loginForm = document.getElementById('loginForm');
const statusMessage = document.getElementById('statusMessage');

if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        statusMessage.textContent = 'Logging in...';

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Mock Authentication Logic:
        // In a real app, this would be an API call. For the hackathon,
        // we use a simple check to enable instant offline demo.
        if (email === 'responder@hq.lk' && password === 'password') {
            // Success: Store a token and user ID for persistent offline access
            const mockToken = 'mock_auth_token_xyz';
            localStorage.setItem('aegis_token', mockToken);
            localStorage.setItem('aegis_user', email);
            
            // Redirect to the main app view
            window.location.href = 'home.html';
        } else {
            statusMessage.textContent = 'Login failed. Try responder@hq.lk / password.';
        }
    });
}

// Note on Sync: The manual sync logic is correctly handled by the event listeners
// in your existing 'sync.js' file, which is sufficient.