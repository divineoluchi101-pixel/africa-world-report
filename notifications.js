/* v24 article-home-arrow-back (Joshua 2026-12-18: notification opened the exact article, but after finishing there was no arrow to switch to the homepage, and left-edge swipe/back did not take him home): every /blog/*.html article carries a clear navy "← Back to Homepage" arrow at the top and a big red "← Finished? Back to Homepage" button at the bottom (static HTML, mobile + desktop; this script injects them on any future article missing them). Direct entries (notification tap, shared link, search — no same-site referrer) seed the homepage into history behind the article (replaceState '/' then pushState article URL), so the phone Back button / left-edge swipe returns to the homepage instead of exiting; a left-edge swipe fallback also goes home. Normal in-site navigation keeps natural back behaviour. Autopilot: new articles must include both arrows + v24 script. */
/* v23 desktop-big-stack (Joshua 2026-12-18: Add us on Google / Alerts ON-Free alerts / Install too small on desktop; big on desktop >820px only, mobile <=820px exactly as before) + v22 center-install-sequence (Joshua 2026-12-18: once you open the site there should be a big button covering almost the middle telling you to install the app; sequence: big center Install first for first-time user, then big Turn on notification bell prompt follows): first-time/not-installed visitors (not standalone, no awr-app-installed flag, not snoozed, not /subscribe.html) get the Step 1 install panel auto-opened BIG in the centre ~1.2s after open (dim backdrop, spherical logo, huge Install button); dismissible via X/backdrop/Esc (1-day snooze) or Continue reading (3-day snooze) so reading is never blocked permanently; small bottom-left Install/Free alerts/Add-us buttons remain. Install success (prompt accepted/appinstalled/manual continue) closes centre Step 1 and Step 2 Turn on notifications opens BIG in the centre too (Allow -> Successful centre, auto-close); iPhone guide + denied guidance also centre. Already-installed flag + permission not granted -> big centre bell prompt instead of install. Standalone installed app: no install prompt ever, Step 2 centre on first app open if pending. Manual Free alerts tap still opens the small panel. */
/* v21 deep-link-universal: notification tap always lands on that particular update — SW stamps awrTarget before showing (explicit url/launch, Safest/Football section, feed title match for homepage-only OneSignal sends), click handler resolves + re-asserts exact target over OneSignal's own homepage open (race fix), prefers installed standalone app window, page honours awr-deep-link messages + title-match fallback. Sender rule unchanged: Launch URL AND Additional Data url = exact article/section. */
/* v19 red-unread-badge: red number on Free alerts button + unread list in panel + navigator.setAppBadge(count) for installed AWR TV News icon where supported (Android Chrome: OS dot while notification unread; in-app number always). Unread = new feed updates not yet opened; opening exact article/section or tapping its notification marks it read; Mark all read clears. First v19 run seeds latest 5 updates as unread (no old-story flood). */
/* v20 install-real-app: Joshua installed but could not find AWR TV News in app search ("no relevant app"). Cause: manifest icons pointed to /notification-icon-*.png + /maskable-icon-*.png URLs that 404 on the server (binary PNGs cannot be text-pushed; SW interception only helps on-device, WebAPK minting fetches icons server-side and fails -> mere shortcut, absent from app drawer). Fix: manifest icons are now embedded data-URI PNGs (192 any, 512 any, 384 maskable, spherical logo, decode-verified) + live SVG; NO 404 icon URLs in manifest. SW registered on page load for installability. Never put a non-live icon URL in the manifest again. v18 add-us-on-google-favorites-fallback: Joshua tapped Add us on Google and Google showed No results. Cause: (1) Google renamed Preferred Sources to Favorites on 2026-12-01 — current official deeplink is https://www.google.com/preferences/favorites?q=africaworldreport.com.ng (old /preferences/source is stale); (2) eligibility is Google-controlled with NO sign-up/application — only domain/subdomain sites that Google itself lists in the Favorites tool can be added, sources not updated regularly may be unavailable, and a button/deeplink cannot create eligibility. AWR is a domain publishing daily, so structural rule is met, but Google has not listed it yet (No results). Fix: button now opens an honest panel — primary current Favorites deeplink, plain No-results explanation, and working follow alternatives that never dead-end (Free alerts, Install AWR TV News app, Find us on Google Search site: search, YouTube bell, RSS). Never claim AWR is addable/ranked on Google until Joshua sees it in the Favorites tool and ticks it. Recheck eligibility weekly; when listed, panel primary link completes the add. v16 add-us-on-google: visible white "Add us on Google" pill above Install (bottom-left stack, rises above sticky subscribe bar) linking to Google's official Preferred Sources deeplink https://www.google.com/preferences/favorites?q=africaworldreport.com.ng — reader taps Add/confirm there so AWR can appear more in their Google Top Stories/Search; also linked in Free alerts panel + subscribe.html. Eligibility is Google-controlled (domain must appear in source preferences tool); never claim guaranteed ranking. v15 install-button-visible: Install button forced visible (!important display/visibility/opacity, top z-index), clear bottom-left position above Free alerts, larger label; cache-busted v15 on all pages (Joshua refreshed and saw no Install button — stale HTML/JS cache). v14 install-then-notifications: professional two-step flow — install success (appinstalled / accepted prompt / manual continue / first standalone app open) pops Step 2 Turn on notifications; Allow clears to Successful; Not now snoozes; denied shows settings guidance. v13 install-app: Install AWR TV News web-app button/prompt (beforeinstallprompt, fallback instructions, hidden when installed/standalone); manifest name/short_name AWR TV News, spherical PNG icons. v12 every-update: each feed.xml update alerts separately with its topic + exact link (awr-sw.js). OneSignal instant send per update is an autopilot step (see NOTES.md) — no API key in site code. v11 PNG icon: OneSignal sends must use PNG spherical logo (notification-icon-256.png / dashboard upload), never SVG (Android shows A/bell). awr-sw.js rewrites showNotification icon/badge to embedded PNG. */
/* AWR free phone alerts (2026-12-18, v10 spherical logo + exact deep links + OneSignal instant push)
   Native browser notifications only — NO follow.it, NO email form, NO
   redirect, NO install page, NO security-check page. Tapping "Turn on
   phone alerts" asks the phone/browser for notification permission and
   registers /awr-sw.js, which checks /feed.xml (daily bulletin, trending,
   football/Safest Legs) and notifies on new items. Background delivery
   depends on the phone/browser (Periodic Background Sync on installed
   Chrome/Android; otherwise checks when the site is opened). True instant
   Instant off-site push runs through OneSignal (App ID below, public
   identifier only — never an API key in site code), sharing this same
   /awr-sw.js service worker so the native welcome-codes/feed alerts and
   OneSignal push coexist under one scope. Opt-in only:
   new subscribers immediately get a welcome notification with today's
   Safest Legs codes (read live from the homepage #safest-legs section,
   so autopilot only has to keep that section current); existing opt-ins
   get today's codes once when they next open the site. No mass or
   unsolicited sending is possible or attempted. */
(function () {
  /* Exact notification deep links (Joshua 2026-12-18): football/Safest
     alerts land straight on #safest-legs, never homepage top; every other
     alert lands on its exact article/update. The homepage is heavy and
     late-loading media can shift layout on mobile, so re-scroll to the
     hash target as the page settles (cancelled if the reader scrolls). */
  var SAFEST_URL = 'https://africaworldreport.com.ng/?awr_go=safest-legs#safest-legs';
  var FOOTBALL_NEWS_URL = 'https://africaworldreport.com.ng/#football-news';
  function isSafestAlertText(text) {
    return /safest\s*legs|bet9ja|sportybet|betking/i.test(text || '');
  }
  function isFootballNewsText(text) {
    return /football\s+news/i.test(text || '');
  }
  function exactAlertUrl(raw, title, body) {
    var text = (title || '') + ' ' + (body || '');
    var u = null;
    try { if (raw) u = new URL(raw, window.location.origin); } catch (e) {}
    var isHome = !u || (u.origin === window.location.origin &&
      (u.pathname === '/' || u.pathname === '/index.html') && !u.hash); /* ?source=pwa etc still home */
    if (isHome && isSafestAlertText(text)) return SAFEST_URL;
    /* Football News article titles must title-match to their exact article
       first (click handler below); generic section is only last resort. */
    return u ? u.href : '';
  }
  var deepLinkTimers = [];
  function cancelDeepLinkScroll() {
    deepLinkTimers.forEach(function (t) { clearTimeout(t); });
    deepLinkTimers = [];
  }
  function headerOffset() {
    var offset = 10;
    ['.topstrip', '.masthead', 'header', 'nav'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var style = window.getComputedStyle(el);
      if (style.position !== 'fixed' && style.position !== 'sticky') return;
      var rect = el.getBoundingClientRect();
      if (rect.top <= offset + 4 && rect.bottom > offset && rect.bottom < 300) {
        offset = Math.max(offset, rect.bottom + 10);
      }
    });
    return offset;
  }
  function deepLinkId() {
    try {
      var go = new URLSearchParams(window.location.search).get('awr_go');
      if (go) return go;
    } catch (e) {}
    return window.location.hash ? window.location.hash.slice(1) : '';
  }
  function scrollToHashTarget() {
    var id = deepLinkId();
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (e) {}
    var el = document.getElementById(id);
    if (!el) return;
    var offset = headerOffset();
    el.style.scrollMarginTop = offset + 'px';
    var y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    try { window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, Math.max(0, y)); }
  }
  function scheduleDeepLinkScroll() {
    if (!deepLinkId()) return;
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    cancelDeepLinkScroll();
    [0, 80, 250, 600, 1200, 2200, 3600].forEach(function (delay) {
      deepLinkTimers.push(setTimeout(scrollToHashTarget, delay));
    });
  }
  scheduleDeepLinkScroll();
  window.addEventListener('load', scheduleDeepLinkScroll);
  window.addEventListener('hashchange', scheduleDeepLinkScroll);
  ['touchstart', 'wheel', 'keydown'].forEach(function (name) {
    window.addEventListener(name, cancelDeepLinkScroll, { passive: true });
  });

  /* v24 article home arrow + back/swipe to homepage (see header). */
  (function setupArticleHome() {
    try {
      var path = window.location.pathname;
      /* Back/swipe landed on the seeded homepage entry (incl. bfcache
         restore): load the real homepage now. */
      if (window.history.state && window.history.state.awrHomeSeed &&
          (path === '/' || path === '/index.html')) {
        window.location.replace('/');
        return;
      }
      var isArticle = /^\/blog\/[^/]+\.html$/.test(path) && path !== '/blog/index.html';
      if (!isArticle || !document.body) return;

      /* Visible arrows — inject only if the static HTML is missing them
         (future articles), so there is never a duplicate. */
      if (!document.querySelector('[data-awr-home-arrow="top"]')) {
        var top = document.createElement('nav');
        top.setAttribute('data-awr-home-arrow', 'top');
        top.setAttribute('aria-label', 'Back to homepage');
        top.style.cssText = 'max-width:820px;margin:0 auto;padding:14px 20px 0;box-sizing:border-box';
        top.innerHTML = '<a href="/" aria-label="Back to Africa World Report homepage" style="display:inline-flex;align-items:center;gap:10px;background:#061631;color:#fff!important;text-decoration:none;font:700 17px/1.2 Arial,Helvetica,sans-serif;padding:13px 20px;border:3px solid #f2b705;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.18)"><span aria-hidden="true" style="font-size:24px;line-height:1">&#8592;</span> Back to Homepage</a>';
        document.body.insertBefore(top, document.body.firstChild);
      }
      if (!document.querySelector('[data-awr-home-arrow="bottom"]')) {
        var bottom = document.createElement('nav');
        bottom.setAttribute('data-awr-home-arrow', 'bottom');
        bottom.setAttribute('aria-label', 'Back to homepage');
        bottom.style.cssText = 'max-width:820px;margin:26px auto 10px;padding:0 20px;box-sizing:border-box;text-align:center';
        bottom.innerHTML = '<a href="/" aria-label="Finished reading? Back to Africa World Report homepage" style="display:flex;align-items:center;justify-content:center;gap:12px;background:#d90429;color:#fff!important;text-decoration:none;font:800 19px/1.25 Arial,Helvetica,sans-serif;padding:18px 22px;border:3px solid #f2b705;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.2)"><span aria-hidden="true" style="font-size:28px;line-height:1">&#8592;</span> Finished? Back to Homepage</a><p style="margin:10px 0 0;font:400 14px/1.4 Arial,Helvetica,sans-serif;color:#444">Latest news, trending stories and today\'s football codes are on the homepage.</p>';
        var footer = document.querySelector('footer');
        if (footer && footer.parentNode) footer.parentNode.insertBefore(bottom, footer);
        else document.body.appendChild(bottom);
      }

      /* Seed homepage behind the article on direct entry (notification
         tap / shared link / search), so Back and the left-edge swipe
         gesture return to the homepage instead of leaving the site.
         In-site arrivals keep their natural previous page. */
      var sameSiteReferrer = false;
      try {
        sameSiteReferrer = !!document.referrer &&
          new URL(document.referrer).origin === window.location.origin;
      } catch (e) {}
      var alreadySeeded = !!(window.history.state && window.history.state.awrArticle);
      if (!sameSiteReferrer && !alreadySeeded) {
        var articleUrl = window.location.href;
        window.history.replaceState({ awrHomeSeed: true }, '', '/');
        window.history.pushState({ awrArticle: true, awrSeededHome: true }, '', articleUrl);
      }
      window.addEventListener('popstate', function (event) {
        if (event.state && event.state.awrHomeSeed) window.location.replace('/');
      });
      window.addEventListener('pageshow', function () {
        if (window.history.state && window.history.state.awrHomeSeed &&
            (window.location.pathname === '/' || window.location.pathname === '/index.html')) {
          window.location.replace('/');
        }
      });

      /* Left-edge swipe fallback for installed-app windows where the
         browser edge gesture is unavailable: a deliberate swipe starting
         at the very left edge goes to the homepage. */
      var swipeStartX = null, swipeStartY = null, swipeStartT = 0;
      document.addEventListener('touchstart', function (event) {
        var touch = event.changedTouches && event.changedTouches[0];
        if (!touch) return;
        swipeStartX = touch.clientX <= 28 ? touch.clientX : null;
        swipeStartY = touch.clientY;
        swipeStartT = Date.now();
      }, { passive: true });
      document.addEventListener('touchend', function (event) {
        var touch = event.changedTouches && event.changedTouches[0];
        if (!touch || swipeStartX === null) return;
        var dx = touch.clientX - swipeStartX;
        var dy = Math.abs(touch.clientY - swipeStartY);
        swipeStartX = null;
        if (dx > 80 && dy < 70 && Date.now() - swipeStartT < 700) {
          window.location.href = '/';
        }
      }, { passive: true });
    } catch (e) { /* arrows are static HTML; never break alerts */ }
  })();

  if (document.getElementById('awrNotifyBtn')) return;

  /* OneSignal instant push (2026-12-18): load SDK, init with the public
     App ID, reuse /awr-sw.js (it importScripts the OneSignal worker) so
     there is exactly one service worker for scope /. OneSignal's own
     bell/prompt/welcome are disabled — Joshua's Free alerts button,
     position, Successful panel and welcome-codes notification stay the
     only visible flow. Existing opt-ins are registered with OneSignal
     on init; new opt-ins call __awrOneSignalOptIn() after Allow. */
  var oneSignalReady = new Promise(function (resolve) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function (OneSignal) {
      try {
        await OneSignal.init({
          appId: "9a66c649-40a2-48c2-9a87-b424dcbef47a",
          serviceWorkerPath: "awr-sw.js",
          serviceWorkerParam: { scope: "/" },
          notificationClickHandlerMatch: "origin",
          notificationClickHandlerAction: "navigate",
          notifyButton: { enable: false },
          welcomeNotification: { disable: true },
          promptOptions: { slidedown: { prompts: [{ type: "push", autoPrompt: false }] } }
        });
        try {
          OneSignal.Notifications.addEventListener('click', function (event) {
            var n = (event && event.notification) || {};
            var d = n.additionalData || n.data || {};
            var candidates = [d.url, d.deepLink, d.targetUrl,
              event && event.result && event.result.url,
              n.launchURL, n.launchUrl, n.url];
            var raw = '';
            for (var i = 0; i < candidates.length; i++) {
              if (!candidates[i]) continue;
              var candidate = exactAlertUrl(candidates[i], n.title || n.heading, n.body || n.content);
              if (candidate && !/^https:\/\/africaworldreport\.com\.ng\/?$/.test(candidate)) { raw = candidate; break; }
              if (!raw) raw = candidate;
            }
            var target = exactAlertUrl(raw, n.title || n.heading, n.body || n.content);
            var isHomeTarget = !target || /^https:\/\/africaworldreport\.com\.ng\/(index\.html)?(\?[^#]*)?$/.test(target);
            if (target && !isHomeTarget && target !== window.location.href) { window.location.href = target; return; }
            if (!isHomeTarget) { scheduleDeepLinkScroll(); return; }
            /* Homepage-only launch: find that particular update by title
               (unread list first, then feed.xml) and go straight there. */
            var heading = n.title || n.heading || '';
            var goTitle = function (items) {
              var best = null, bestScore = 0;
              var toks = function (t) {
                return String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
                  .filter(function (w) { return w.length > 2; });
              };
              var ht = toks(heading);
              (items || []).forEach(function (i) {
                var it = toks(i.title), set = {};
                it.forEach(function (w) { set[w] = 1; });
                var hit = ht.filter(function (w) { return set[w]; }).length;
                var score = ht.length && it.length ? hit / Math.min(ht.length, it.length) : 0;
                if (score > bestScore) { bestScore = score; best = i; }
              });
              if (best && bestScore >= 0.6 && (best.url || best.link)) {
                window.location.href = best.url || best.link;
                return true;
              }
              return false;
            };
            try { if (typeof unreadItems !== 'undefined' && goTitle(unreadItems)) return; } catch (e) {}
            fetch('/feed.xml?deeplink=' + Date.now(), { cache: 'no-store' })
              .then(function (r) { return r.text(); })
              .then(function (xml) {
                var doc = new DOMParser().parseFromString(xml, 'text/xml');
                var items = [];
                doc.querySelectorAll('item').forEach(function (node) {
                  var t = node.querySelector('title'), l = node.querySelector('link');
                  if (t && l) items.push({ title: t.textContent.trim(), url: l.textContent.trim() });
                });
                if (!goTitle(items)) { if (isFootballNewsText(heading)) window.location.href = FOOTBALL_NEWS_URL; else scheduleDeepLinkScroll(); }
              }).catch(function () { scheduleDeepLinkScroll(); });
          });
        } catch (e) {}
        resolve(OneSignal);
      } catch (e) { resolve(null); }
    });
    var sdk = document.createElement('script');
    sdk.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    sdk.defer = true;
    document.head.appendChild(sdk);
  });
  window.__awrOneSignalOptIn = function () {
    return oneSignalReady.then(function (OneSignal) {
      if (!OneSignal) return null;
      try { return OneSignal.User.PushSubscription.optIn(); }
      catch (e) { return null; }
    }).catch(function () { return null; });
  };
  var css = ''
    + '#awrNotifyBtn{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;z-index:9998;background:linear-gradient(135deg,#d92323,#8f0f1d);color:#fff;border:1.5px solid #f5c542;border-radius:999px;padding:7px 11px;font:700 12px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrNotifyBtn:hover{filter:brightness(1.12)}'
    + '#awrNotifyPanel{position:fixed;left:10px;bottom:calc(48px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 90px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrNotifyPanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrNotifyPanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrNotifyOn{width:100%;background:#d92323;color:#fff;border:0;border-radius:12px;padding:14px 16px;font-weight:800;font-size:15px;cursor:pointer}'
    + '#awrNotifyOn:disabled{opacity:.6}'
    + '#awrNotifyClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrNotifyPanel .small{font-size:12px;color:#52627d;margin-top:10px}'
    + '#awrNotifyPanel .noinstall{background:#eaf7ea;border:1px solid #7bb87b;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#14532d}'
    + '#awrNotifyStatus{font-size:13px;font-weight:700;margin-top:10px}'
    + '#awrNotifyPanel .success{text-align:center;padding:18px 6px}'
    + '#awrNotifyPanel .success .tick{font-size:52px;line-height:1}'
    + '#awrNotifyPanel .success h2{margin:10px 0 6px;font-size:26px;color:#14532d}'
    + '#awrNotifyPanel .success p{margin:0}'
    + '#awrNotifyPanel .codes{background:#062b1c;color:#fff;border-radius:12px;padding:10px 12px;margin-top:12px;font-size:14px;line-height:1.55}'
    + '#awrNotifyPanel .codes b{color:#ffd84d}'
    + '#awrNotifyPanel a{color:#b3001b;font-weight:700}'
    + 'body.awr-subbar-on #awrNotifyBtn{bottom:calc(54px + env(safe-area-inset-bottom,0px))}'
    + 'body.awr-subbar-on #awrNotifyPanel{bottom:calc(92px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 148px)}'
    + '#awrInstallBtn{position:fixed!important;left:10px!important;bottom:calc(48px + env(safe-area-inset-bottom,0px))!important;transition:bottom .35s ease;z-index:2147483000!important;display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;max-width:calc(100vw - 110px);white-space:nowrap;align-items:center;gap:6px;background:linear-gradient(135deg,#0a2350,#07122e);color:#fff;border:1.5px solid #f5c542;border-radius:999px;padding:5px 11px 5px 6px;font:800 12px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrInstallBtn img{width:22px;height:22px;border-radius:50%;display:block}'
    + '#awrInstallBtn:hover{filter:brightness(1.15)}'
    + '#awrInstallPanel{position:fixed;left:10px;bottom:calc(86px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 138px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrInstallPanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrInstallPanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrInstallPanel .applogo{width:72px;height:72px;border-radius:50%;display:block;margin:0 auto 10px}'
    + '#awrInstallNow{width:100%;background:#0a2350;color:#fff;border:2px solid #f5c542;border-radius:12px;padding:14px 16px;font-weight:800;font-size:15px;cursor:pointer}'
    + '#awrInstallClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrInstallPanel .small{font-size:12px;color:#52627d}'
    + 'body.awr-subbar-on #awrInstallBtn{bottom:calc(92px + env(safe-area-inset-bottom,0px))!important}'
    + 'body.awr-subbar-on #awrInstallPanel{bottom:calc(130px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 196px)}'
    + '#awrGoogleBtn{position:fixed!important;left:10px!important;bottom:calc(86px + env(safe-area-inset-bottom,0px))!important;transition:bottom .35s ease;z-index:9997!important;display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;align-items:center;gap:6px;background:#fff;color:#1f1f1f;border:1.5px solid #dadce0;border-radius:999px;padding:6px 11px 6px 8px;font:700 12px Arial,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.28)}'
    + '#awrGoogleBtn:hover{filter:brightness(.97);border-color:#4285f4}'
    + '#awrGoogleBtn svg{width:16px;height:16px;display:block;flex:none}'
    + 'body.awr-subbar-on #awrGoogleBtn{bottom:calc(130px + env(safe-area-inset-bottom,0px))!important}'
    + '@media(max-width:820px){#awrNotifyBtn{padding:7px 11px;font-size:12px}#awrInstallBtn{font-size:12px;padding:5px 11px 5px 6px}#awrInstallBtn img{width:22px;height:22px}#awrGoogleBtn{bottom:calc(86px + env(safe-area-inset-bottom,0px))!important;font-size:12px;padding:6px 11px 6px 8px}body.awr-subbar-on #awrGoogleBtn{bottom:calc(130px + env(safe-area-inset-bottom,0px))!important}}'
    + '#awrNotifyPanel .stepbadge{display:inline-block;background:#0a2350;color:#ffd84d;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px}'
    + '#awrNotifyPanel .applogo{width:64px;height:64px;border-radius:50%;display:block;margin:0 auto 8px}'
    + '#awrNotifyPanel .benefits{margin:0 0 12px;padding:0;list-style:none;font-size:14px;line-height:1.45}'
    + '#awrNotifyPanel .benefits li{margin:6px 0;padding-left:26px;position:relative}'
    + '#awrNotifyPanel .benefits li:before{content:"✓";position:absolute;left:2px;color:#14803c;font-weight:900}'
    + '#awrNotifyLater{width:100%;background:transparent;color:#52627d;border:0;padding:10px;font-weight:700;font-size:14px;cursor:pointer}'
    + '#awrInstallContinue{width:100%;background:#fff;color:#0a2350;border:2px solid #0a2350;border-radius:12px;padding:12px 16px;font-weight:800;font-size:15px;cursor:pointer;margin-top:10px}'
    + '#awrGoogleBtn{cursor:pointer}'
    + '#awrGooglePanel{position:fixed;left:10px;bottom:calc(124px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 194px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrGooglePanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrGooglePanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrGooglePanel .applogo{width:64px;height:64px;border-radius:50%;display:block;margin:0 auto 8px}'
    + '#awrGoogleClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrGooglePanel .gopt{display:block;width:100%;box-sizing:border-box;text-align:center;background:#fff;color:#0a2350;border:2px solid #0a2350;border-radius:12px;padding:12px 14px;font-weight:800;font-size:14px;cursor:pointer;text-decoration:none;margin:8px 0}'
    + '#awrGooglePanel .gprimary{background:#4285f4;border-color:#4285f4;color:#fff;font-size:15px}'
    + '#awrGooglePanel .small{font-size:12px;color:#52627d}'
    + 'body.awr-subbar-on #awrGooglePanel{bottom:calc(168px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 252px)}'
    + '#awrNotifyBtn .awrUnreadBadge{position:absolute;top:-11px;right:-9px;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#ff1a1a;color:#fff;border:2px solid #fff;font:900 11px Arial,sans-serif;line-height:1;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:2}'
    + '#awrUnreadBox{background:#fff1f1;border:2px solid #ff1a1a;border-radius:14px;padding:12px;margin:0 0 14px}'
    + '#awrUnreadBox h3{margin:0 0 8px;font-size:16px;color:#b3001b}'
    + '#awrUnreadBox ul{margin:0;padding:0;list-style:none}'
    + '#awrUnreadBox li{margin:8px 0;font-size:14px;line-height:1.4}'
    + '#awrUnreadBox a{color:#0a2350;font-weight:800;text-decoration:none}'
    + '#awrUnreadBox a:hover{text-decoration:underline}'
    + '#awrMarkAllRead{width:100%;background:#ff1a1a;color:#fff;border:0;border-radius:10px;padding:10px;font-weight:900;font-size:14px;cursor:pointer;margin-top:10px}'
    + '#awrCenterBackdrop{position:fixed;inset:0;background:rgba(4,12,30,.62);backdrop-filter:blur(2px);z-index:9997}'
    + '#awrInstallPanel.awr-center,#awrNotifyPanel.awr-center{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:92dvh;padding:30px 28px;border-width:3px;border-radius:26px;z-index:2147483001!important;box-shadow:0 24px 70px rgba(0,0,0,.55)}'
    + '#awrInstallPanel.awr-center .applogo{width:112px;height:112px;margin-bottom:14px}'
    + '#awrInstallPanel.awr-center h2{font-size:32px;margin:0 30px 10px}'
    + '#awrInstallPanel.awr-center p{font-size:16px;line-height:1.55}'
    + '#awrInstallPanel.awr-center #awrInstallNow{padding:22px 18px;font-size:21px;border-radius:16px}'
    + '#awrInstallPanel.awr-center #awrInstallContinue{padding:16px;font-size:16px}'
    + '#awrInstallLater{width:100%;background:transparent;color:#52627d;border:0;padding:12px;font-weight:700;font-size:15px;cursor:pointer}'
    + '#awrNotifyPanel.awr-center .applogo{width:96px;height:96px}'
    + '#awrNotifyPanel.awr-center h2{font-size:29px;margin:0 30px 10px}'
    + '#awrNotifyPanel.awr-center p{font-size:15px}'
    + '#awrNotifyPanel.awr-center .benefits{font-size:16px}'
    + '#awrNotifyPanel.awr-center #awrNotifyOn{padding:21px 18px;font-size:20px;border-radius:16px;background:linear-gradient(135deg,#d92323,#8f0f1d);border:2px solid #f5c542}'
    + '@media(max-width:560px){#awrInstallPanel.awr-center,#awrNotifyPanel.awr-center{width:94vw;padding:24px 18px}#awrInstallPanel.awr-center h2{font-size:27px}#awrNotifyPanel.awr-center h2{font-size:25px}}'
    + '@media(min-width:821px){#awrNotifyBtn{left:12px;font-size:12.5px}#awrInstallBtn{left:12px!important;font-size:12.5px}#awrGoogleBtn{left:12px!important;font-size:12.5px}}'
    + '@media(prefers-reduced-motion:reduce){#awrNotifyBtn,#awrNotifyPanel,#awrInstallBtn,#awrInstallPanel,#awrGoogleBtn,#awrGooglePanel{transition:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'awrNotifyBtn';
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#bell"/></svg> Free alerts';
  document.body.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'awrNotifyPanel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Turn on free Africa World Report phone alerts');
  panel.hidden = true;
  panel.innerHTML = ''
    + '<button id="awrNotifyClose" type="button" aria-label="Close">×</button>'
    + '<img class="applogo" src="/awr-logo-spherical.svg?v=20261218-spherical-logo-v10" alt="AWR TV News logo">'
    + '<div style="text-align:center"><span class="stepbadge" id="awrNotifyStep">Free alerts</span></div>'
    + '<h2 style="text-align:center">Turn on notifications</h2>'
    + '<p style="text-align:center">Get every AWR TV News update on this phone — free, no spam, turn off anytime.</p>'
    + '<ul class="benefits"><li>Daily bulletin &amp; breaking trending stories</li><li>Football news &amp; Safest Legs codes (18+, analysis only)</li><li>Each alert opens that exact story — never just the homepage</li></ul>'
    + '<button id="awrNotifyOn" type="button"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#bell"/></svg> Turn on notifications</button>'
    + '<button id="awrNotifyLater" type="button">Not now</button>'
    + '<p id="awrNotifyStatus" role="status" aria-live="polite"></p>'
    + '<p class="small">Your phone will ask “Allow notifications?” — tap Allow. You can turn alerts off anytime in your browser/site settings. Football codes are analysis only — no guaranteed win, 18+ only, never stake money you cannot afford to lose.</p>'
    + '<p class="small">More ways: <a href="/subscribe.html">how alerts work</a> · <a href="https://www.youtube.com/@AWRTVNews?sub_confirmation=1" target="_blank" rel="noopener">AWR TV YouTube bell</a> · <a href="/feed.xml">RSS feed</a> · <a href="https://www.google.com/preferences/favorites?q=africaworldreport.com.ng" target="_blank" rel="noopener">Add us on Google</a></p>';
  document.body.appendChild(panel);

  /* Add us on Google (Joshua 2026-12-18, v18 fallback): Google renamed
     Preferred Sources to Favorites (2026-12-01); current official deeplink
     is /preferences/favorites?q=domain. Eligibility is Google-controlled,
     no sign-up: only sites Google lists in the Favorites tool can be added.
     Joshua saw "No results", so AWR is not listed yet. The button therefore
     opens a panel: try the current Favorites add first, and if Google shows
     No results, working follow routes (Free alerts / Install / Google
     Search / YouTube / RSS) are right there — never a dead end. */
  var googleBtn = document.createElement('button');
  googleBtn.id = 'awrGoogleBtn';
  googleBtn.type = 'button';
  googleBtn.setAttribute('aria-haspopup', 'dialog');
  googleBtn.setAttribute('aria-expanded', 'false');
  googleBtn.setAttribute('aria-label', 'Add Africa World Report on Google, or follow AWR TV News free');
  googleBtn.title = 'Add us on Google — follow AWR TV News free';
  googleBtn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>Add us on Google';
  document.body.appendChild(googleBtn);

  var googlePanel = document.createElement('div');
  googlePanel.id = 'awrGooglePanel';
  googlePanel.setAttribute('role', 'dialog');
  googlePanel.setAttribute('aria-label', 'Add Africa World Report on Google or follow free');
  googlePanel.hidden = true;
  googlePanel.innerHTML = ''
    + '<button id="awrGoogleClose" type="button" aria-label="Close">×</button>'
    + '<img class="applogo" src="/awr-logo-spherical.svg?v=20261218-spherical-logo-v10" alt="AWR TV News logo">'
    + '<h2 style="text-align:center">Add us on Google <svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#star"/></svg></h2>'
    + '<p style="text-align:center">Google now calls this <strong>Favorites</strong>. Tap below, then tick/add <strong>Africa World Report</strong> if Google shows it — AWR can then appear more in your Google Top Stories &amp; Search.</p>'
    + '<a class="gopt gprimary" href="https://www.google.com/preferences/favorites?q=africaworldreport.com.ng" target="_blank" rel="noopener"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#star"/></svg> Add on Google Favorites</a>'
    + '<p class="small">If Google shows “No results”, Google has not listed us in Favorites yet — Google adds sites itself, there is no sign-up form. No wahala: follow us free these working ways meanwhile <svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#down"/></svg></p>'
    + '<button class="gopt" id="awrGoogleAlerts" type="button"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#bell"/></svg> Turn on Free alerts</button>'
    + '<button class="gopt" id="awrGoogleInstall" type="button"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#phone"/></svg> Install AWR TV News app</button>'
    + '<a class="gopt" href="https://www.google.com/search?q=site%3Aafricaworldreport.com.ng+Africa+World+Report" target="_blank" rel="noopener"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#search"/></svg> Find us on Google Search</a>'
    + '<a class="gopt" href="https://www.youtube.com/@AWRTVNews?sub_confirmation=1" target="_blank" rel="noopener">▶ AWR TV YouTube — subscribe + bell</a>'
    + '<a class="gopt" href="/feed.xml"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#news"/></svg> RSS daily headlines feed</a>';
  document.body.appendChild(googlePanel);
  function setGoogleOpen(open) {
    googlePanel.hidden = !open;
    googleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  googleBtn.addEventListener('click', function () { setGoogleOpen(googlePanel.hidden); });
  googlePanel.querySelector('#awrGoogleClose').addEventListener('click', function () { setGoogleOpen(false); });
  googlePanel.querySelector('#awrGoogleAlerts').addEventListener('click', function () {
    setGoogleOpen(false);
    btn.click();
  });
  googlePanel.querySelector('#awrGoogleInstall').addEventListener('click', function () {
    setGoogleOpen(false);
    var ib = document.getElementById('awrInstallBtn');
    if (ib) ib.click();
    else window.location.href = '/subscribe.html';
  });

  /* Big centre sequence backdrop (v22): shared dim layer behind the
     centre Step 1 Install / Step 2 Notifications panels. Clicking it
     dismisses whichever centre panel is open (snoozed, never a trap). */
  var centerBackdrop = document.createElement('div');
  centerBackdrop.id = 'awrCenterBackdrop';
  centerBackdrop.hidden = true;
  document.body.appendChild(centerBackdrop);
  function showCenterBackdrop(on) { centerBackdrop.hidden = !on; try { document.body.style.overflow = on ? 'hidden' : ''; } catch (e) {} }
  window.__awrShowCenterBackdrop = showCenterBackdrop;
  centerBackdrop.addEventListener('click', function () {
    var ip = document.getElementById('awrInstallPanel');
    if (ip && !ip.hidden && ip.classList.contains('awr-center')) {
      try { localStorage.setItem('awr-install-center-snooze-until', String(Date.now() + 24 * 60 * 60 * 1000)); } catch (e) {}
      ip.hidden = true; ip.classList.remove('awr-center'); showCenterBackdrop(false);
      var ib = document.getElementById('awrInstallBtn');
      if (ib) ib.setAttribute('aria-expanded', 'false');
      return;
    }
    if (!panel.hidden && panel.classList.contains('awr-center')) {
      lsSet('awr-notif-snooze-until', String(Date.now() + 24 * 60 * 60 * 1000));
      toggle(false);
    }
  });

  /* Install web app (Joshua 2026-12-18): one-tap place to install the
     AWR TV News web app on the phone. Uses beforeinstallprompt where the
     browser offers it (Chrome/Android); otherwise shows short manual
     steps (iPhone Safari Share -> Add to Home Screen; Android menu ->
     Install app/Add to Home screen). Hidden when already installed /
     running standalone. Spherical logo + name "AWR TV News" (manifest). */
  (function () {
    var standalone = false;
    try {
      standalone = window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
    } catch (e) {}
    var deferredPrompt = null;
    var installBtn = null, installPanel = null;
    var isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');

    function hideInstallUI() {
      showCenterBackdrop(false);
      if (installBtn) installBtn.remove();
      if (installPanel) installPanel.remove();
      installBtn = installPanel = null;
    }
    function afterInstall(source) {
      try {
        localStorage.setItem('awr-app-installed', '1');
        localStorage.setItem('awr-notif-after-install', 'pending');
      } catch (e) {}
      hideInstallUI();
      /* Step 2 pops immediately after install success (Joshua 2026-12-18).
         On iPhone the permission must be granted inside the installed app,
         so there we guide them to open the home-screen icon — the pending
         flag then pops Step 2 on first app open. */
      setTimeout(function () {
        if (isIOS && !standalone) showOpenAppGuide();
        else promptNotificationsAfterInstall(source);
      }, 650);
    }
    window.__awrAfterInstall = afterInstall;

    if (!standalone) {
      installBtn = document.createElement('button');
      installBtn.id = 'awrInstallBtn';
      installBtn.type = 'button';
      installBtn.setAttribute('aria-haspopup', 'dialog');
      installBtn.setAttribute('aria-expanded', 'false');
      installBtn.innerHTML = '<img src="/awr-logo-spherical.svg?v=20261218-spherical-logo-v10" alt=""><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#phone"/></svg> Install AWR TV News app';
      document.body.appendChild(installBtn);
      installPanel = document.createElement('div');
      installPanel.id = 'awrInstallPanel';
      installPanel.setAttribute('role', 'dialog');
      installPanel.setAttribute('aria-label', 'Install the AWR TV News web app');
      installPanel.hidden = true;
      installPanel.innerHTML = ''
        + '<button id="awrInstallClose" type="button" aria-label="Close">×</button>'
        + '<img class="applogo" src="/awr-logo-spherical.svg?v=20261218-spherical-logo-v10" alt="AWR TV News logo">'
        + '<div style="text-align:center"><span style="display:inline-block;background:#0a2350;color:#ffd84d;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px">Step 1 of 2 · Install</span></div>'
        + '<h2 style="text-align:center">AWR TV News</h2>'
        + '<p style="text-align:center">Install the free AWR TV News web app on your phone — daily bulletin, trending stories and football, one tap from your home screen. No app store, no payment. Next, we’ll turn on notifications.</p>'
        + '<button id="awrInstallNow" type="button"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#phone"/></svg> Install app now</button>'
        + '<button id="awrInstallContinue" type="button" hidden>I’ve installed it — continue</button>'
        + '<button id="awrInstallLater" type="button">Continue reading</button>'
        + '<p class="small" id="awrInstallHelp">' + (isIOS
            ? 'On iPhone: tap Share, then “Add to Home Screen”, then Add. Then tap “I’ve installed it — continue”.'
            : 'If the install box does not appear, tap your browser menu (⋮), then “Install app” or “Add to Home screen”, then tap “I’ve installed it — continue”.') + '</p>';
      document.body.appendChild(installPanel);
      var setInstallOpen = function (open, center) {
        if (!installPanel || !installBtn) return;
        installPanel.hidden = !open;
        installPanel.classList.toggle('awr-center', !!open && !!center);
        installPanel.setAttribute('aria-modal', open && center ? 'true' : 'false');
        showCenterBackdrop(!!open && !!center);
        installBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          var c = installPanel.querySelector('#awrInstallContinue');
          if (c && !deferredPrompt) c.hidden = false;
          var now = installPanel.querySelector('#awrInstallNow');
          if (now) now.focus();
        }
      };
      installBtn.addEventListener('click', function () { setInstallOpen(installPanel.hidden); });
      installPanel.querySelector('#awrInstallClose').addEventListener('click', function () {
        if (installPanel.classList.contains('awr-center')) {
          try { localStorage.setItem('awr-install-center-snooze-until', String(Date.now() + 24 * 60 * 60 * 1000)); } catch (e) {}
        }
        setInstallOpen(false);
      });
      installPanel.querySelector('#awrInstallLater').addEventListener('click', function () {
        try { localStorage.setItem('awr-install-center-snooze-until', String(Date.now() + 3 * 24 * 60 * 60 * 1000)); } catch (e) {}
        setInstallOpen(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && installPanel && !installPanel.hidden && installPanel.classList.contains('awr-center')) {
          try { localStorage.setItem('awr-install-center-snooze-until', String(Date.now() + 24 * 60 * 60 * 1000)); } catch (err) {}
          setInstallOpen(false);
        }
      });
      installPanel.querySelector('#awrInstallContinue').addEventListener('click', function () {
        afterInstall('manual');
      });
      installPanel.querySelector('#awrInstallNow').addEventListener('click', function () {
        if (!deferredPrompt) {
          var help = installPanel.querySelector('#awrInstallHelp');
          help.textContent = isIOS
            ? 'On iPhone: tap Share, then “Add to Home Screen”, then Add. The AWR TV News logo will appear on your home screen — then tap “I’ve installed it — continue” below.'
            : 'Tap your browser menu (⋮) at the top, then “Install app” or “Add to Home screen”, then Install/Add. The AWR TV News app will appear on your home screen and in your app list (swipe up and search “AWR TV News”). If an old shortcut with no app is there, remove it first, then install again. Then tap “I’ve installed it — continue” below.';
          help.style.fontWeight = '700';
          installPanel.querySelector('#awrInstallContinue').hidden = false;
          return;
        }
        var promptEvent = deferredPrompt;
        deferredPrompt = null;
        promptEvent.prompt();
        if (promptEvent.userChoice) {
          promptEvent.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') afterInstall('prompt-accepted');
            else {
              try { localStorage.setItem('awr-install-center-snooze-until', String(Date.now() + 3 * 24 * 60 * 60 * 1000)); } catch (e) {}
              setInstallOpen(false);
            }
          }).catch(function () {});
        }
      });
      /* v22 sequence start: big centre Install first for first-time /
         not-yet-installed visitors, shortly after opening the site.
         Already-installed (flag) but bell not on -> big centre bell
         prompt follows instead. Dismissal snoozes (above), so reading
         is never blocked permanently; small buttons remain always. */
      setTimeout(function () {
        try {
          if (window.location.pathname === '/subscribe.html') return;
          var installedFlag = false, snoozeUntil = 0;
          try {
            installedFlag = localStorage.getItem('awr-app-installed') === '1';
            snoozeUntil = parseInt(localStorage.getItem('awr-install-center-snooze-until') || '0', 10);
          } catch (e) {}
          if (installedFlag) {
            if ('Notification' in window && Notification.permission === 'default' &&
                lsGet('awr-notif-after-install') !== 'done' && !notifSnoozed()) {
              setStepBadge('Step 2 of 2 · Notifications');
              openNotifyPanel(true, true);
            }
            return;
          }
          if (Date.now() < snoozeUntil) return;
          if (!panel.hidden) return;
          setInstallOpen(true, true);
        } catch (e) {}
      }, 1200);
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      /* Prompt firing proves NOT installed: clear any stale flag left by
         an old shortcut/uninstall so Install UI shows again. */
      try { localStorage.removeItem('awr-app-installed'); } catch (err) {}
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      afterInstall('appinstalled');
    });
    /* First open of the installed app: pop Step 2 if it is still pending
       (or was never offered), unless already granted/done/snoozed. */
    if (standalone) {
      setTimeout(function () { maybePromptOnAppOpen(); }, 900);
    }
  })();

  /* Joshua positioning (2026-12-18): Free alerts rests low at bottom-left;
     when scrolling brings up the sticky "Subscribe to AWR TV — free" bar,
     Free alerts moves upper, sitting just above that bar without covering
     it, and drops back down when the bar hides. Customer Care (right) is
     untouched. */
  (function () {
    var bar = document.querySelector('.sticky-sub');
    if (!bar) return;
    function syncBar() {
      var on = bar.classList.contains('show') &&
        window.getComputedStyle(bar).display !== 'none';
      document.body.classList.toggle('awr-subbar-on', on);
    }
    if ('MutationObserver' in window) {
      new MutationObserver(syncBar).observe(bar, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    window.addEventListener('scroll', syncBar, { passive: true });
    window.addEventListener('resize', syncBar);
    syncBar();
  })();


  /* Professional install -> notifications flow (Joshua 2026-12-18):
     Step 1 Install app -> Step 2 pop "Turn on notifications" -> Allow ->
     panel clears to Successful. Not now snoozes 7 days; denied shows
     phone-settings guidance (browser will not re-ask). Sound/beep,
     vibration and heads-up pop-out are controlled by the phone's
     notification category — we ask for Alerting in the guidance, never
     promise what the phone controls. */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function notifSnoozed() {
    var until = parseInt(lsGet('awr-notif-snooze-until') || '0', 10);
    return until && Date.now() < until;
  }

  /* RED UNREAD COUNT v19 (Joshua 2026-12-18): red number inside the app
     on the Free alerts button + unread list in the panel, and the same
     count on the installed AWR TV News home-screen icon via the Badging
     API where the phone supports it. Android Chrome does not support a
     numeric web-app badge — Android shows its own dot on the installed
     icon while a notification is unread (some launchers add a count);
     the in-app red number always shows. An update is unread until its
     exact article/section is opened, its notification is tapped, or
     Mark all read is tapped. */
  var unreadItems = [];
  var readKeys = [];
  try { unreadItems = JSON.parse(lsGet('awr-unread-items-v1') || '[]'); } catch (e) { unreadItems = []; }
  try { readKeys = JSON.parse(lsGet('awr-read-alert-keys-v1') || '[]'); } catch (e) { readKeys = []; }
  if (!Array.isArray(unreadItems)) unreadItems = [];
  if (!Array.isArray(readKeys)) readKeys = [];
  function escHtml(t) {
    return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function saveUnread() {
    lsSet('awr-unread-items-v1', JSON.stringify(unreadItems.slice(0, 99)));
    lsSet('awr-read-alert-keys-v1', JSON.stringify(readKeys.slice(-300)));
  }
  function applyPageBadge() {
    try {
      if ('setAppBadge' in navigator) {
        if (unreadItems.length) navigator.setAppBadge(unreadItems.length).catch(function () {});
        else if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(function () {});
      }
    } catch (e) {}
  }
  function syncUnreadToSW() {
    try {
      if (!('serviceWorker' in navigator)) return;
      navigator.serviceWorker.ready.then(function (reg) {
        var worker = reg.active || navigator.serviceWorker.controller;
        if (worker) worker.postMessage({ type: 'awr-sync-unread', items: unreadItems, readKeys: readKeys });
      }).catch(function () {});
    } catch (e) {}
  }
  function renderUnread() {
    unreadItems = unreadItems.filter(function (i) { return i && i.key && readKeys.indexOf(i.key) === -1; })
      .sort(function (a, b) { return (b.when || 0) - (a.when || 0); }).slice(0, 99);
    var label = btn.dataset.label || 'Free alerts';
    btn.innerHTML = (label === 'Alerts ON' ? '<svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#check-badge"/></svg>' : '<svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#bell"/></svg>') + ' ' + escHtml(label) + (unreadItems.length
      ? '<span class="awrUnreadBadge" aria-hidden="true">' + (unreadItems.length > 99 ? '99+' : unreadItems.length) + '</span>' : '');
    btn.setAttribute('aria-label', label + (unreadItems.length
      ? ' — ' + unreadItems.length + ' unread update' + (unreadItems.length === 1 ? '' : 's') : ''));
    var box = document.getElementById('awrUnreadBox');
    if (!unreadItems.length) { if (box) box.remove(); }
    else {
      if (!box) {
        box = document.createElement('div');
        box.id = 'awrUnreadBox';
        panel.insertBefore(box, panel.firstChild ? panel.firstChild.nextSibling : null);
      }
      box.innerHTML = '<h3><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#dot"/></svg> ' + unreadItems.length + ' unread update' + (unreadItems.length === 1 ? '' : 's') + '</h3><ul>'
        + unreadItems.slice(0, 10).map(function (i) {
            return '<li><a href="' + escHtml(i.url || '/') + '" data-awr-unread-key="' + escHtml(i.key) + '">'
              + escHtml(i.title || 'AWR TV News update') + '</a></li>';
          }).join('')
        + '</ul><button id="awrMarkAllRead" type="button">Mark all read</button>';
      var all = box.querySelector('#awrMarkAllRead');
      if (all) all.addEventListener('click', function () { markAllUnreadRead(); });
    }
    saveUnread();
    applyPageBadge();
    /* In-app/task-switcher count: "(3) Africa World Report…" — Android
       Chrome ignores numeric setAppBadge on the home-screen icon, so the
       red number must always be visible inside the app itself. */
    try {
      var baseTitle = document.title.replace(/^\(\d+\+?\)\s*/, '');
      document.title = unreadItems.length
        ? '(' + (unreadItems.length > 99 ? '99+' : unreadItems.length) + ') ' + baseTitle
        : baseTitle;
    } catch (e) {}
  }
  function markUnreadRead(match) {
    var before = unreadItems.length;
    unreadItems = unreadItems.filter(function (i) {
      var hit = (match.key && i.key === match.key) || (match.url && i.url === match.url);
      if (hit && readKeys.indexOf(i.key) === -1) readKeys.push(i.key);
      return !hit;
    });
    if (unreadItems.length !== before) {
      renderUnread();
      try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'awr-mark-read', key: match.key || '', url: match.url || '' });
        }
      } catch (e) {}
    }
  }
  function markAllUnreadRead() {
    unreadItems.forEach(function (i) { if (readKeys.indexOf(i.key) === -1) readKeys.push(i.key); });
    unreadItems = [];
    renderUnread();
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'awr-mark-read', all: true });
      }
    } catch (e) {}
  }
  function urlPathHash(u) {
    try { var x = new URL(u, window.location.origin); return x.pathname + x.hash; } catch (e) { return ''; }
  }
  function markCurrentPageRead() {
    var here = window.location.pathname + window.location.hash;
    unreadItems.slice().forEach(function (i) {
      if (urlPathHash(i.url) === here) markUnreadRead({ key: i.key });
    });
  }
  function mergeUnread(items) {
    var have = {};
    unreadItems.forEach(function (i) { have[i.key] = 1; });
    (items || []).forEach(function (i) {
      if (i && i.key && !have[i.key] && readKeys.indexOf(i.key) === -1) {
        unreadItems.push(i); have[i.key] = 1;
      }
    });
    renderUnread();
  }
  function checkUnreadFeed() {
    return fetch('/feed.xml?unread=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (xml) {
        var doc = new DOMParser().parseFromString(xml, 'text/xml');
        var nodes = doc.querySelectorAll('item');
        var items = [];
        nodes.forEach(function (n) {
          function txt(tag) { var el = n.querySelector(tag); return el ? el.textContent.trim() : ''; }
          var title = txt('title'), link = txt('link');
          if (!title || !link) return;
          items.push({ key: 'awr-' + (txt('guid') || link) + '|' + title, title: title,
            url: link, when: Date.parse(txt('pubDate')) || Date.now() });
        });
        if (!items.length) return;
        items.sort(function (a, b) { return b.when - a.when; });
        var known = null;
        try { known = JSON.parse(lsGet('awr-known-alert-keys-v1') || 'null'); } catch (e) {}
        if (!Array.isArray(known)) {
          /* First v19 run: latest 5 updates count as unread, older ones
             are baseline only — no flood of old stories. */
          mergeUnread(items.slice(0, 5));
          known = items.map(function (i) { return i.key; });
        } else {
          mergeUnread(items.filter(function (i) { return known.indexOf(i.key) === -1; }));
          items.forEach(function (i) { if (known.indexOf(i.key) === -1) known.push(i.key); });
        }
        lsSet('awr-known-alert-keys-v1', JSON.stringify(known.slice(-300)));
        markCurrentPageRead();
        syncUnreadToSW();
      }).catch(function () {});
  }
  btn.dataset.label = ('Notification' in window && Notification.permission === 'granted') ? 'Alerts ON' : 'Free alerts';
  renderUnread();
  markCurrentPageRead();
  checkUnreadFeed();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkUnreadFeed(); });
  setInterval(checkUnreadFeed, 15 * 60 * 1000);
  window.addEventListener('hashchange', markCurrentPageRead);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var key = a.getAttribute('data-awr-unread-key');
    if (key) { markUnreadRead({ key: key }); return; }
    var dest = urlPathHash(a.href);
    unreadItems.slice().forEach(function (i) {
      if (urlPathHash(i.url) === dest) markUnreadRead({ key: i.key });
    });
  }, true);
  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.type === 'awr-unread') mergeUnread(e.data.items || []);
        if (e.data && e.data.type === 'awr-deep-link' && e.data.url) {
          var dest = e.data.url;
          var here = window.location.origin + window.location.pathname + window.location.hash;
          var there = dest;
          try { var du = new URL(dest); there = du.origin + du.pathname + du.hash; } catch (err) {}
          if (here !== there) window.location.href = dest;
          else scheduleDeepLinkScroll();
        }
      });
      navigator.serviceWorker.ready.then(function (reg) {
        var worker = reg.active || navigator.serviceWorker.controller;
        if (!worker || !window.MessageChannel) return;
        var channel = new MessageChannel();
        channel.port1.onmessage = function (e) {
          if (e.data && e.data.type === 'awr-unread') mergeUnread(e.data.items || []);
        };
        worker.postMessage({ type: 'awr-get-unread' }, [channel.port2]);
      }).catch(function () {});
    }
  } catch (e) {}
  function setStepBadge(text) {
    var b = document.getElementById('awrNotifyStep');
    if (b) b.textContent = text;
  }
  function openNotifyPanel(focusBtn, center) {
    toggle(true, center);
    if (focusBtn) setTimeout(function () {
      var b = document.getElementById('awrNotifyOn');
      if (b && !b.disabled) b.focus();
    }, 60);
  }
  function promptNotificationsAfterInstall(source) {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      lsSet('awr-notif-after-install', 'done');
      setStepBadge('Step 2 of 2 · Notifications');
      openNotifyPanel(false, true);
      completeAlertsOn(true);
      return;
    }
    if (Notification.permission === 'denied') { showDeniedGuidance(); return; }
    setStepBadge('Step 2 of 2 · Notifications');
    openNotifyPanel(true, true);
  }
  function maybePromptOnAppOpen() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      if (lsGet('awr-notif-after-install') === 'pending') {
        lsSet('awr-notif-after-install', 'done');
        setStepBadge('Step 2 of 2 · Notifications');
        openNotifyPanel(false, true);
        completeAlertsOn(true);
      }
      return;
    }
    if (lsGet('awr-notif-after-install') === 'done' || notifSnoozed()) return;
    if (Notification.permission === 'denied') {
      if (lsGet('awr-notif-after-install') === 'pending') showDeniedGuidance();
      return;
    }
    lsSet('awr-app-installed', '1');
    setStepBadge('Step 2 of 2 · Notifications');
    openNotifyPanel(true, true);
  }
  function showOpenAppGuide() {
    setStepBadge('Step 2 of 2 · Notifications');
    var st = document.getElementById('awrNotifyStatus');
    var b = document.getElementById('awrNotifyOn');
    if (b) { b.textContent = 'Open the AWR TV News app icon'; b.disabled = true; }
    if (st) st.textContent = 'Installed. Now open AWR TV News from your home screen — “Turn on notifications” will pop up there. Tap it and choose Allow.';
    openNotifyPanel(false, true);
  }
  function showDeniedGuidance() {
    setStepBadge('Step 2 of 2 · Notifications');
    var st = document.getElementById('awrNotifyStatus');
    var b = document.getElementById('awrNotifyOn');
    if (b) { b.textContent = 'I’ve allowed it — check again'; b.disabled = false; }
    if (st) st.textContent = 'Notifications are blocked for this site/app. On your phone: long-press the AWR notification or app icon → Notifications → turn ON, set to Alerting, with sound, vibration and pop-up/heads-up on. Then tap “check again”.';
    openNotifyPanel(true, true);
  }

  var status = panel.querySelector('#awrNotifyStatus');
  var onBtn = panel.querySelector('#awrNotifyOn');


  function todayKey() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function todayLabel() {
    try {
      return new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return ''; }
  }
  // Read today's Safest Legs codes from the homepage so the welcome alert
  // always carries the already-listed codes without hard-coding them here.
  function fetchSafestCodes() {
    return fetch('/?alerts=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (htmlText) {
        var doc = new DOMParser().parseFromString(htmlText, 'text/html');
        var sec = doc.getElementById('safest-legs');
        if (!sec) return null;
        var text = sec.textContent.replace(/\s+/g, ' ');
        var m = text.match(/Safest 3\s*—\s*Bet9ja\s*([A-Za-z0-9]+)[\s\S]*?SportyBet\s*([A-Za-z0-9]+)[\s\S]*?BetKing\s*([A-Za-z0-9]+)/);
        if (!m) return null;
        var tag = sec.querySelector('.tag');
        var dateText = tag ? tag.textContent.replace(/\s+/g, ' ').trim() : '';
        return {
          bet9ja: m[1], sportybet: m[2], betking: m[3],
          dateText: dateText,
          isToday: !dateText || dateText.indexOf(todayLabel()) !== -1
        };
      })
      .catch(function () { return null; });
  }
  function codesLine(c) {
    return 'Bet9ja ' + c.bet9ja + ' · SportyBet ' + c.sportybet + ' · BetKing ' + c.betking;
  }
  function welcomeNotification(reg, codes) {
    var title = codes && codes.isToday ? "Today's Safest Legs codes" : 'Africa World Report alerts are ON';
    var body = codes && codes.isToday
      ? 'Safest 3 codes: ' + codesLine(codes) + '. Tap for the matches. Analysis only — no guaranteed win, 18+ only.'
      : 'You will get AWR bulletin, trending and football Safest Legs alerts on this phone. Tap for today\u2019s Safest Legs.';
    try { localStorage.setItem('awr-welcome-codes-date', todayKey()); } catch (e) {}
    return reg.showNotification(title, {
      body: body,
      icon: 'data:image/png;base64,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',
      badge: 'data:image/png;base64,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',
      tag: 'awr-welcome-safest-' + todayKey(),
      renotify: true,
      data: { url: SAFEST_URL }
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return Promise.reject(new Error('no-sw'));
    /* AUTO-UPDATE (Joshua 2026-12-24: nobody should uninstall/reinstall for
       the Christmas icon or any update): updateViaCache 'none' so the SW
       script is always revalidated, explicit reg.update() on load, on
       refocus, on reconnect and every 30 min while open; a waiting worker
       is told to skipWaiting; when the new worker takes control the page
       reloads once (immediately if hidden/standalone, else on next
       refocus) so the fresh manifest/icon links are encountered without
       any reinstall. Chrome still controls the home-screen WebAPK icon
       itself: it re-checks the manifest about once a day on app launch /
       site visit and re-mints in the background (app closed, charging,
       Wi-Fi); a big icon change may ask the user to confirm in-app. */
    return navigator.serviceWorker.register('/awr-sw.js', { scope: '/', updateViaCache: 'none' }).then(function (reg) {
      function checkUpdate() { try { reg.update(); } catch (e) {} }
      checkUpdate();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) checkUpdate(); });
      window.addEventListener('online', checkUpdate);
      setInterval(checkUpdate, 30 * 60 * 1000);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            try { w.postMessage({ type: 'awr-skip-waiting' }); } catch (e) {}
          }
        });
      });
      if (reg.waiting && navigator.serviceWorker.controller) {
        try { reg.waiting.postMessage({ type: 'awr-skip-waiting' }); } catch (e) {}
      }
      return reg;
    });
  }
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    var awrReloadedForUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (awrReloadedForUpdate) return;
      var standalone = false;
      try { standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch (e) {}
      if (document.hidden || standalone) {
        awrReloadedForUpdate = true;
        window.location.reload();
      } else {
        document.addEventListener('visibilitychange', function onVis() {
          if (!document.hidden && !awrReloadedForUpdate) {
            awrReloadedForUpdate = true;
            document.removeEventListener('visibilitychange', onVis);
            window.location.reload();
          }
        });
      }
    });
  }
  /* v20 install fix (Joshua installed but could not find the app): register
     the service worker on page load, not only after alerts opt-in, so
     Chrome's installability check sees an active SW + fetch handler and
     offers a real WebAPK install named "AWR TV News" in the app drawer. */
  if ('serviceWorker' in navigator) {
    if (document.readyState === 'complete') registerSW().catch(function () {});
    else window.addEventListener('load', function () { registerSW().catch(function () {}); });
  }

  // Existing opt-ins only: check for a new item, and once a day show
  // today's already-listed Safest Legs codes when they open the site.
  // (Native alerts cannot be pushed remotely to other people's phones.)
  if ('Notification' in window && Notification.permission === 'granted') {
    registerSW().then(function (reg) {
      if ('periodicSync' in reg) {
        reg.periodicSync.register('awr-feed-check', { minInterval: 60 * 60 * 1000 }).catch(function () {});
      }
      function checkNow() {
        var worker = reg.active || navigator.serviceWorker.controller;
        if (worker) worker.postMessage({ type: 'awr-check-feed' });
      }
      checkNow();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) checkNow(); });
      setInterval(checkNow, 15 * 60 * 1000);
      var seen = null;
      try { seen = localStorage.getItem('awr-welcome-codes-date'); } catch (e) {}
      if (seen !== todayKey()) {
        return fetchSafestCodes().then(function (codes) {
          if (codes && codes.isToday) return welcomeNotification(reg, codes);
          return null;
        });
      }
      return null;
    }).catch(function () {});
  }

  var successTimer = null;
  function showSuccess() {
    panel.innerHTML = '<div class="success" role="status" aria-live="polite"><div class="tick"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#check-badge"/></svg></div><h2>Successful</h2><p>Phone alerts are ON for this phone.</p><div class="codes" id="awrWelcomeCodes"><svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#target"/></svg> Loading today\u2019s Safest Legs codes\u2026</div><p class="small">Analysis only — no guaranteed win, 18+ only. <a href="https://africaworldreport.com.ng/#safest-legs">See today\u2019s matches</a></p></div>';
    btn.dataset.label = 'Alerts ON';
    renderUnread();
    lsSet('awr-notif-after-install', 'done');
    clearTimeout(successTimer);
    successTimer = setTimeout(function () { toggle(false); }, 9000);
  }
  function fillSuccessCodes(codes) {
    var el = document.getElementById('awrWelcomeCodes');
    if (!el) return;
    if (codes && codes.isToday) {
      el.innerHTML = '<svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#target"/></svg> <b>Today\u2019s Safest Legs codes</b><br>' + codesLine(codes);
    } else {
      el.innerHTML = '<svg width="1em" height="1em" style="vertical-align:-.12em" aria-hidden="true"><use href="/icons.svg#target"/></svg> <b>Today\u2019s Safest Legs</b><br>Tap the link below for the matches and codes.';
    }
  }

  function completeAlertsOn(alreadyGranted) {
    showSuccess();
    window.__awrOneSignalOptIn();
    return registerSW().then(function (reg) {
      var jobs = [];
      if ('periodicSync' in reg) {
        jobs.push(reg.periodicSync.register('awr-feed-check', { minInterval: 60 * 60 * 1000 }).catch(function () {}));
      }
      return Promise.all(jobs).then(function () { return navigator.serviceWorker.ready; }).then(function (ready) {
        if (ready.active) ready.active.postMessage({ type: 'awr-check-feed' });
        return fetchSafestCodes().then(function (codes) {
          fillSuccessCodes(codes);
          if (!alreadyGranted) return welcomeNotification(ready, codes);
          var seen = lsGet('awr-welcome-codes-date');
          if (seen !== todayKey() && codes && codes.isToday) return welcomeNotification(ready, codes);
          return null;
        });
      });
    }).catch(function () {});
  }
  onBtn.addEventListener('click', function () {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      status.textContent = 'This browser cannot show phone alerts. Please use Chrome on Android, or subscribe to AWR TV on YouTube and turn on the bell.';
      return;
    }
    if (Notification.permission === 'granted') { completeAlertsOn(true); return; }
    if (Notification.permission === 'denied') {
      status.textContent = 'Still blocked. Allow notifications for AWR TV News in your phone/browser settings (Alerting, sound, vibration, pop-up on), then tap “check again”.';
      return;
    }
    onBtn.disabled = true;
    status.textContent = 'Asking your phone for permission…';
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') {
        onBtn.disabled = false;
        if (perm === 'denied') { showDeniedGuidance(); return null; }
        status.textContent = 'Alerts are off because permission was not allowed. Tap “Turn on notifications” again and choose Allow.';
        return null;
      }
      return completeAlertsOn(false);
    }).catch(function () {
      if ('Notification' in window && Notification.permission === 'granted') return;
      status.textContent = 'Could not turn alerts on in this browser. Please try Chrome on Android, or use the AWR TV YouTube bell below.';
      onBtn.disabled = false;
    });
  });
  var laterBtn = panel.querySelector('#awrNotifyLater');
  if (laterBtn) laterBtn.addEventListener('click', function () {
    lsSet('awr-notif-snooze-until', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    toggle(false);
  });

  function toggle(open, center) {
    if (open) { renderUnread(); checkUnreadFeed(); }
    panel.hidden = !open;
    panel.classList.toggle('awr-center', !!open && !!center);
    panel.setAttribute('aria-modal', open && center ? 'true' : 'false');
    showCenterBackdrop(!!open && !!center);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () {
    if (panel.hidden && 'Notification' in window && Notification.permission === 'granted' &&
        !document.getElementById('awrWelcomeCodes')) { toggle(true); completeAlertsOn(true); return; }
    toggle(panel.hidden);
  });
  panel.querySelector('#awrNotifyClose').addEventListener('click', function () { lsSet('awr-notif-snooze-until', String(Date.now() + 24 * 60 * 60 * 1000)); toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();

/* v27 adaptive-video-frame (Joshua 2027-01-02): frame adapts automatically —
   portrait (Shorts/trending) video gets an exactly fitted 9:16 portrait frame
   that fits the phone screen; landscape bulletin/article video keeps 16:9.
   No stretch, no crop distortion (object-fit:contain where an image is shown).
   Autopilot: new pages use notifications.js?v=20270102-adaptive-video-frame-v27-free-alerts. */
(function(){
  var css=[
    '#trending .short{aspect-ratio:9/16;min-height:0!important;height:auto}',
    '#trending .short img.ph{object-fit:contain!important;object-position:center;background:#061631}',
    'iframe.awr-portrait-video,video.awr-portrait-video{display:block;width:min(100%,420px,calc((100dvh - 120px)*0.5625));max-width:100%;aspect-ratio:9/16;height:auto;margin-inline:auto;border:0}',
    'iframe.awr-landscape-video,video.awr-landscape-video{display:block;width:100%;max-width:100%;aspect-ratio:16/9;height:auto;margin-inline:auto;border:0}',
    'img.hero.awr-portrait-hero{display:block;width:min(100%,420px,calc((100dvh - 120px)*0.5625));height:auto;object-fit:contain;margin-inline:auto}',
    'img.hero.awr-landscape-hero{display:block;width:100%;height:auto;object-fit:contain}'
  ].join('');
  var st=document.createElement('style');st.id='awr-adaptive-video-frame';st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
  function shortsIds(){
    var ids={};
    document.querySelectorAll('a[href*="youtube.com/shorts/"],a[href*="youtube-nocookie.com/shorts/"]').forEach(function(a){
      var m=(a.href||'').match(/\/shorts\/([\w-]+)/);if(m)ids[m[1]]=1;
    });return ids;
  }
  function fit(){
    var ids=shortsIds();
    document.querySelectorAll('iframe,video').forEach(function(el){
      if(el.id==='topBulletin')return; /* homepage bulletin: landscape player, untouched */
      if(window.getComputedStyle(el).position==='absolute')return;
      var portrait=false,src=el.src||el.getAttribute('src')||'';
      if(el.tagName==='VIDEO'&&el.videoWidth&&el.videoHeight)portrait=el.videoHeight>el.videoWidth;
      else if(/\/shorts\//.test(src)||el.dataset.orientation==='portrait')portrait=true;
      else{var m=src.match(/\/embed\/([\w-]+)/);if(m&&ids[m[1]])portrait=true;}
      el.classList.toggle('awr-portrait-video',portrait);
      el.classList.toggle('awr-landscape-video',!portrait);
      var p=el.parentElement;
      for(var i=0;p&&i<3;i++,p=p.parentElement){
        if(p.style&&/9\s*\/\s*16/.test(p.style.aspectRatio||'')){
          p.style.width='min(100%,420px,calc((100dvh - 120px)*0.5625))';
          p.style.marginInline='auto';break;
        }
      }
    });
    document.querySelectorAll('img.hero').forEach(function(img){
      var w=img.naturalWidth||+img.getAttribute('width')||0,h=img.naturalHeight||+img.getAttribute('height')||0;
      if(!w||!h)return;
      img.classList.toggle('awr-portrait-hero',h>w);
      img.classList.toggle('awr-landscape-hero',h<=w);
    });
  }
  fit();
  document.querySelectorAll('video').forEach(function(v){v.addEventListener('loadedmetadata',fit);});
  document.querySelectorAll('img.hero').forEach(function(img){if(!img.complete)img.addEventListener('load',fit);});
  if(window.MutationObserver)new MutationObserver(fit).observe(document.body,{childList:true,subtree:true});
})();
