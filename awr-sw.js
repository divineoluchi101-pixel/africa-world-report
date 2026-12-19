/* AWR phone alerts service worker (2026-12-18)
   No third-party redirect/install/security page: alerts are native browser
   notifications. Checks /feed.xml for a newer item than last seen and shows
   a notification. Background checks use Periodic Background Sync where the
   phone/browser supports it (mainly installed Chrome on Android); otherwise
   checks happen when the site is opened. True instant push for every phone
   push runs through OneSignal, imported below into this same worker. */
/* PNG notification icon fix 2026-12-18: Android/Chrome notification decoders
   ignore SVG icons (phone showed letter A / alarm-bell fallback). Rewrite every
   showNotification icon/badge to embedded spherical-logo PNG data URIs, before
   OneSignal's worker is imported, so OneSignal pushes show the real logo. */
var AWR_ICON_PNG = 'data:image/png;base64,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';
var AWR_BADGE_PNG = 'data:image/png;base64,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';
try {
  var _awrShow = ServiceWorkerRegistration.prototype.showNotification;
  ServiceWorkerRegistration.prototype.showNotification = function (title, options) {
    options = options || {};
    /* 2026-12-19 Joshua: morning notification arrived silent/Gmail-like,
       logo missing, no pop-up. Data-URI icons are ignored by some Android
       Chrome builds, so use the server-live spherical PNG URL; force
       heads-up behaviour on every notification (incl. OneSignal pushes,
       which previously inherited silent defaults). Phone channel settings
       can still override sound/pop-up. */
    options.icon = 'https://africaworldreport.com.ng/favicon-512x512.png';
    options.badge = AWR_BADGE_PNG;
    options.requireInteraction = true;
    options.renotify = true;
    options.silent = false;
    if (!options.vibrate) options.vibrate = [200, 100, 200];
    /* 2026-12-19 Joshua: no red number/dot on the AWR TV News app icon.
       A reused tag makes Android REPLACE the previous tray notification
       instead of stacking a new one, so the launcher badge/dot (Android
       Chrome ignores numeric setAppBadge; the OS dot/count comes from
       unread tray notifications) never builds up. Give every update its
       own unique tag so each stays in the tray until tapped/dismissed.
       Welcome-codes keeps its tag (not counted as unread). */
    if (/^awr-welcome/.test(options.tag || '')) { /* keep */ }
    else options.tag = (options.tag || 'awr-update') + '-' + Date.now() +
      '-' + Math.floor(Math.random() * 1000000);
    var selfReg = this;
    /* DEEP-LINK v21 (Joshua 2026-12-18: on other people's phones tapping a
       notification did not carry them to that particular update page).
       Stamp the exact target into notification data BEFORE it is shown:
       explicit url/launch URL first, then Safest/Football section, then a
       feed.xml title match for homepage-only OneSignal sends. The click
       handler then never has to guess. Feed lookup is time-boxed so a
       push is never held up. */
    var shown = resolveShowTarget(title, options).then(function (target) {
      if (target) {
        var data = {};
        try { Object.keys(options.data || {}).forEach(function (k) { data[k] = options.data[k]; }); } catch (e) {}
        data.awrTarget = target;
        if (!data.url) data.url = target;
        options.data = data;
      }
      return _awrShow.call(selfReg, title, options);
    }).catch(function () { return _awrShow.call(selfReg, title, options); });
    /* Red unread badge (Joshua 2026-12-18): every update notification adds
       one unread item and sets the installed-app icon badge count where
       the phone supports the Badging API. The welcome-codes alert is not
       counted (the reader is already in the app when it appears). */
    if (!/^awr-welcome/.test(options.tag || '')) {
      shown = shown.then(function () {
        return addUnreadItems([{
          key: options.tag || (title + '|' + ((options.data && options.data.url) || '')),
          title: title,
          url: unreadUrlFor(title, options),
          when: options.timestamp || Date.now()
        }]);
      }).catch(function () {});
    }
    return shown;
  };
} catch (e) {}
/* Serve real PNG bytes at the icon/badge URLs for browsers with this worker
   (binary PNGs cannot be pushed through the UTF-8 snapshot connector). */
self.addEventListener('fetch', function (e) {
  var path = '';
  try { path = new URL(e.request.url).pathname; } catch (err) { return; }
  var data = null;
  if (/^\/(notification-icon-(192|256|512)|favicon-(192x192|256x256|512x512)|apple-touch-icon|maskable-icon-(192|512))\.png$/.test(path)) data = AWR_ICON_PNG;
  else if (/^\/notification-badge-(96|192)\.png$/.test(path)) data = AWR_BADGE_PNG;
  if (!data) return;
  var bin = atob(data.split(',')[1]);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  e.respondWith(new Response(bytes, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' } }));
});
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}
var CACHE = 'awr-alerts-v7-every-update-topic';
var KEY = 'https://africaworldreport.com.ng/__awr_last_alert__';

/* 2026-12-19 deep-link fix: hash-only taps landed homepage-top on a reader phone (existing tab / OneSignal focus = fragment-only, no scroll). Query param forces real navigation; page scrolls to section then strips param. */
var SAFEST_URL = 'https://africaworldreport.com.ng/?awr_go=safest-legs#safest-legs';
var FOOTBALL_NEWS_URL = 'https://africaworldreport.com.ng/?awr_go=football-news#football-news';
/* DEEP-LINK v21 universal routing. Root causes fixed: (1) our click
   handler raced OneSignal's own handler — we navigated one tab, then
   OneSignal opened/focused the homepage after us; (2) homepage-only
   OneSignal launches (missing Additional Data url) had no article
   fallback; (3) home variants (/?source=pwa, /index.html) were treated
   as exact links; (4) an existing browser tab could be chosen over the
   installed standalone app window. */
function normalizeTarget(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    var u = new URL(raw.trim(), self.location.origin);
    if (u.hostname === 'www.africaworldreport.com.ng') u.hostname = 'africaworldreport.com.ng';
    if (u.hostname === 'africaworldreport.com.ng') u.protocol = 'https:';
    return u.href;
  } catch (e) { return ''; }
}
function isHomeUrl(href) {
  if (!href) return true;
  try {
    var u = new URL(href);
    return u.origin === self.location.origin &&
      (u.pathname === '/' || u.pathname === '/index.html') && !u.hash;
  } catch (e) { return true; }
}
function isExactUrl(href) { return !!href && !isHomeUrl(href); }
function alertUrl(item) {
  var title = (item && item.title) || '';
  var href = normalizeTarget((item && item.link) || '');
  if (/#safest-legs$/.test(href)) return SAFEST_URL;
  if (/#football-news$/.test(href)) return FOOTBALL_NEWS_URL;
  if (isExactUrl(href)) return href; /* exact article link always wins */
  if (/safest\s*legs|bet9ja|sportybet|betking/i.test(title)) return SAFEST_URL;
  if (/football\s+news/i.test(title)) return FOOTBALL_NEWS_URL;
  return href;
}
function collectUrls(value, out, depth) {
  out = out || []; depth = depth || 0;
  if (!value || depth > 4) return out;
  if (typeof value === 'string') {
    var matches = value.match(/https?:\/\/(?:www\.)?africaworldreport\.com\.ng[^\s"'<>]*/g);
    if (matches) matches.forEach(function (m) { out.push(m); });
    else if (/^\/(blog\/|#|subscribe)/.test(value)) out.push(value);
    return out;
  }
  if (typeof value === 'object') {
    Object.keys(value).forEach(function (k) { collectUrls(value[k], out, depth + 1); });
  }
  return out;
}
function candidateTargets(notification) {
  var data = (notification && notification.data) || {};
  var ordered = [data.awrTarget, data.url, data.deepLink, data.targetUrl,
    data.launchURL, data.launchUrl, data.link];
  var seen = {}, out = [];
  ordered.concat(collectUrls(data)).forEach(function (raw) {
    var href = normalizeTarget(raw);
    if (href && !seen[href]) { seen[href] = 1; out.push(href); }
  });
  return out;
}
function exactTarget(notification, includeFootball) {
  var text = ((notification && notification.title) || '') + ' ' + ((notification && notification.body) || '');
  var candidates = candidateTargets(notification);
  for (var i = 0; i < candidates.length; i++) {
    if (isExactUrl(candidates[i])) return alertUrl({ title: text, link: candidates[i] });
  }
  if (/safest\s*legs|bet9ja|sportybet|betking/i.test(text)) return SAFEST_URL;
  if (includeFootball !== false && /football\s+news/i.test(text)) return FOOTBALL_NEWS_URL;
  return '';
}
function titleTokens(t) {
  var stop = { the:1, a:1, an:1, and:1, of:1, to:1, in:1, on:1, for:1, is:1, today:1, awr:1, tv:1 };
  return String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
    .filter(function (w) { return w.length > 2 && !stop[w]; });
}
function titleMatchScore(a, b) {
  var ta = titleTokens(a), tb = titleTokens(b);
  if (!ta.length || !tb.length) return 0;
  var set = {}; tb.forEach(function (w) { set[w] = 1; });
  var hit = ta.filter(function (w) { return set[w]; }).length;
  return hit / Math.min(ta.length, tb.length);
}
function matchByTitle(title, items) {
  var best = null, bestScore = 0;
  (items || []).forEach(function (i) {
    var score = titleMatchScore(title, i.title);
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best && bestScore >= 0.6 ? alertUrl({ title: best.title, link: best.link || best.url }) : '';
}
function feedTitleTarget(title) {
  return fetch('/feed.xml?deeplink=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (xml) { return matchByTitle(title, feedItems(xml)); })
    .catch(function () { return ''; });
}
function withTimeout(promise, ms) {
  return Promise.race([promise,
    new Promise(function (resolve) { setTimeout(function () { resolve(''); }, ms); })]);
}
function resolveShowTarget(title, options) {
  /* Exact link / Safest section first; feed title match next so a
     "Football News Today" ARTICLE lands on its article, not the generic
     #football-news section; generic football section only as last resort. */
  var target = exactTarget({ title: title, body: (options && options.body) || '', data: (options && options.data) || {} }, false);
  if (target) return Promise.resolve(target);
  return withTimeout(feedTitleTarget(title), 1500).then(function (feedTarget) {
    if (feedTarget) return feedTarget;
    return /football\s+news/i.test(title + ' ' + ((options && options.body) || '')) ? FOOTBALL_NEWS_URL : '';
  });
}
function resolveTarget(notification) {
  var target = exactTarget(notification, false);
  if (target) return Promise.resolve(target);
  var title = (notification && notification.title) || '';
  var text = title + ' ' + ((notification && notification.body) || '');
  return readUnread().then(function (items) {
    return matchByTitle(title, items) || feedTitleTarget(title);
  }).catch(function () { return feedTitleTarget(title); })
    .then(function (matched) {
      if (matched) return matched;
      return /football\s+news/i.test(text) ? FOOTBALL_NEWS_URL : '';
    });
}
function samePage(a, b) {
  try {
    var x = new URL(a), y = new URL(b);
    return x.origin === y.origin && x.pathname === y.pathname && x.hash === y.hash;
  } catch (e) { return a === b; }
}
function clientRank(client, url) {
  var score = 0;
  try {
    var u = new URL(client.url);
    if (u.origin !== self.location.origin) return -1;
    if (samePage(client.url, url)) score += 100;
    if (u.search.indexOf('source=pwa') !== -1) score += 40; /* installed app window */
    if (client.focused) score += 20;
    if (client.visibilityState === 'visible') score += 10;
  } catch (e) { return -1; }
  return score;
}
function openExact(url, allowOpenWindow) {
  return clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    var ranked = list.map(function (c) { return { c: c, score: clientRank(c, url) }; })
      .filter(function (r) { return r.score >= 0; })
      .sort(function (a, b) { return b.score - a.score; });
    if (!ranked.length) {
      return allowOpenWindow ? clients.openWindow(url) : null;
    }
    var client = ranked[0].c;
    var done = function (c) {
      c = c || client;
      try { c.postMessage({ type: 'awr-deep-link', url: url }); } catch (e) {}
      return 'focus' in c ? c.focus().catch(function () { return c; }) : c;
    };
    if (samePage(client.url, url)) return done(client);
    if ('navigate' in client) {
      return client.navigate(url).then(done).catch(function () {
        return allowOpenWindow ? clients.openWindow(url) : done(client);
      });
    }
    return allowOpenWindow ? clients.openWindow(url) : done(client);
  });
}
/* Correction loop: OneSignal's own click handler may open/focus its
   launch URL a moment after ours runs. Re-assert the exact target for a
   few seconds so the reader always ends on that particular update —
   in the installed app window when present, else the browser tab. */
function openExactRepeated(url) {
  var delays = [0, 500, 1100, 2000, 3200];
  return delays.reduce(function (chain, delay, idx) {
    return chain.then(function () {
      return new Promise(function (resolve) { setTimeout(resolve, idx ? delay - delays[idx - 1] : 0); });
    }).then(function () {
      return clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
        var focusedWrong = list.some(function (c) {
          return c.focused && clientRank(c, url) >= 0 && !samePage(c.url, url);
        });
        var anySameOrigin = list.some(function (c) { return clientRank(c, url) >= 0; });
        var atTarget = list.some(function (c) { return samePage(c.url, url); });
        if (idx === 0 || focusedWrong || !anySameOrigin) {
          return openExact(url, true);
        }
        if (atTarget) return openExact(url, false);
        return null;
      });
    });
  }, Promise.resolve());
}

/* EVERY-UPDATE alerts (Joshua 2026-12-18): every site update in feed.xml
   gets its OWN notification carrying that particular topic as the title and
   its exact link. Bulletin, trending, football, Safest Legs, tutorials and
   breaking items are never batched into one alert and never dropped because
   several were published together. Seen items are stored as a set; on first
   run of this version only the 5 most recent unseen items alert (no flood of
   old stories), after that every unseen item alerts (max 10 per check, the
   rest stay unseen for the next check). */
var SEEN_KEY = 'https://africaworldreport.com.ng/__awr_seen_alerts__';
/* RED UNREAD BADGE v19 (Joshua 2026-12-18): unread updates are stored in
   Cache Storage so the service worker (push/periodic checks, app closed)
   and the page (in-app red count) share one count. setAppBadge puts the
   red number on the installed AWR TV News icon where supported (iOS Home
   Screen web apps, desktop Chrome/Edge/ChromeOS). Chrome on Android does
   not support numeric Badging API — Android itself shows a dot on the
   installed app icon while a notification is unread, and some launchers
   show their own count; the in-app red count always shows the number.
   CACHE name is deliberately unchanged so seen/unread state survives. */
var UNREAD_KEY = 'https://africaworldreport.com.ng/__awr_unread_alerts__';
function readUnread() {
  return caches.open(CACHE).then(function (cache) { return cache.match(UNREAD_KEY); })
    .then(function (r) { return r ? r.text() : '[]'; })
    .then(function (t) { try { var v = JSON.parse(t); return Array.isArray(v) ? v : []; } catch (e) { return []; } })
    .catch(function () { return []; });
}
function applyAppBadge(count) {
  try {
    if (self.navigator && 'setAppBadge' in self.navigator) {
      return count > 0 ? self.navigator.setAppBadge(count).catch(function () {})
        : (self.navigator.clearAppBadge ? self.navigator.clearAppBadge().catch(function () {}) : Promise.resolve());
    }
  } catch (e) {}
  return Promise.resolve();
}
function writeUnread(items) {
  items = items.slice(-99);
  return caches.open(CACHE)
    .then(function (cache) { return cache.put(UNREAD_KEY, new Response(JSON.stringify(items))); })
    .then(function () { return applyAppBadge(items.length); })
    .then(function () {
      return clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
        list.forEach(function (c) { try { c.postMessage({ type: 'awr-unread', items: items }); } catch (e) {} });
      });
    })
    .then(function () { return items; })
    .catch(function () { return items; });
}
function addUnreadItems(newItems) {
  if (!newItems || !newItems.length) return readUnread();
  return readUnread().then(function (items) {
    var have = {};
    items.forEach(function (i) { have[i.key] = 1; });
    newItems.forEach(function (i) {
      if (i && i.key && !have[i.key]) { items.push(i); have[i.key] = 1; }
    });
    items.sort(function (a, b) { return (b.when || 0) - (a.when || 0); });
    return writeUnread(items);
  });
}
function markUnreadRead(match) {
  return readUnread().then(function (items) {
    var kept = items.filter(function (i) {
      if (match.all) return false;
      if (match.key && i.key === match.key) return false;
      if (match.keys && match.keys.indexOf(i.key) !== -1) return false;
      if (match.url && i.url === match.url) return false;
      if (match.title && i.title === match.title) return false;
      return true;
    });
    return kept.length === items.length ? items : writeUnread(kept);
  });
}
function unreadUrlFor(title, options) {
  var data = (options && options.data) || {};
  if (data.url) return alertUrl({ title: title, link: data.url });
  var target = exactTarget({ title: title, body: (options && options.body) || '', data: data });
  return target || self.location.origin + '/';
}
function decodeEntities(t) {
  return (t || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
}
function feedItems(xml) {
  var items = [], m;
  var re = /<item>([\s\S]*?)<\/item>/g;
  while ((m = re.exec(xml)) !== null) {
    var block = m[1];
    function tag(name) {
      var t = block.match(new RegExp('<' + name + '[^>]*>([\\s\\S]*?)</' + name + '>'));
      return t ? decodeEntities(t[1]) : '';
    }
    var title = tag('title'), link = tag('link');
    if (!title || !link) continue;
    var guid = tag('guid') || link;
    var when = Date.parse(tag('pubDate')) || 0;
    items.push({ title: title, link: link, guid: guid, description: tag('description'),
      category: tag('category'), when: when, key: guid + '|' + title });
  }
  return items;
}
function notifyItem(item) {
  var url = alertUrl(item);
  return self.registration.showNotification(item.title.slice(0, 110), {
    body: (item.description || 'Tap to read this update on Africa World Report.').slice(0, 180),
    tag: 'awr-' + item.key,
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    timestamp: item.when || Date.now(),
    data: { url: url }
  });
}
function checkFeed(notifyFirst) {
  return fetch('/feed.xml?alerts=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (xml) {
      var items = feedItems(xml);
      if (!items.length) return null;
      return caches.open(CACHE).then(function (cache) {
        return Promise.all([cache.match(SEEN_KEY), cache.match(KEY)]).then(function (res) {
          var read = function (r) { return r ? r.text() : Promise.resolve(''); };
          return Promise.all([read(res[0]), read(res[1])]).then(function (vals) {
            var seen = null;
            try { seen = JSON.parse(vals[0]); } catch (e) {}
            var firstRun = !Array.isArray(seen);
            if (firstRun) seen = vals[1] ? items.filter(function (i) { return i.link === vals[1]; }).map(function (i) { return i.key; }) : [];
            var seenSet = {};
            seen.forEach(function (k) { seenSet[k] = 1; });
            var unseen = items.filter(function (i) { return !seenSet[i.key]; })
              .sort(function (a, b) { return b.when - a.when; });
            var cap = firstRun ? (notifyFirst ? 5 : 5) : 10;
            var toNotify = unseen.slice(0, cap);
            var canNotify = self.Notification && Notification.permission === 'granted';
            /* Mark notified + (on first run) all older items as seen, so old
               stories never flood; un-notified overflow stays unseen. */
            var mark = firstRun ? items.map(function (i) { return i.key; })
              : seen.concat(toNotify.map(function (i) { return i.key; }));
            return cache.put(SEEN_KEY, new Response(JSON.stringify(mark.slice(-200)))).then(function () {
              if (!toNotify.length) return null;
              if (!canNotify) {
                /* No notification permission: still count these as unread
                   for the red in-app / app-icon badge. */
                return addUnreadItems(toNotify.map(function (item) {
                  return { key: 'awr-' + item.key, title: item.title, url: alertUrl(item), when: item.when || Date.now() };
                }));
              }
              /* Oldest first so the newest topic sits on top of the tray. */
              return toNotify.slice().reverse().reduce(function (chain, item) {
                return chain.then(function () { return notifyItem(item); });
              }, Promise.resolve());
            });
          });
        });
      });
    })
    .catch(function () { return null; });
}

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim().then(function () {
    return readUnread().then(function (items) { return applyAppBadge(items.length); });
  }));
});
self.addEventListener('periodicsync', function (e) {
  if (e.tag === 'awr-feed-check') e.waitUntil(checkFeed(false));
});
self.addEventListener('sync', function (e) {
  if (e.tag === 'awr-feed-check') e.waitUntil(checkFeed(false));
});
self.addEventListener('message', function (e) {
  if (!e.data) return;
  if (e.data.type === 'awr-check-feed') e.waitUntil(checkFeed(!!e.data.notifyFirst));
  else if (e.data.type === 'awr-get-unread') {
    e.waitUntil(readUnread().then(function (items) {
      if (e.ports && e.ports[0]) e.ports[0].postMessage({ type: 'awr-unread', items: items });
      return applyAppBadge(items.length);
    }));
  } else if (e.data.type === 'awr-mark-read') {
    e.waitUntil(markUnreadRead(e.data));
  } else if (e.data.type === 'awr-sync-unread') {
    /* Page detected new feed items / reads: merge, honouring page reads. */
    e.waitUntil(markUnreadRead({ keys: e.data.readKeys || [] })
      .then(function () { return addUnreadItems(e.data.items || []); }));
  }
});
self.addEventListener('notificationclick', function (e) {
  /* One waitUntil chain: mark read, resolve the exact update (stamped
     awrTarget / Additional Data url / launch URL / Safest-Football
     section / unread+feed title match), then land there and keep
     re-asserting briefly so OneSignal's own homepage open cannot win
     the race. Works for native alerts, OneSignal pushes, action
     buttons, browser tabs and the installed standalone app. */
  e.notification.close();
  e.waitUntil(
    markUnreadRead({ key: e.notification.tag || '', title: e.notification.title || '' })
      .then(function () { return resolveTarget(e.notification); })
      .then(function (target) {
        if (!target) target = self.location.origin + '/';
        return openExactRepeated(target);
      })
      .catch(function () { return clients.openWindow(self.location.origin + '/'); })
  );
});
