/* AWR double scroll arrows (Joshua 2026-12-30): BIG simple concise arrows with "Move up"/"Move down" labels,
   middle of phone screen right edge, gentle float hover motion. Up = top/homepage, down = bottom/footer. */
(function(){if(document.getElementById('awrScrollArrows'))return;
var s=document.createElement('style');s.textContent=
'#awrScrollArrows{position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:9990;display:flex;flex-direction:column;gap:14px}'+
'@keyframes awrArrowFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}'+
'#awrScrollArrows button{animation:awrArrowFloat 2.6s ease-in-out infinite;width:78px;height:90px;border-radius:26px;border:3px solid #f2b705;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;color:#fff;font:800 14px/1.1 system-ui,sans-serif;letter-spacing:.02em;-webkit-tap-highlight-color:transparent;touch-action:manipulation;background:radial-gradient(circle at 32% 24%,#3d74c9 0,#0a2a5e 45%,#04122b 82%);box-shadow:0 14px 34px rgba(0,0,0,.55),0 0 0 4px rgba(242,183,5,.28),inset 0 3px 7px rgba(255,255,255,.55),inset 0 -9px 16px rgba(0,0,0,.5);transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease}'+
'#awrScrollArrows button:nth-child(2){animation-delay:1.3s}'+
'#awrScrollArrows button:hover,#awrScrollArrows button:focus-visible{animation-play-state:paused;transform:translateY(-3px) scale(1.08);box-shadow:0 20px 42px rgba(0,0,0,.6),0 0 0 7px rgba(242,183,5,.5),0 0 26px rgba(242,183,5,.55),inset 0 3px 7px rgba(255,255,255,.6);outline:none}'+
'#awrScrollArrows button:active{animation-play-state:paused;transform:scale(.94);box-shadow:0 8px 20px rgba(0,0,0,.55),0 0 0 5px rgba(242,183,5,.55),0 0 22px rgba(242,183,5,.6)}'+
'#awrScrollArrows svg{width:36px;height:36px;flex:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.65))}'+
'#awrScrollArrows span{text-shadow:0 2px 3px rgba(0,0,0,.7);white-space:nowrap}'+
'@media(max-width:820px){#awrScrollArrows{right:7px;top:50%;gap:12px}#awrScrollArrows button{width:72px;height:86px;font-size:13px}#awrScrollArrows svg{width:34px;height:34px}}'+
'@media(prefers-reduced-motion:reduce){#awrScrollArrows button{transition:none;animation:none}}';
document.head.appendChild(s);
function arrow(up){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(up?'M12 19V5M5.5 11.5 12 5l6.5 6.5':'M12 5v14M5.5 12.5 12 19l6.5-6.5')+'" fill="none" stroke="#f2b705" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
var box=document.createElement('div');box.id='awrScrollArrows';box.setAttribute('role','group');box.setAttribute('aria-label','Page scroll arrows');
var smooth=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function btn(label,up,fn){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=arrow(up)+'<span>'+(up?'Move up':'Move down')+'</span>';b.addEventListener('click',fn);return b}
box.appendChild(btn('Move up — go to top',true,function(){window.scrollTo({top:0,behavior:smooth?'smooth':'auto'})}));
box.appendChild(btn('Move down — go to bottom',false,function(){var h=Math.max(document.body?document.body.scrollHeight:0,document.documentElement.scrollHeight);window.scrollTo({top:h,behavior:smooth?'smooth':'auto'})}));
document.body.appendChild(box);})();
