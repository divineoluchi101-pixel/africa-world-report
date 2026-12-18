/* AWR free notification subscription (2026-12-18)
   Email alerts via follow.it automatic feed detection: the form posts the
   visitor's email to https://api.follow.it/subscribe and follow.it uses the
   page referrer to find this site's RSS feed (/feed.xml). Do NOT add
   rel="noreferrer" or a strict referrer policy, or detection breaks.
   Free, opt-in only, unsubscribe anytime. No spam. */
(function () {
  if (document.getElementById('awrNotifyBtn')) return;
  var css = ''
    + '#awrNotifyBtn{position:fixed;left:14px;bottom:74px;z-index:9998;background:linear-gradient(135deg,#d92323,#8f0f1d);color:#fff;border:2px solid #f5c542;border-radius:999px;padding:11px 16px;font:700 14px Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'
    + '#awrNotifyBtn:hover{filter:brightness(1.12)}'
    + '#awrNotifyPanel{position:fixed;left:14px;bottom:128px;z-index:9999;width:min(340px,calc(100vw - 28px));background:#fffdf4;color:#10233f;border:2px solid #f5c542;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:18px;font-family:Arial,sans-serif}'
    + '#awrNotifyPanel h2{margin:0 28px 8px 0;font-size:19px;color:#0a2350}'
    + '#awrNotifyPanel p{margin:0 0 12px;font-size:14px;line-height:1.5}'
    + '#awrNotifyPanel form{display:flex;gap:8px}'
    + '#awrNotifyPanel input[type=email]{flex:1;min-width:0;padding:12px;border:2px solid #d9c27a;border-radius:12px;background:#fbf3dd;color:#10233f;font-size:15px}'
    + '#awrNotifyPanel button[type=submit]{background:#d92323;color:#fff;border:0;border-radius:12px;padding:12px 16px;font-weight:800;cursor:pointer}'
    + '#awrNotifyClose{position:absolute;top:8px;right:12px;background:none;border:0;font-size:22px;cursor:pointer;color:#10233f}'
    + '#awrNotifyPanel .small{font-size:12px;color:#52627d;margin-top:10px}'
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
    + '<form action="https://api.follow.it/subscribe" method="post" target="_blank" referrerpolicy="unsafe-url">'
    + '<input type="email" name="email" required placeholder="Your email address" aria-label="Email address" autocomplete="email">'
    + '<button type="submit">Subscribe</button>'
    + '</form>'
    + '<p class="small">After you subscribe, choose instant or daily-digest alerts on the next page and confirm from your inbox. Unsubscribe anytime with one click. Football codes are analysis only — no guaranteed win, 18+ only, never stake money you cannot afford to lose.</p>'
    + '<p class="small">More ways: <a href="https://follow.it/now" target="_blank" referrerpolicy="unsafe-url">follow AWR on follow.it</a> · <a href="/subscribe.html">how alerts work</a> · <a href="/feed.xml">RSS feed</a></p>';
  document.body.appendChild(panel);

  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var i = panel.querySelector('input'); if (i) i.focus(); }
  }
  btn.addEventListener('click', function () { toggle(panel.hidden); });
  panel.querySelector('#awrNotifyClose').addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();
