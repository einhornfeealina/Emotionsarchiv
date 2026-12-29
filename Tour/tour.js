/* TOUR V21: „Beenden“ (X) schließt die ganze Anleitung ab – setzt den Anleitungsschritt auf fertig, löscht „Anleitung wiederholen“ und meldet das Ereignis „tour-aus“, damit die Seite sofort normal weiterläuft. */
/* TOUR V20: Option anBoden – liegt das Fenster unter dem Ziel, rutscht es ganz nach unten und deckt eine Leiste dort vollständig ab. */
/* TOUR V19: Fenster ohne X (zu:false) behalten die Kopfzeile unsichtbar – alle Fenster gleich hoch, der Text steht an derselben Stelle. */
/* TOUR V18: Schrift: keine dünne/kleine Textschrift mehr – alle Texte unter Titelgröße im Schnitt der Bedienelemente (580), 13 px → 17 px (Theme V41). */
/* TOUR V17: Option immer:true – Hinweis erscheint einmal, auch wenn die Tour beendet wurde (z. B. Erklärung beim ersten Schlüssel). */
/* TOUR V16: Station mit Auswahl (wahl:[{t,v}], bei(v)) – Pillen in der Karte, Tippen wählt und schließt. Hover weicher (Theme V34). */
/* TOUR V15: keine abgedunkelte Seite mehr mit Loch (Linien wurden am Rand angeschnitten) – die Seite bleibt unverändert, das Fenster zeigt mit der Spitze auf die Stelle. Beim Nachfragen steht „Zurück“ rechts als heller Knopf, „Beenden“ links als Textknopf. X bündig mit der Textkante. */
/* TOUR V14: Rand des Lochs weich (kein harter Schnitt durch Linien). */
/* TOUR V13: Option zu:false – Fenster ohne X (z. B. Abschluss). */
/* TOUR V12: statt „Überspringen“ ein X oben links im Fenster (wie überall). Antippen fragt kurz nach: „Tour beenden?“ – mit Hinweis, dass sie im Profil wiederholbar ist. */
/* TOUR V11: Ruhig – die freie Stelle gleitet nicht mehr (das große Abdunkeln musste dabei jedes Bild neu gezeichnet werden → Streifen/Springen) und wird nicht laufend neu vermessen (Hover-Vergrößerung ließ alles zucken). Fenster sitzt direkt an der gemeinten Stelle (darüber bzw. darunter) mit kleiner Spitze, die darauf zeigt. „Überspringen“ steht im Fenster, links neben „Weiter“. */
/* TOUR V10: Fenster als flache Farbfläche (Schriftfarbe als Fläche, Text in Hintergrundfarbe) ohne Umrandung; volle Inhaltsbreite – links und rechts gleicher Rand. */
/* TOUR V9: ohne Überschriften – nur der Text. Der Text benennt das Fenster für Screenreader. */
/* TOUR V8: Fenster einheitlich – immer gleiche Breite (Inhaltsspalte, max. 440 px), links bündig zum Inhalt, nur zwei feste Plätze: oben unter „Überspringen“ oder unten. Gewählt wird der, der die gemeinte Stelle nicht verdeckt. Typografie: Titel fs-l, Text fs-m, feste Abstände. Aufgaben können zusätzlich einen Knopf haben (knopf). */
/* TOUR V7 (+): Während der Tour weicht das X oben links dem „Überspringen“ (sonst lagen beide übereinander). */
/* TOUR V7: Bei Aufgaben (aktion) bleibt der Bildschirm bedienbar – z. B. „Weiter“ unter dem Herz. Verschwindet die gemeinte Stelle (weil man weitergegangen ist), schließt das Fenster von selbst. */
/* TOUR V6: Freie Stelle ohne Rahmenring, gleiche Rundung wie das Element selbst, bleibt immer im Bildschirm (nichts angeschnitten). Fenster liegt nie über Inhalt: es sitzt direkt über bzw. unter der gemeinten Stelle, links bündig zum Inhalt. */
/* TOUR V5: Hover auf „Weiter“ und „Überspringen“ wie überall in der App. */
/* TOUR V4: kein automatischer Fokus auf „Weiter“ mehr (der Browser zeigte dann seinen lila Fokusrahmen); Fokusrahmen bei Tastaturbedienung in Schriftfarbe, passend zur Pillenform. */
/* TOUR V3: „Weiter“ rechts unten im Fenster (wie überall in der App), mit Pfeil wie die anderen Weiter-Knöpfe. */
/* TOUR V2: Wo man etwas tun soll (aktion), gibt es keinen Knopf – das Fenster geht, sobald man es tut; die Stelle ist dafür antippbar, der Rest gesperrt. „Überspringen“ dezent oben links. Optional warte(): Fenster kommt erst, wenn die Bedingung stimmt (z. B. Datenschutz bestätigt). */
/* ============================================================
   TOUR V1 – Erklär-Fenster für den allerersten Durchlauf
   Tour.station(id, {ziel, titel, text, knopf}) → Promise
   - ziel: CSS-Selektor, Element oder Funktion, die ein Rechteck liefert; ohne ziel: ganze Seite gedimmt
   - Stationen laufen nacheinander; jede kommt nur einmal (localStorage „tour“)
   - Die gemeinte Stelle bleibt frei, der Rest tritt zurück; das Fenster gleitet von unten (oder oben) herein
   - Zwischen zwei Stationen bleibt die Dimmung stehen und das Loch wandert weich zur nächsten Stelle
   - „Tour überspringen“ beendet alle weiteren Fenster
   - Mitgeschrieben (wenn Speicher da ist): gesehen / übersprungen, mit Dauer
   ============================================================ */
(function(){
const K='tour';
const lade=()=>{try{const t=JSON.parse(localStorage.getItem(K));return t&&t.gesehen?t:{gesehen:{}}}catch(e){return{gesehen:{}}}};
const merke=t=>{try{localStorage.setItem(K,JSON.stringify(t))}catch(e){}};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

function stil(){if(document.getElementById('tourStil'))return;const s=document.createElement('style');s.id='tourStil';s.textContent=`
.tour-ov{position:fixed;inset:0;z-index:9000;pointer-events:none;opacity:0;transition:opacity .35s ease}
.tour-sperre{position:fixed;pointer-events:auto}
.tour-ov.da{opacity:1}
.tour-loch{position:fixed;border-radius:var(--r-m,20px);box-shadow:none;pointer-events:none;}

.tour-karte{pointer-events:auto;position:fixed;left:max(var(--margin,20px),calc((100vw - 640px) / 2 + var(--margin,20px)));right:auto;width:min(calc(640px - 2 * var(--margin,20px)),calc(100vw - 2 * var(--margin,20px)));box-sizing:border-box;margin:0;display:grid;gap:var(--s2,8px);
 padding:var(--s5,20px);border-radius:var(--r-m,20px);background:var(--ink);color:var(--bg);box-shadow:none;
 font-family:var(--font);transition:opacity .3s ease,transform .45s cubic-bezier(.2,.7,.2,1)}
.tour-karte.unten{bottom:calc(var(--margin,20px) + env(safe-area-inset-bottom))}
.tour-karte.oben{top:calc(env(safe-area-inset-top) + var(--margin,20px))}
.tour-karte.frei{top:auto;bottom:auto}
.tour-spitze{position:absolute;width:16px;height:16px;background:inherit;border-radius:2px;rotate:45deg;margin-left:-8px;pointer-events:none}
.tour-spitze.u{bottom:-6px}.tour-spitze.o{top:-6px}
.tour-karte.rein{opacity:0;transform:translateY(12px)}.tour-karte.oben.rein{transform:translateY(-12px)}
.tour-t{margin:0;font-size:var(--fs-l,30px);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l,1.12);text-wrap:balance}
.tour-x{margin:0;font-size:var(--fs-m,17px);font-weight:var(--fw-ui);letter-spacing:var(--tr-text);line-height:var(--lh-text,1.4);text-wrap:pretty}
.tour-kopf{display:flex;height:32px;margin:calc(var(--s2,8px) * -1) 0 0 -15px}/* V15: X-Strich bündig mit dem Text */
.tour-zu{width:40px;height:40px;margin:-4px 0 0 0;border:0;padding:0;background:transparent;color:var(--bg);display:grid;place-items:center;cursor:pointer}
.tour-zu svg{width:22px;height:22px}
.tour-zu:focus:not(:focus-visible){outline:none}.tour-zu:focus-visible{outline:2px solid var(--bg);outline-offset:-4px;border-radius:var(--r-s,8px)}
@media (hover:hover){.tour-zu{transition:transform var(--hover-dur,.18s) ease-out}.tour-zu:hover{transform:scale(var(--hover-scale,1.06))}}
.tour-reihe{display:flex;align-items:center;justify-content:space-between;gap:var(--s4,16px);margin-top:var(--s3,12px)}
.tour-reihe.mitwahl{justify-content:flex-start;flex-wrap:wrap;gap:var(--s2,8px)}
.tour-wahl{display:inline-flex;align-items:center;height:var(--pill,48px);padding:0 var(--s5,20px);border:var(--stroke,2px) solid var(--bg);border-radius:var(--r-pill,999px);background:transparent;color:var(--bg);font:inherit;font-size:var(--fs-pill,16px);font-weight:var(--fw-display);cursor:pointer}
.tour-wahl:focus-visible{outline:2px solid var(--bg);outline-offset:3px}
@media (hover:hover){.tour-wahl{transition:transform var(--hover-dur,.3s) var(--hover-ease,ease-out),background .2s,color .2s}.tour-wahl:hover{transform:scale(var(--hover-scale,1.06));background:var(--bg);color:var(--ink)}}
.tour-ok{display:inline-flex;align-items:center;gap:var(--s2,8px);height:var(--pill,48px);padding:0 var(--s5,20px) 0 var(--s6,24px);border:0;border-radius:var(--r-pill,999px);background:var(--bg);color:var(--ink);font:inherit;font-size:var(--fs-pill,16px);font-weight:var(--fw-display);cursor:pointer}
.tour-weg{padding:var(--s2,8px) 0;border:0;background:transparent;color:var(--bg);font:inherit;font-size:var(--fs-ui,17px);font-weight:var(--fw-text);letter-spacing:var(--tr-text);cursor:pointer;transform-origin:left center}
.tour-ok.ohne::after{display:none}.tour-ok.ohne{padding:0 var(--s6,24px)}
.tour-ok::after{content:"";width:24px;height:18px;background:currentColor;-webkit-mask:var(--arrow) center/contain no-repeat;mask:var(--arrow) center/contain no-repeat}
.tour-ok:focus:not(:focus-visible),.tour-weg:focus:not(:focus-visible),.tour-karte:focus{outline:none}
.tour-ok:focus-visible{outline:2px solid var(--bg);outline-offset:3px}.tour-weg:focus-visible{outline:2px solid var(--bg);outline-offset:2px;border-radius:4px}
.tour-nr{margin:0;font-size:var(--fs-s,13px);font-weight:var(--fw-ui)}
@media (hover:hover){.tour-ok,.tour-weg{transition:transform var(--hover-dur,.18s) ease-out}.tour-weg{transform-origin:left center}.tour-ok:hover,.tour-weg:hover{transform:scale(var(--hover-scale,1.06))}}
@media (prefers-reduced-motion:reduce){.tour-ov,.tour-loch,.tour-karte{transition:none}}
`;document.head.appendChild(s)}

function sab(){const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)';document.body.append(d);const h=d.offsetHeight;d.remove();return h}
let OV=null,LOCH=null,KARTE=null,ZU=0,ZIEL=null,BODEN=false;
function rundung(z){try{const el=typeof z==='string'?document.querySelector(z):(z&&z.nodeType?z:null);if(!el)return null;const r=getComputedStyle(el).borderTopLeftRadius;return r&&r!=='0px'?r:null}catch(e){return null}}
function rechteck(z){if(!z)return null;if(typeof z==='function'){try{return z()}catch(e){return null}}
 const el=typeof z==='string'?document.querySelector(z):z;if(!el||!el.getClientRects().length)return null;const r=el.getBoundingClientRect();return r.width||r.height?r:null}
function sperren(r){const S=[...OV.querySelectorAll('.tour-sperre')];const W=innerWidth,H=innerHeight;
 const f=r?[[0,0,W,Math.max(0,r.top)],[0,r.top+r.height,W,Math.max(0,H-r.top-r.height)],[0,r.top,Math.max(0,r.left),r.height],[r.left+r.width,r.top,Math.max(0,W-r.left-r.width),r.height]]:[[0,0,W,H],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
 S.forEach((d,i)=>{const [l,t,w,h]=f[i];Object.assign(d.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})})}
let LOCHR=null;
function lage(){if(!OV)return;const r0=rechteck(ZIEL),p=6,W=innerWidth,H=innerHeight;
 let r=null;if(r0){const l=Math.max(2,r0.left-p),t=Math.max(2,r0.top-p),rr=Math.min(W-2,r0.right!=null?r0.right+p:r0.left+r0.width+p),b=Math.min(H-2,r0.bottom!=null?r0.bottom+p:r0.top+r0.height+p);r={left:l,top:t,width:rr-l,height:b-t}}
 LOCHR=r;sperren(LOCHR);const rd=rundung(ZIEL);LOCH.style.borderRadius=rd?`calc(${rd} + ${p}px)`:'';
 if(r){Object.assign(LOCH.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
 else{Object.assign(LOCH.style,{left:W/2+'px',top:H/2+'px',width:'0px',height:'0px'})}
 /* V11: Fenster direkt an der Stelle, Spitze zeigt darauf */
 const sp=KARTE.querySelector('.tour-spitze');KARTE.classList.remove('unten','oben','frei');KARTE.style.top=KARTE.style.bottom='';
 if(!r){KARTE.classList.add('unten');if(sp)sp.hidden=true;return}
 const hk=KARTE.offsetHeight,ab=14,oben=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margin'))||20);
 const drueber=r.top-ab-hk>=oben,drunter=r.top+r.height+ab+hk<=H-oben,mitte=r.top+r.height/2;
 let seite=mitte>H*.5?(drueber?'ueber':drunter?'unter':null):(drunter?'unter':drueber?'ueber':null);
 if(!seite){KARTE.classList.add(mitte>H*.5?'oben':'unten');if(sp)sp.hidden=true;return}
 KARTE.classList.add('frei');if(seite==='ueber')KARTE.style.bottom=(H-r.top+ab)+'px';else KARTE.style.top=(BODEN?Math.max(r.top+r.height+ab,H-oben-hk-sab()):r.top+r.height+ab)+'px';/* V20: anBoden – Fenster sitzt ganz unten und deckt die Leiste dort ganz ab statt halb */
 if(sp){const kl=KARTE.getBoundingClientRect().left,kw=KARTE.offsetWidth,cx=Math.max(28,Math.min(kw-28,r.left+r.width/2-kl));
  sp.hidden=false;sp.className='tour-spitze '+(seite==='ueber'?'u':'o');sp.style.left=cx+'px'}}
addEventListener('resize',lage);addEventListener('scroll',lage,true);

let kette=Promise.resolve();
function warten(o){return new Promise(r=>{if(!o.warte)return r();const p=()=>{let ok=false;try{ok=o.warte()}catch(e){}ok?r():setTimeout(p,300)};setTimeout(p,400)})}
function station(id,o){o=o||{};kette=kette.then(()=>{const T=lade();if((T.aus&&!o.immer)||T.gesehen[id])return false;return warten(o).then(()=>zeige(id,o))});return kette}
function zeige(id,o){return new Promise(fertig=>{const T=lade();if((T.aus&&!o.immer)||T.gesehen[id])return fertig(false);
 stil();clearTimeout(ZU);const neu=!OV;
 if(neu){OV=document.createElement('div');OV.className='tour-ov';LOCH=document.createElement('div');LOCH.className='tour-loch';
  KARTE=document.createElement('section');KARTE.className='tour-karte rein';KARTE.setAttribute('role','dialog');KARTE.setAttribute('aria-modal','true');KARTE.setAttribute('aria-labelledby','tourT');
  OV.append(LOCH);for(let i=0;i<4;i++){const d=document.createElement('div');d.className='tour-sperre';OV.append(d)}OV.append(KARTE);document.body.appendChild(OV);
  Object.assign(LOCH.style,{left:innerWidth/2+'px',top:innerHeight/2+'px',width:'0px',height:'0px'})}
 else{KARTE.classList.add('rein')}
 ZIEL=o.ziel||null;BODEN=!!o.anBoden;
 const setze=()=>{KARTE.innerHTML='';const t=document.createElement('p');t.className='tour-t';t.id='tourT';t.textContent=o.titel||'';
  const x=document.createElement('p');x.className='tour-x';x.id='tourT';x.textContent=o.text||'';t.removeAttribute('id');
  const reihe=document.createElement('div');reihe.className='tour-reihe';
  const ok=document.createElement('button');ok.className='tour-ok';ok.textContent=o.knopf||'Verstanden';if(ok.textContent!=='Weiter')ok.classList.add('ohne');
  const weg=document.createElement('button');weg.className='tour-weg';weg.textContent='Tour überspringen';
  weg.textContent='Zurück';const sp=document.createElement('span');sp.className='tour-spitze';
  const zk=document.createElement('div');zk.className='tour-kopf';const zuK=document.createElement('button');zuK.className='tour-zu';zuK.setAttribute('aria-label','Tour beenden');
  zuK.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';zk.append(zuK);
  const kopf=o.titel?[t]:[];const normal=()=>{reihe.innerHTML='';x.textContent=o.text||'';reihe.classList.toggle('mitwahl',!!o.wahl);if(o.wahl){o.wahl.forEach(w=>{const b=document.createElement('button');b.className='tour-wahl';b.textContent=w.t;b.addEventListener('click',()=>{try{o.bei&&o.bei(w.v)}catch(_){}s1(false)});reihe.append(b)});reihe.hidden=false;zk.hidden=false;return}if(!(o.aktion&&!o.knopf)){reihe.append(ok);reihe.style.justifyContent='flex-end'}reihe.hidden=!reihe.firstChild;ok.textContent=o.knopf||'Verstanden';ok.classList.toggle('ohne',ok.textContent!=='Weiter');zk.hidden=false};
  const nachfragen=()=>{x.textContent='Tour beenden? Im Profil kannst du sie jederzeit wiederholen.';reihe.innerHTML='';reihe.style.justifyContent='space-between';reihe.hidden=false;weg.textContent='Beenden';ok.textContent='Zurück';ok.classList.add('ohne');reihe.append(weg,ok);zk.hidden=true;FRAGE=true;lage();try{ok.focus({preventScroll:true})}catch(_){}};
  let FRAGE=false;normal();zuK.addEventListener('click',nachfragen);
  if(o.zu===false){zk.style.visibility='hidden';zuK.tabIndex=-1;zuK.setAttribute('aria-hidden','true')}/* V19: ohne X gleich hoch wie die anderen Fenster – Text an derselben Stelle */KARTE.append(zk,...kopf,x,reihe,sp);lage();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{OV.classList.add('da');KARTE.classList.remove('rein')}));
  KARTE.tabIndex=-1;setTimeout(()=>{try{KARTE.focus({preventScroll:true})}catch(e){}},60);
  const t0=Date.now();
  const schluss=(aus)=>{const T2=lade();T2.gesehen[id]=new Date().toISOString();if(aus)T2.aus=true;merke(T2);
   /* V21: „Beenden“ heißt: die Anleitung ist vorbei – wie nach dem letzten Fenster (sonst blieb die erste Emotion für immer im Farbe-zuerst-Modus und der Schlüssel kam nie) */
   if(aus){try{localStorage.setItem('anleitung','4');localStorage.removeItem('tour_wieder')}catch(_){}try{dispatchEvent(new Event('tour-aus'))}catch(_){}}
   if(window.SP)SP.senden('tour',{station:id,aktion:aus?'uebersprungen':'verstanden',dauer_ms:Date.now()-t0,zeit:new Date().toISOString()});
   if(window.haptik)haptik(8);
   KARTE.classList.add('rein');
   /* kommt gleich die nächste Station, bleibt die Dimmung stehen */
   ZU=setTimeout(()=>{if(!OV)return;OV.classList.remove('da');OV.querySelectorAll('.tour-sperre,.tour-weg').forEach(d=>d.style.pointerEvents='none');const alt=OV;OV=LOCH=KARTE=null;ZIEL=null;setTimeout(()=>alt.remove(),380)},aus?0:120);
   fertig(!aus)};
  let zu=false;const s1=a=>{if(zu)return;zu=true;document.removeEventListener('pointerdown',tat,true);schluss(a)};
  const tat=e=>{if(!LOCHR)return;const {left:l,top:t2,width:w,height:h}=LOCHR;if(e.clientX>=l&&e.clientX<=l+w&&e.clientY>=t2&&e.clientY<=t2+h)setTimeout(()=>s1(false),0)};
  if(o.aktion){document.addEventListener('pointerdown',tat,true);OV.querySelectorAll('.tour-sperre').forEach(d=>d.style.pointerEvents='none');
   const wache=setInterval(()=>{if(zu||!OV){clearInterval(wache);return}if(!rechteck(ZIEL)){clearInterval(wache);s1(false)}},300)}
  else OV.querySelectorAll('.tour-sperre').forEach(d=>d.style.pointerEvents='');
  ok.addEventListener('click',()=>{if(FRAGE){FRAGE=false;normal();lage();return}s1(false)});weg.addEventListener('click',()=>{if(FRAGE)return s1(true)});
  KARTE.addEventListener('keydown',e=>{if(e.key==='Escape')s1(false)})};
 if(neu||still)setze();else setTimeout(setze,180)})}

window.Tour={station,
 aktiv:()=>!!OV,
 aus:()=>!!lade().aus,
 gesehen:id=>!!lade().gesehen[id]};
})();
