// Service Worker disabled - causes caching issues during development
// If you need PWA functionality, restore the original sw.js

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', () => {
  self.clients.claim();
});

// Pass through all fetch requests - no caching
self.addEventListener('fetch', (event) => {
  // Do nothing - let browser handle all requests normally
});
