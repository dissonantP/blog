// Blog app service worker: no caching, just a fetch handler so Chrome treats the site as installable. Its
// scope (this folder) is narrower than Meatspace's own "/", so it handles only this app's pages.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
