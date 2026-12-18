/* AWR free phone alerts (2026-12-18, v5)
   Native browser notifications only — NO follow.it, NO email form, NO
   redirect, NO install page, NO security-check page. Tapping "Turn on
   phone alerts" asks the phone/browser for notification permission and
   registers /awr-sw.js, which checks /feed.xml (daily bulletin, trending,
   football/Safest Legs) and notifies on new items. Background delivery
   depends on the phone/browser (Periodic Background Sync on installed
   Chrome/Android; otherwise checks when the site is opened). True instant
   push to every phone needs a free push-provider account (OneSignal App
   ID from Joshua) — do not claim that until it is added. */
(function () {
  if (document.getElementById('awrNotifyBtn')) return;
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
    + '#awrNotifyPanel a{color:#b3001b;font-weight:700}'
    + 'body.awr-subbar-on #awrNotifyBtn{bottom:calc(72px + env(safe-area-inset-bottom,0px))}'
    + 'body.awr-subbar-on #awrNotifyPanel{bottom:calc(126px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 148px)}'
    + '@media(max-width:820px){#awrNotifyBtn{padding:10px 14px;font-size:13px}}'
    + '@media(prefers-reduced-motion:reduce){#awrNotifyBtn,#awrNotifyPanel{transition:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'awrNotifyBtn';
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '🔔 Free alerts';
  document.body.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'awrNotifyPanel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Turn on free Africa World Report phone alerts');
  panel.hidden = true;
  panel.innerHTML = ''
    + '<button id="awrNotifyClose" type="button" aria-label="Close">×</button>'
    + '<h2>Get AWR alerts free 🔔</h2>'
    + '<p>Daily bulletin, trending stories and football — including our Safest Legs (about 2.5 odds) — as notifications on your phone. Free forever. No spam.</p>'
    + '<p class="noinstall">✅ Stay on this site: no email form, no install, no security-check page. Just tap the button and allow notifications.</p>'
    + '<button id="awrNotifyOn" type="button">🔔 Turn on phone alerts</button>'
    + '<p id="awrNotifyStatus" role="status" aria-live="polite"></p>'
    + '<p class="small">Your phone will ask “Allow notifications?” — tap Allow. You can turn alerts off anytime in your browser/site settings. Football codes are analysis only — no guaranteed win, 18+ only, never stake money you cannot afford to lose.</p>'
    + '<p class="small">More ways: <a href="/subscribe.html">how alerts work</a> · <a href="https://www.youtube.com/@AWRTVNews?sub_confirmation=1" target="_blank" rel="noopener">AWR TV YouTube bell</a> · <a href="/feed.xml">RSS feed</a></p>';
  document.body.appendChild(panel);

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

  var status = panel.querySelector('#awrNotifyStatus');
  var onBtn = panel.querySelector('#awrNotifyOn');

  function registerSW() {
    if (!('serviceWorker' in navigator)) return Promise.reject(new Error('no-sw'));
    return navigator.serviceWorker.register('/awr-sw.js', { scope: '/' });
  }

  // If permission was already granted, quietly check for a new item.
  if ('Notification' in window && Notification.permission === 'granted') {
    registerSW().then(function (reg) {
      if (reg.active) reg.active.postMessage({ type: 'awr-check-feed' });
    }).catch(function () {});
  }

  var successTimer = null;
  function showSuccess() {
    panel.innerHTML = '<div class="success" role="status" aria-live="polite"><div class="tick">✅</div><h2>Successful</h2><p>Phone alerts are ON for this phone.</p></div>';
    btn.textContent = '✅ Alerts ON';
    clearTimeout(successTimer);
    successTimer = setTimeout(function () { toggle(false); }, 1800);
  }

  onBtn.addEventListener('click', function () {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      status.textContent = 'This browser cannot show phone alerts. Please use Chrome on Android, or subscribe to AWR TV on YouTube and turn on the bell.';
      return;
    }
    onBtn.disabled = true;
    status.textContent = 'Asking your phone for permission…';
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') {
        status.textContent = 'Alerts are off because permission was not allowed. Tap the button again and choose Allow, or allow notifications for this site in your browser settings.';
        onBtn.disabled = false;
        return null;
      }
      showSuccess();
      return registerSW().then(function (reg) {
        var jobs = [];
        if ('periodicSync' in reg) {
          jobs.push(reg.periodicSync.register('awr-feed-check', { minInterval: 60 * 60 * 1000 }).catch(function () {}));
        }
        return Promise.all(jobs).then(function () { return navigator.serviceWorker.ready; }).then(function (ready) {
          if (ready.active) ready.active.postMessage({ type: 'awr-check-feed', notifyFirst: true });
          return ready.showNotification('Africa World Report alerts are ON 🔔', {
            body: 'You will get AWR bulletin, trending and football Safest Legs alerts on this phone.',
            icon: '/favicon-192x192.png',
            badge: '/favicon-192x192.png',
            tag: 'awr-alerts-on',
            data: { url: '/#safest-legs' }
          });
        });
      });
    }).catch(function () {
      if ('Notification' in window && Notification.permission === 'granted') return;
      status.textContent = 'Could not turn alerts on in this browser. Please try Chrome on Android, or use the AWR TV YouTube bell below.';
      onBtn.disabled = false;
    });
  });

  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { toggle(panel.hidden); });
  panel.querySelector('#awrNotifyClose').addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();
