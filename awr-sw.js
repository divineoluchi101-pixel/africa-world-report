/* AWR phone alerts service worker (2026-12-18)
   No third-party redirect/install/security page: alerts are native browser
   notifications. Checks /feed.xml for a newer item than last seen and shows
   a notification. Background checks use Periodic Background Sync where the
   phone/browser supports it (mainly installed Chrome on Android); otherwise
   checks happen when the site is opened. True instant push for every phone
   push runs through OneSignal, imported below into this same worker. */
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}
var CACHE = 'awr-alerts-v4-exact-deep-links';
var KEY = 'https://africaworldreport.com.ng/__awr_last_alert__';

var SAFEST_URL = 'https://africaworldreport.com.ng/#safest-legs';
var FOOTBALL_NEWS_URL = 'https://africaworldreport.com.ng/#football-news';
function alertUrl(item) {
  var title = (item && item.title) || '';
  var link = (item && item.link) || '';
  if (/safest\s*legs|bet9ja|sportybet|betking/i.test(title)) return SAFEST_URL;
  if (/football\s+news/i.test(title) || /football-news-today/i.test(link)) return FOOTBALL_NEWS_URL;
  try { return new URL(link, self.location.origin).href; }
  catch (e) { return link; }
}
function exactTarget(notification) {
  var data = notification.data || {};
  var text = (notification.title || '') + ' ' + (notification.body || '');
  if (data.url) return alertUrl({ title: text, link: data.url });
  if (/safest\s*legs|bet9ja|sportybet|betking/i.test(text)) return SAFEST_URL;
  if (/football\s+news/i.test(text)) return FOOTBALL_NEWS_URL;
  var found = [];
  (function collect(value) {
    if (!value) return;
    if (typeof value === 'string') {
      var matches = value.match(/https:\/\/africaworldreport\.com\.ng[^\s"'<>]*/g);
      if (matches) found = found.concat(matches);
      return;
    }
    if (typeof value === 'object') Object.keys(value).forEach(function (k) { collect(value[k]); });
  })(data);
  for (var i = 0; i < found.length; i++) {
    try {
      var u = new URL(found[i]);
      if ((u.pathname !== '/' && u.pathname !== '/index.html') || u.hash) return u.href;
    } catch (e) {}
  }
  return '';
}
function openExact(url) {
  return clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    var sameOrigin = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].url === url && 'focus' in list[i]) return list[i].focus();
      try {
        if (!sameOrigin && new URL(list[i].url).origin === self.location.origin) sameOrigin = list[i];
      } catch (e) {}
    }
    if (sameOrigin && 'navigate' in sameOrigin) {
      return sameOrigin.navigate(url).then(function (client) {
        return client && 'focus' in client ? client.focus() : sameOrigin.focus();
      }).catch(function () { return clients.openWindow(url); });
    }
    return clients.openWindow(url);
  });
}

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
                  icon: 'data:image/png;base64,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',
                  badge: 'data:image/png;base64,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',
                  tag: 'awr-' + item.link,
                  data: { url: alertUrl(item) }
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
  var target = exactTarget(e.notification);
  if (!target) return; /* OneSignal handles its own exact launch URL. */
  if (e.notification.data && e.notification.data.url) {
    /* Native AWR alert: go straight to the exact article/section. */
    e.notification.close();
    e.waitUntil(openExact(target));
    return;
  }
  /* OneSignal alert whose launch URL may be homepage-only: let OneSignal
     record/open first, then correct the opened tab to the exact update.
     This preserves OneSignal click handling while never leaving a
     football/article alert stranded at the homepage top. */
  e.waitUntil(new Promise(function (resolve) { setTimeout(resolve, 900); })
    .then(function () { return openExact(target); }));
});
