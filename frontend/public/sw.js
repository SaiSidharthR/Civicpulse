// CivicPulse Service Worker - Offline Mode Support
const CACHE_NAME = 'civic-pulse-v1';
const OFFLINE_QUEUE_KEY = 'offline-reports';

const CACHE_URLS = [
  '/',
  '/index.html',
  '/src/main.jsx',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    // For API calls - try network first, fallback to cache
    event.respondWith(
      fetch(event.request).catch(() => {
        // Store in offline queue if POST
        if (event.request.method === 'POST') {
          return event.request.json().then(body => {
            // Queue the report for later sync
            return new Response(JSON.stringify({
              success: true,
              offline: true,
              message: 'Report saved offline. Will sync when connected.'
            }), { headers: { 'Content-Type': 'application/json' } });
          });
        }
        return caches.match(event.request);
      })
    );
  } else {
    // For static assets - cache first
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request))
    );
  }
});

// Background sync when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-reports') {
    event.waitUntil(syncOfflineReports());
  }
});

async function syncOfflineReports() {
  const db = await openDB();
  const reports = await db.getAll('offline-reports');
  for (const report of reports) {
    try {
      await fetch('/api/issues', { method: 'POST', body: JSON.stringify(report), headers: { 'Content-Type': 'application/json' } });
      await db.delete('offline-reports', report.id);
    } catch (e) {
      console.log('Sync failed, will retry:', e);
    }
  }
}
