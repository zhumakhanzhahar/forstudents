// Unregisters itself and clears all caches — no caching for this dynamic app
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => {
  e.waitUntil(
    self.registration.unregister()
      .then(() => caches.keys())
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
  )
})
