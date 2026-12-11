const CACHE_NAME = "peerly-pwa-v3";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icon.svg"
];

// Install: simpan aset utama ke cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate: bersihkan cache versi lama
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: hanya tangani file lokal (biarkan Firebase & API eksternal lewat network langsung)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Buka / fokuskan aplikasi Peerly saat notifikasi di layar HP diketuk
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow("./index.html");
      }
    })
  );
});

// Tangani push notification dari server saat aplikasi ditutup / HP terkunci
self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }

  const data = payload.data || payload.notification || payload;
  const title = data.title || "Peerly";
  const body = data.body || "You have a new notification on Peerly!";
  const unreadCount = Number(data.unreadCount || 0);

  const tasks = [
    self.registration.showNotification(title, {
      body,
      icon: "./icon.svg",
      badge: "./badge.svg",
      vibrate: [120, 60, 120],
      tag: "peerly-follow-notif",
      renotify: true,
      data: { url: data.url || "./index.html" },
    }),
  ];

  if ("setAppBadge" in self.navigator && unreadCount > 0) {
    tasks.push(self.navigator.setAppBadge(unreadCount).catch(() => {}));
  }

  event.waitUntil(Promise.all(tasks));
});