/* AWR phone alerts service worker (2026-12-18)
   No third-party redirect/install/security page: alerts are native browser
   notifications. Checks /feed.xml for a newer item than last seen and shows
   a notification. Background checks use Periodic Background Sync where the
   phone/browser supports it (mainly installed Chrome on Android); otherwise
   checks happen when the site is opened. True instant push for every phone
   needs a push provider account (e.g. OneSignal) — see NOTES.md. */
var CACHE = 'awr-alerts-v1';
var KEY = 'https://africaworldreport.com.ng/__awr_last_alert__';

function firstItem(xml) {
  var m = xml.match(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>/);
  if (!m) return null;
  return { title: m[1].trim(), link: m[2].trim() };
}

function checkFeed(notifyFirst) {
  return fetch('/feed.xml?alerts=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (xml) {
      var item = firstItem(xml);
      if (!item) return null;
      return caches.open(CACHE).then(function (cache) {
        return cache.match(KEY).then(function (res) {
          return (res ? res.text() : Promise.resolve('')).then(function (last) {
            var isNew = last !== item.link;
            return cache.put(KEY, new Response(item.link)).then(function () {
              if (isNew && (last || notifyFirst) && self.Notification && Notification.permission === 'granted') {
                return self.registration.showNotification('Africa World Report 🔔', {
                  body: item.title,
                  icon: '/favicon-192x192.png',
                  badge: '/favicon-192x192.png',
                  tag: 'awr-' + item.link,
                  data: { url: item.link }
                });
              }
              return null;
            });
          });
        });
      });
    })
    .catch(function () { return null; });
}

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('periodicsync', function (e) {
  if (e.tag === 'awr-feed-check') e.waitUntil(checkFeed(false));
});
self.addEventListener('sync', function (e) {
  if (e.tag === 'awr-feed-check') e.waitUntil(checkFeed(false));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'awr-check-feed') e.waitUntil(checkFeed(!!e.data.notifyFirst));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) { list[i].navigate(url); return list[i].focus(); }
    }
    return clients.openWindow(url);
  }));
});
