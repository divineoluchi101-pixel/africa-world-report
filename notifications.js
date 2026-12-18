/* AWR free notification subscription (2026-12-18)
   Email alerts via follow.it automatic feed detection: JS posts the
   visitor's email in the background (fetch, no-cors) to
   https://api.follow.it/subscribe so the visitor never leaves AWR and never
   sees follow.it's install-app page/popup. follow.it uses the page
   referrer to find this site's RSS feed (/feed.xml) — keep
   referrerPolicy 'unsafe-url'; never suppress the referrer.
   Free, opt-in only, unsubscribe anytime. No spam. */
(function () {
  if (document.getElementById('awrNotifyBtn')) return;
  var css = ''
    + '#awrNotifyBtn{position:fixed;left:14px;bottom:74px;z-index:9998;background:linear-gradient(135deg,#d92323,#8f0f1d);color:#fff;border:2px solid #f5c542;border-radius:999px;padding:11px 16px;font:700 14px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrNotifyBtn:hover{filter:brightness(1.12)}'
    + '#awrNotifyPanel{position:fixed;left:14px;bottom:128px;max-height:calc(100dvh - 150px);overflow:auto;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrNotifyPanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrNotifyPanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrNotifyPanel form{display:flex;gap:8px}'
    + '#awrNotifyPanel input[type=email]{flex:1;min-width:0;padding:12px;border:2px solid #d9c27a;border-radius:12px;background:#fbf3dd;color:#10233f;font-size:15px}'
    + '#awrNotifyPanel button[type=submit]{background:#d92323;color:#fff;border:0;border-radius:12px;padding:12px 16px;font-weight:800;cursor:pointer}'
    + '#awrNotifyClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrNotifyPanel .small{font-size:12px;color:#52627d;margin-top:10px}'
    + '#awrNotifyPanel .noinstall{background:#eaf7ea;border:1px solid #7bb87b;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:#14532d}'
    + '#awrNotifyStatus{font-size:13px;font-weight:700;margin-top:10px}'
    + '#awrNotifyPanel a{color:#b3001b;font-weight:700}'
    + '@media(max-width:820px){#awrNotifyBtn{bottom:86px;padding:10px 14px;font-size:13px}#awrNotifyPanel{bottom:140px}}';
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
  panel.setAttribute('aria-label', 'Subscribe to free Africa World Report notifications');
  panel.hidden = true;
  panel.innerHTML = ''
    + '<button id="awrNotifyClose" type="button" aria-label="Close">×</button>'
    + '<h2>Get AWR alerts free 🔔</h2>'
    + '<p>Daily bulletin, trending stories and football — including our Safest Legs (about 2.5 odds) — sent to your email, so the alert lands on your phone. Free forever. No spam.</p>'
    + '<p class="noinstall">✅ No install needed. Do not install any app — just enter your email here and check your inbox to confirm.</p>'
    + '<form id="awrNotifyForm">'
    + '<input type="email" name="email" required placeholder="Your email address" aria-label="Email address" autocomplete="email">'
    + '<button type="submit">Subscribe</button>'
    + '</form>'
    + '<p id="awrNotifyStatus" role="status" aria-live="polite"></p>'
    + '<p class="small">After you subscribe, check your inbox (and spam/promotions) and confirm. Alerts then come by email to your phone. Unsubscribe anytime with one click. Football codes are analysis only — no guaranteed win, 18+ only, never stake money you cannot afford to lose.</p>'
    + '<p class="small">More ways: <a href="/subscribe.html">how alerts work</a> · <a href="/feed.xml">RSS feed</a></p>';
  document.body.appendChild(panel);

  panel.querySelector('#awrNotifyForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.target;
    var email = form.querySelector('input[type=email]').value.trim();
    var status = panel.querySelector('#awrNotifyStatus');
    var button = form.querySelector('button[type=submit]');
    if (!email) return;
    button.disabled = true;
    status.textContent = 'Sending… please wait.';
    var body = new URLSearchParams();
    body.set('email', email);
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function(){ctrl.abort();}, 20000) : null;
    fetch('https://api.follow.it/subscribe', {
      signal: ctrl ? ctrl.signal : undefined,
      method: 'POST',
      mode: 'no-cors',
      referrerPolicy: 'unsafe-url',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    }).then(function () { if (timer) clearTimeout(timer);
      status.textContent = '✅ Request sent — no install needed. Now check your email inbox (and spam/promotions) and confirm, so alerts start coming to your phone.';
      form.reset();
    }).catch(function () { if (timer) clearTimeout(timer);
      status.textContent = 'Request sent — no install needed. Please check your email inbox (and spam/promotions) in a few minutes and confirm. If nothing arrives, try again.';
    }).finally(function () { button.disabled = false; });
  });

  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var i = panel.querySelector('input'); if (i) i.focus(); }
  }
  btn.addEventListener('click', function () { toggle(panel.hidden); });
  panel.querySelector('#awrNotifyClose').addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();
