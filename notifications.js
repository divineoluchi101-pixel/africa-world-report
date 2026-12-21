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
    + '#awrNotifyBtn{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;z-index:9998;background:linear-gradient(135deg,#d92323,#8f0f1d);color:#fff;border:2px solid #f5c542;border-radius:999px;padding:11px 16px;font:700 14px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrNotifyBtn:hover{filter:brightness(1.12)}'
    + '#awrNotifyPanel{position:fixed;left:14px;bottom:calc(68px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 90px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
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
    + 'body.awr-subbar-on #awrNotifyBtn{bottom:calc(72px + env(safe-area-inset-bottom,0px))}'
    + 'body.awr-subbar-on #awrNotifyPanel{bottom:calc(126px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 148px)}'
    + '#awrInstallBtn{position:fixed!important;left:12px!important;bottom:calc(70px + env(safe-area-inset-bottom,0px))!important;transition:bottom .35s ease;z-index:2147483000!important;display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;max-width:calc(100vw - 110px);white-space:nowrap;align-items:center;gap:8px;background:linear-gradient(135deg,#0a2350,#07122e);color:#fff;border:2px solid #f5c542;border-radius:999px;padding:9px 16px 9px 9px;font:800 15px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrInstallBtn img{width:30px;height:30px;border-radius:50%;display:block}'
    + '#awrInstallBtn:hover{filter:brightness(1.15)}'
    + '#awrInstallPanel{position:fixed;left:14px;bottom:calc(116px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 138px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrInstallPanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrInstallPanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrInstallPanel .applogo{width:72px;height:72px;border-radius:50%;display:block;margin:0 auto 10px}'
    + '#awrInstallNow{width:100%;background:#0a2350;color:#fff;border:2px solid #f5c542;border-radius:12px;padding:14px 16px;font-weight:800;font-size:15px;cursor:pointer}'
    + '#awrInstallClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrInstallPanel .small{font-size:12px;color:#52627d}'
    + 'body.awr-subbar-on #awrInstallBtn{bottom:calc(128px + env(safe-area-inset-bottom,0px))!important}'
    + 'body.awr-subbar-on #awrInstallPanel{bottom:calc(174px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 196px)}'
    + '#awrGoogleBtn{position:fixed!important;left:12px!important;bottom:calc(126px + env(safe-area-inset-bottom,0px))!important;transition:bottom .35s ease;z-index:9997!important;display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;align-items:center;gap:8px;background:#fff;color:#1f1f1f;border:2px solid #dadce0;border-radius:999px;padding:9px 16px 9px 12px;font:700 14px Arial,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.28)}'
    + '#awrGoogleBtn:hover{filter:brightness(.97);border-color:#4285f4}'
    + '#awrGoogleBtn svg{width:20px;height:20px;display:block;flex:none}'
    + 'body.awr-subbar-on #awrGoogleBtn{bottom:calc(184px + env(safe-area-inset-bottom,0px))!important}'
    + '@media(max-width:820px){#awrNotifyBtn{padding:10px 14px;font-size:13px}#awrInstallBtn{font-size:13px;padding:6px 12px 6px 7px}#awrInstallBtn img{width:27px;height:27px}#awrGoogleBtn{bottom:calc(116px + env(safe-area-inset-bottom,0px))!important;font-size:13px;padding:8px 13px 8px 10px}body.awr-subbar-on #awrGoogleBtn{bottom:calc(174px + env(safe-area-inset-bottom,0px))!important}}'
    + '#awrNotifyPanel .stepbadge{display:inline-block;background:#0a2350;color:#ffd84d;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px}'
    + '#awrNotifyPanel .applogo{width:64px;height:64px;border-radius:50%;display:block;margin:0 auto 8px}'
    + '#awrNotifyPanel .benefits{margin:0 0 12px;padding:0;list-style:none;font-size:14px;line-height:1.45}'
    + '#awrNotifyPanel .benefits li{margin:6px 0;padding-left:26px;position:relative}'
    + '#awrNotifyPanel .benefits li:before{content:"✓";position:absolute;left:2px;color:#14803c;font-weight:900}'
    + '#awrNotifyLater{width:100%;background:transparent;color:#52627d;border:0;padding:10px;font-weight:700;font-size:14px;cursor:pointer}'
    + '#awrInstallContinue{width:100%;background:#fff;color:#0a2350;border:2px solid #0a2350;border-radius:12px;padding:12px 16px;font-weight:800;font-size:15px;cursor:pointer;margin-top:10px}'
    + '#awrGoogleBtn{cursor:pointer}'
    + '#awrGooglePanel{position:fixed;left:14px;bottom:calc(172px + env(safe-area-inset-bottom,0px));transition:bottom .35s ease;max-height:calc(100dvh - 194px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrGooglePanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrGooglePanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrGooglePanel .applogo{width:64px;height:64px;border-radius:50%;display:block;margin:0 auto 8px}'
    + '#awrGoogleClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrGooglePanel .gopt{display:block;width:100%;box-sizing:border-box;text-align:center;background:#fff;color:#0a2350;border:2px solid #0a2350;border-radius:12px;padding:12px 14px;font-weight:800;font-size:14px;cursor:pointer;text-decoration:none;margin:8px 0}'
    + '#awrGooglePanel .gprimary{background:#4285f4;border-color:#4285f4;color:#fff;font-size:15px}'
    + '#awrGooglePanel .small{font-size:12px;color:#52627d}'
    + 'body.awr-subbar-on #awrGooglePanel{bottom:calc(230px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 252px)}'
    + '#awrNotifyBtn .awrUnreadBadge{position:absolute;top:-11px;right:-9px;display:inline-flex;align-items:center;justify-content:center;min-width:27px;height:27px;padding:0 7px;border-radius:999px;background:#ff1a1a;color:#fff;border:2px solid #fff;font:900 14px Arial,sans-serif;line-height:1;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:2}'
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
    + '@media(min-width:821px){#awrNotifyBtn{left:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));padding:17px 26px;font-size:20px;border-width:3px}#awrNotifyBtn .awrUnreadBadge{min-width:30px;height:30px;padding:0 8px;margin-left:10px;font-size:17px}#awrInstallBtn{left:18px!important;bottom:calc(94px + env(safe-area-inset-bottom,0px))!important;gap:12px;padding:13px 26px 13px 13px;font-size:20px;border-width:3px}#awrInstallBtn img{width:46px;height:46px}#awrGoogleBtn{left:18px!important;bottom:calc(184px + env(safe-area-inset-bottom,0px))!important;gap:12px;padding:15px 26px 15px 18px;font-size:20px;border-width:3px}#awrGoogleBtn svg{width:32px;height:32px}body.awr-subbar-on #awrNotifyBtn{bottom:calc(82px + env(safe-area-inset-bottom,0px))}body.awr-subbar-on #awrInstallBtn{bottom:calc(158px + env(safe-area-inset-bottom,0px))!important}body.awr-subbar-on #awrGoogleBtn{bottom:calc(248px + env(safe-area-inset-bottom,0px))!important}#awrNotifyPanel{left:18px;bottom:calc(94px + env(safe-area-inset-bottom,0px));width:min(410px,calc(100vw - 36px))}body.awr-subbar-on #awrNotifyPanel{bottom:calc(158px + env(safe-area-inset-bottom,0px))}#awrInstallPanel{left:18px;bottom:calc(184px + env(safe-area-inset-bottom,0px));width:min(410px,calc(100vw - 36px))}body.awr-subbar-on #awrInstallPanel{bottom:calc(248px + env(safe-area-inset-bottom,0px))}#awrGooglePanel{left:18px;bottom:calc(262px + env(safe-area-inset-bottom,0px));width:min(410px,calc(100vw - 36px))}body.awr-subbar-on #awrGooglePanel{bottom:calc(326px + env(safe-area-inset-bottom,0px))}}'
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
    return navigator.serviceWorker.register('/awr-sw.js', { scope: '/' });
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
