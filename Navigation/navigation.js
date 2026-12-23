/* NAVIGATION V2: misst, wo die Linie der unteren Leiste beginnt (rechter Rand des stehengebliebenen Knopfs, ohne Hover-Vergrößerung) → --zu-l. Ersetzt den Abdeckstreifen (Theme V38).
   NAVIGATION V1 – untere Leiste: Hover bleibt beim Seitenwechsel stehen.
   Problem: Man tippt auf einen Knopf (er ist durch Hover vergrößert), die neue Seite lädt – dort ist der Knopf
   erst normal groß und wächst wieder, sobald sich die Maus bewegt → sichtbares Zucken (klein–groß).
   Lösung: Beim Tippen merken, welcher Knopf es war; auf der neuen Seite startet er gleich vergrößert (ohne Übergang)
   und geht erst weich zurück, wenn die Maus ihn verlässt. Nur bei Geräten mit Maus/Trackpad. */
(function(){
if(!matchMedia('(hover:hover)').matches)return;
const KEY='nav_hover',nameVon=e=>getComputedStyle(e).viewTransitionName;
addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('.reihe .rb:not(.weg),.reihe .bar');if(!a)return;
 const n=nameVon(a);if(n&&n!=='none')try{sessionStorage.setItem(KEY,JSON.stringify({n,t:Date.now()}))}catch(_){}},true);
function an(){let m=null;try{m=JSON.parse(sessionStorage.getItem(KEY));sessionStorage.removeItem(KEY)}catch(_){}
 if(!m||Date.now()-m.t>4000)return;
 const el=[...document.querySelectorAll('.reihe .rb:not(.weg),.reihe .bar')].find(e=>nameVon(e)===m.n);if(!el)return;
 el.classList.add('halt');
 const los=()=>{el.classList.remove('halt');removeEventListener('pointermove',pm,true);el.removeEventListener('pointerleave',los)};
 const pm=e=>{const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)los();else if(el.matches(':hover'))los()};
 addEventListener('pointermove',pm,true);el.addEventListener('pointerleave',los)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',an);else an();
addEventListener('pageshow',e=>{if(e.persisted)an()});
})();

(function(){
function linie(){document.querySelectorAll('.reihe.zu').forEach(r=>{const b=r.querySelector('.rb:not(.weg)');if(!b)return;
 const x=b.offsetParent===r?b.offsetLeft+b.offsetWidth:b.getBoundingClientRect().right-r.getBoundingClientRect().left;r.style.setProperty('--zu-l',x+'px')})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',linie);else linie();
addEventListener('resize',linie);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(linie);addEventListener('pageshow',linie);
})();
