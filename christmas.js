/* AWR Christmas design 2026-12-24 (Joshua): realistic Christmas trees, Merry
   Christmas wishes on every post/page, Christmas hat+tree on the circular
   spherical logo. Sound ONLY on user tap — never autoplay. Light: one small
   script, inline SVG trees, WebAudio bells (no audio file download).
   Preserves: fixed translator+logo topstrip, bulletin player, compact
   install/alerts/subscribe/View buttons, Customer Care right. */
(function(){
if(document.getElementById('awr-xmas'))return;
var css='#awr-xmas{position:relative;overflow:hidden;background:linear-gradient(120deg,#062b16,#0b5a2a 45%,#7f0d0d 130%);color:#fff;border-bottom:3px solid #f2b705;font-family:Arial,Helvetica,sans-serif}'
+'#awr-xmas .in{max-width:1180px;margin:auto;display:flex;align-items:center;gap:14px;padding:10px 16px;position:relative;z-index:2}'
+'#awr-xmas .tree{flex:none;width:64px;height:88px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45))}'
+'#awr-xmas .tree.r{transform:scaleX(-1)}'
+'#awr-xmas .mid{flex:1;min-width:0;text-align:center}'
+'#awr-xmas h2{margin:0;font-size:clamp(1.35rem,4.5vw,2.3rem);line-height:1.05;letter-spacing:.02em;color:#ffe9a8;text-shadow:0 2px 10px rgba(0,0,0,.55)}'
+'#awr-xmas p{margin:4px 0 0;font-size:clamp(.82rem,2.6vw,1rem);color:#fff}'
+'#awr-xmas button{margin-top:8px;background:linear-gradient(180deg,#ffe27a,#f2b705);color:#231a00;border:2px solid #fff3c4;border-radius:999px;padding:7px 16px;font-weight:900;font-size:.9rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}'
+'#awr-xmas .lights{position:absolute;top:0;left:0;right:0;height:14px;z-index:3;background:radial-gradient(circle at 10px 7px,#ffd23f 3px,transparent 4px),radial-gradient(circle at 34px 7px,#ff4d4d 3px,transparent 4px),radial-gradient(circle at 58px 7px,#4ade80 3px,transparent 4px),radial-gradient(circle at 82px 7px,#7dd3fc 3px,transparent 4px);background-size:96px 14px;background-repeat:repeat-x}'
+'#awr-xmas .snow{position:absolute;inset:0;z-index:1;opacity:.55;background:radial-gradient(circle at 12% 20%,#fff 1.6px,transparent 2.4px),radial-gradient(circle at 38% 70%,#fff 1.4px,transparent 2.2px),radial-gradient(circle at 63% 30%,#fff 1.7px,transparent 2.5px),radial-gradient(circle at 86% 65%,#fff 1.4px,transparent 2.2px),radial-gradient(circle at 25% 88%,#fff 1.3px,transparent 2px),radial-gradient(circle at 75% 88%,#fff 1.5px,transparent 2.3px);background-size:220px 110px}'
+'@media(max-width:560px){#awr-xmas .tree{width:44px;height:62px}#awr-xmas .in{gap:8px;padding:8px 10px}}'
+'.awr-xmas-logo{position:relative!important;display:inline-flex!important;flex:none;line-height:0}'
+'.awr-xmas-logo>img{border-radius:50%!important}'
+'.awr-xmas-hat{position:absolute;top:-38%;right:-28%;width:72%;height:auto;z-index:5;pointer-events:none;transform:rotate(14deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}'
+'.awr-xmas-treebadge{position:absolute;bottom:-6%;right:-10%;width:42%;height:auto;z-index:5;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function tree(cls){return '<svg class="tree '+cls+'" viewBox="0 0 100 140" role="img" aria-label="Decorated Christmas tree">'
+'<defs><linearGradient id="xg'+cls+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2e9e57"/><stop offset=".55" stop-color="#0f6b34"/><stop offset="1" stop-color="#063d1e"/></linearGradient></defs>'
+'<path d="M50 4l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ffd23f" stroke="#b8860b"/>'
+'<path d="M50 22C42 36 34 44 24 52c8 2 13 1 18-2-8 10-18 18-30 24 10 3 18 2 25-2-9 11-20 19-33 25 16 5 32 3 46-4 14 7 30 9 46 4-13-6-24-14-33-25 7 4 15 5 25 2-12-6-22-14-30-24 5 3 10 4 18 2-10-8-18-16-26-30z" fill="url(#xg'+cls+')"/>'
+'<path d="M28 58c14 8 30 8 44 0M20 84c19 10 41 10 60 0M14 108c23 11 49 11 72 0" fill="none" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round"/>'
+'<g><circle cx="38" cy="52" r="4" fill="#e63946"/><circle cx="62" cy="48" r="4" fill="#ffd23f"/><circle cx="50" cy="68" r="4.4" fill="#4cc9f0"/><circle cx="30" cy="82" r="4.4" fill="#ffd23f"/><circle cx="70" cy="80" r="4.4" fill="#e63946"/><circle cx="44" cy="96" r="4.6" fill="#ff8fab"/><circle cx="62" cy="102" r="4.2" fill="#4cc9f0"/><circle cx="26" cy="108" r="4" fill="#e63946"/><circle cx="76" cy="110" r="4" fill="#ffd23f"/></g>'
+'<rect x="43" y="118" width="14" height="14" rx="2" fill="#7a4a21"/><rect x="18" y="124" width="18" height="14" rx="2" fill="#c11212"/><rect x="25" y="124" width="4" height="14" fill="#ffd23f"/><rect x="64" y="124" width="18" height="14" rx="2" fill="#1d4ed8"/><rect x="71" y="124" width="4" height="14" fill="#ffd23f"/></svg>'}
var banner=document.createElement('section');banner.id='awr-xmas';banner.setAttribute('aria-label','Merry Christmas from Africa World Report');
banner.innerHTML='<div class="lights"></div><div class="snow"></div><div class="in">'+tree('l')
+'<div class="mid"><h2>Merry Christmas!</h2><p>Africa World Report (AWR TV), Ash Boy TV and Olysite TV wish you and your family a joyful Christmas and a prosperous New Year.</p>'
+'<button type="button" id="awr-xmas-bells" aria-pressed="false">Tap for Christmas bells</button></div>'+tree('r')+'</div>';
var head=document.getElementById('awrFixedHead')||document.querySelector('header');
if(head&&head.parentNode){head.parentNode.insertBefore(banner,head.nextSibling)}else{document.body.insertBefore(banner,document.body.firstChild)}
/* Christmas hat + tiny tree on circular spherical logo(s) */
var hat='<svg class="awr-xmas-hat" viewBox="0 0 100 80" aria-hidden="true"><path d="M18 62C30 30 52 10 84 6c-14 12-18 24-14 38-16 8-36 12-52 18z" fill="#c11212"/><path d="M14 60c18-8 40-12 60-8 6 1 8 10 2 14-20 8-44 8-62 2-6-2-6-6 0-8z" fill="#fff"/><circle cx="86" cy="8" r="9" fill="#fff"/></svg>';
var badge='<svg class="awr-xmas-treebadge" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 2l3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z" fill="#ffd23f"/><path d="M30 18 14 44h10L10 66h40L36 44h10z" fill="#0f6b34"/><circle cx="24" cy="46" r="3.4" fill="#e63946"/><circle cx="37" cy="54" r="3.4" fill="#ffd23f"/><circle cx="29" cy="62" r="3.2" fill="#4cc9f0"/><rect x="25" y="66" width="10" height="9" fill="#7a4a21"/></svg>';
var logos=document.querySelectorAll('.strip-logo,.masthead .logo img,.masthead img.logo,.brand img');
logos.forEach(function(img){if(img.closest('.awr-xmas-logo'))return;var w=document.createElement('span');w.className='awr-xmas-logo';img.parentNode.insertBefore(w,img);w.appendChild(img);w.insertAdjacentHTML('beforeend',hat+badge)});
/* Bells only after tap */
var ctx=null,timers=[],playing=false,btn=document.getElementById('awr-xmas-bells');
var notes=[659,659,659,659,659,659,659,784,523,587,659,698,698,698,698,659,659,659,659,587,587,659,587,784];
function stop(){timers.forEach(clearTimeout);timers=[];playing=false;btn.textContent='Tap for Christmas bells';btn.setAttribute('aria-pressed','false')}
btn.addEventListener('click',function(){
 if(playing){stop();return}
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){return}
 playing=true;btn.textContent='Stop Christmas bells';btn.setAttribute('aria-pressed','true');
 notes.forEach(function(f,i){timers.push(setTimeout(function(){
   var o=ctx.createOscillator(),g=ctx.createGain(),o2=ctx.createOscillator(),g2=ctx.createGain();
   o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.76;
   g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.22,ctx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.55);
   g2.gain.setValueAtTime(.0001,ctx.currentTime);g2.gain.exponentialRampToValueAtTime(.06,ctx.currentTime+.015);g2.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.3);
   o.connect(g).connect(ctx.destination);o2.connect(g2).connect(ctx.destination);o.start();o2.start();o.stop(ctx.currentTime+.6);o2.stop(ctx.currentTime+.35);
   if(i===notes.length-1)timers.push(setTimeout(stop,700));
 },i*300))});
});
})();
