const CACHE_NAME = 'aegis-app-v2'; // Bumped version to force cache refresh

// List every file the app needs to function offline
const urlsToCache = [
    '/',
    '/index.html',
    '/home.html',
    '/new-incident.html',
    '/pending.html',
    '/dashboard.html', 
    '/style.css',
    '/app.js',
    '/incident.js',
    '/pending.js',
    '/sync.js',
    // Leaflet for dashboard - critical!
    'https://unpkg.com/leaflet/dist/leaflet.css', 
    'https://unpkg.com/leaflet/dist/leaflet.js',
    // Add your icon files if needed, e.g., '/icons/icon-512x512.png'
];

// Install: Cache all resources
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then((cache) => {
            console.log('Service Worker: Caching App Shell');
            // Using a filter to ignore any files that might fail to download initially
            return cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'no-cache' })).filter(r => r.url.indexOf("http") !== 0));
        })
        .then(() => self.skipWaiting()) 
        .catch(error => console.error('Service Worker: Caching failed:', error))
    );
});

// Fetch: Intercept requests and serve from cache first
self.addEventListener('fetch', (event) => {
    // CRITICAL PWA RULE: Do NOT cache API endpoints (port 3000)
    // and do not cache external mapping tiles (OpenStreetMap/Leaflet).
    if (event.request.url.includes(':3000') || event.request.url.includes('openstreetmap')) {
        return; 
    }
    
    event.respondWith(
        caches.match(event.request)
        .then((response) => {
            if (response) {
                return response;
            }
            return fetch(event.request);
        })
    );
});

// Activate: Clean up old caches 
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Service Worker: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});