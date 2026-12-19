// Splash, offline service worker and persistent storage for the PWA.
// Kept out of index.html so the Content-Security-Policy can forbid inline scripts.
// Hide the splash once Flutter has drawn its first frame.
window.addEventListener('flutter-first-frame', function () {
  var s = document.getElementById('wh-splash');
  if (!s) return;
  s.style.opacity = '0';
  setTimeout(function () { s.remove(); }, 350);
});
// Offline support: sw.js is generated at build time (tool/generate_service_worker.dart).
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(function (e) {
    console.warn('Service worker no registrado:', e);
  });
  // On the first visit the worker did not see the renderer downloads: send
  // it the list so the app also opens offline next time.
  window.addEventListener('flutter-first-frame', function () {
    navigator.serviceWorker.ready.then(function (reg) {
      var urls = performance.getEntriesByType('resource')
        .map(function (e) { return e.name; })
        .filter(function (u) { return u.indexOf(location.origin) === 0; });
      if (reg.active) reg.active.postMessage({ type: 'cache-urls', urls: urls });
    });
  });
}
// Ask the browser not to evict the local database under storage pressure.
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(function () {});
}
