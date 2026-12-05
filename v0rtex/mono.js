/* mono.js — Mono skin for a TotallyNotSpyware / TNS-Sockport fork.
 *
 * LOOK ONLY. It changes nothing about the jailbreak. Drop this file next to the
 * forked page's index.html and add ONE line before </body>:
 *     <script src="mono.js"></script>
 * It draws the Mono start screen + slider over the page, and on "slide to start"
 * it calls the page's own jailbreak trigger (see monoTrigger below). The exploit
 * code, payload and every other file stay exactly as the official release ships them.
 *
 * ---- the one thing to confirm on-device ----
 * When the real slider renders (only on a 64-bit iOS 10 device), set how the slide
 * fires the jailbreak. Easiest: on the official page, find the function or element the
 * slider uses, then set ONE of these at the top of the page or here:
 *     window.MONO_TRIGGER = function(){ ...call the page's start, e.g. go()... };
 * If you leave it unset, mono.js tries common names and the original control itself,
 * and logs what it did to the console.
 */
(function () {
  if (window.__monoSkin) return; window.__monoSkin = true;

  // The page pops a native "noot noot" success dialog; user wants no popup. Suppress it.
  try { window.alert = function () {}; window.confirm = function () { return true; }; } catch (e) {}

  // ---- styles ----
  var css = '\
  #mono-start,#mono-run{position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;z-index:2147483647;background:#000;color:#fff;\
    font-family:-apple-system,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:300;\
    display:flex;flex-direction:column;align-items:center;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}\
  #mono-start .wm{font-size:46px;margin-top:40vh;}\
  #mono-start .sub{font-size:12px;color:rgba(255,255,255,.35);margin-top:10px;}\
  #mono-sw{position:absolute;bottom:22vh;left:50%;margin-left:-105px;width:210px;height:36px;}\
  #mono-sw .ln{position:absolute;top:50%;height:3px;margin-top:-1.5px;background:rgba(255,255,255,.4);}\
  #mono-sw .dt{position:absolute;top:50%;left:0;width:32px;height:32px;margin-top:-16px;border-radius:50%;background:#fff;}\
  #mono-start .hint{position:absolute;left:0;right:0;bottom:15vh;text-align:center;font-size:14px;color:rgba(255,255,255,.5);}\
  #mono-run .rwm{position:absolute;top:50%;left:0;right:0;margin-top:-28px;text-align:center;font-size:46px;-webkit-animation:monopulse 1.3s ease-in-out infinite;animation:monopulse 1.3s ease-in-out infinite;}\
  #mono-run .st{position:absolute;left:0;right:0;bottom:18vh;text-align:center;font-size:14px;color:rgba(255,255,255,.35);}\
  @-webkit-keyframes monopulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes monopulse{0%,100%{opacity:1}50%{opacity:.4}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  // ---- DOM ----
  function el(tag, cls, html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
  var start = el('div'); start.id='mono-start';
  start.appendChild(el('div','wm','mono'));
  start.appendChild(el('div','sub','jailbreak for ios 10'));
  var sw = el('div'); sw.id='mono-sw';
  var ln = el('div','ln'), dt = el('div','dt'); sw.appendChild(ln); sw.appendChild(dt);
  start.appendChild(sw);
  var hint = el('div','hint','slide to start'); start.appendChild(hint);

  var run = el('div'); run.id='mono-run'; run.style.display='none';
  run.appendChild(el('div','rwm','mono'));   // centred, with a CSS pulse that keeps going while the exploit hogs the CPU
  run.appendChild(el('div','st','starting'));

  function mount(){ document.body.appendChild(start); document.body.appendChild(run); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  // ---- the slide ----
  var DOT=32, travel=210-DOT, x=0, dragging=false, sx=0, sl=0, done=false;
  function layout(){ dt.style.left=x+'px';
    if(x<travel/2){ ln.style.left=(x+DOT)+'px'; ln.style.right='0'; ln.style.width='auto'; }
    else { ln.style.left='0'; ln.style.right='auto'; ln.style.width=x+'px'; } }
  function begin(c){ if(done)return; dragging=true; sx=c; sl=x; }
  function move(c){ if(!dragging)return; x=Math.max(0,Math.min(travel,sl+(c-sx))); layout(); }
  function endd(){ if(!dragging)return; dragging=false;
    if(x>=travel-2) fire();
    else { var f=x,t0=performance.now(); (function b(t){var k=Math.min(1,(t-t0)/150);x=f*(1-k);layout();if(k<1)requestAnimationFrame(b);})(t0); } }
  sw.addEventListener('touchstart',function(e){begin(e.touches[0].clientX);},{passive:true});
  sw.addEventListener('touchmove',function(e){move(e.touches[0].clientX);e.preventDefault();},{passive:false});
  sw.addEventListener('touchend',endd);
  sw.addEventListener('mousedown',function(e){begin(e.clientX);});
  window.addEventListener('mousemove',function(e){move(e.clientX);});
  window.addEventListener('mouseup',endd);
  setTimeout(layout,0);

  function fire(){ if(done)return; done=true; x=travel; layout();
    start.style.display='none'; run.style.display='block';
    setTimeout(monoTrigger, 200); }  // let "starting" paint, then start the jailbreak

  // ---- hand off to the real jailbreak (nothing about it is changed) ----
  function monoTrigger(){
    try {
      if (typeof window.MONO_TRIGGER === 'function') { console.log('[mono] MONO_TRIGGER'); return window.MONO_TRIGGER(); }
      var names=['go','start','jailbreak','run','exploit','doit','pwn','boot','begin'];
      for (var i=0;i<names.length;i++){ if (typeof window[names[i]]==='function'){ console.log('[mono] calling '+names[i]+'()'); return window[names[i]](); } }
      // else: drive the page's own slider/button if one is present
      var cand=document.querySelector('[onclick],input[type=range],.slide,.slider,[id*="slid" i],button');
      if (cand){ console.log('[mono] activating original control', cand); if(cand.click)cand.click();
        if(cand.onchange)cand.onchange(); if(cand.oninput)cand.oninput(); return; }
      console.log('[mono] no trigger found — set window.MONO_TRIGGER');
    } catch(e){ console.log('[mono] trigger error', e); }
  }
  window.monoTrigger = monoTrigger; // so testing can call it directly
})();
