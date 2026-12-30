/* AWR double scroll arrows (Joshua 2026-12-30): up = direct to top/homepage top, down = direct to bottom/footer. */
(function(){if(document.getElementById('awrScrollArrows'))return;
var s=document.createElement('style');s.textContent=
'#awrScrollArrows{position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:95;display:flex;flex-direction:column;gap:10px}'+
'#awrScrollArrows button{width:52px;height:52px;border-radius:50%;border:2px solid rgba(242,183,5,.95);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;background:radial-gradient(circle at 32% 26%,#2b5aa8 0,#0a2a5e 42%,#061631 78%);box-shadow:0 10px 26px rgba(0,0,0,.42),inset 0 2px 5px rgba(255,255,255,.45),inset 0 -6px 12px rgba(0,0,0,.45);transition:transform .18s ease,box-shadow .18s ease}'+
'#awrScrollArrows button:hover,#awrScrollArrows button:focus-visible{transform:translateY(-2px) scale(1.06);box-shadow:0 14px 32px rgba(0,0,0,.5),0 0 0 3px rgba(242,183,5,.35),inset 0 2px 5px rgba(255,255,255,.5)}'+
'#awrScrollArrows button:active{transform:scale(.96)}'+
'#awrScrollArrows svg{width:26px;height:26px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}'+
'@media(max-width:820px){#awrScrollArrows{right:8px;top:50%;gap:8px}#awrScrollArrows button{width:44px;height:44px}#awrScrollArrows svg{width:22px;height:22px}}'+
'@media(prefers-reduced-motion:reduce){#awrScrollArrows button{transition:none}}';
document.head.appendChild(s);
function chev(up){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(up?'M5 13.5 12 6.5l7 7M5 19l7-7 7 7':'M5 5l7 7 7-7M5 10.5l7 7 7-7')+'" fill="none" stroke="#f2b705" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
var box=document.createElement('div');box.id='awrScrollArrows';box.setAttribute('role','group');box.setAttribute('aria-label','Page scroll arrows');
var smooth=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function btn(label,up,fn){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=chev(up);b.addEventListener('click',fn);return b}
box.appendChild(btn('Go to top',true,function(){window.scrollTo({top:0,behavior:smooth?'smooth':'auto'})}));
box.appendChild(btn('Go to bottom',false,function(){var h=Math.max(document.body?document.body.scrollHeight:0,document.documentElement.scrollHeight);window.scrollTo({top:h,behavior:smooth?'smooth':'auto'})}));
document.body.appendChild(box);})();
