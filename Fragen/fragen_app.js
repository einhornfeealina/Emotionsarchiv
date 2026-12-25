/* ============================================================
   Fragen in der App (V2: Aussehen wie das Schlüssel-Angebot; Antworten bleiben auch auf dem Gerät für Profil → Beantwortete Fragen)
   Fragen in der App (V1)
   Holt beim Öffnen des Starts die aktiven Fragen aus der Datenbank (Tabelle „fragen“, angelegt auf der Fragen-Seite)
   und zeigt die fällige als Karte in Gegenfarbe.
   · Erinnerung → „Archivieren“ öffnet das Archivieren, der Text steht dort oben.
   · Frage → Antwortarten wie auf der Fragen-Seite gewählt: freier Text, Skala (ohne beschriftete Enden, Start in der Mitte),
     Auswahl (eine oder mehrere), Emotion formen (Name vorgegeben, Gedanken-Feld wie immer – Gedanken bleiben auf dem Gerät).
   · Antworten gehen über die Warteschlange in die Forschungsdatenbank (Typ frage_antwort) – nur mit Einwilligung.
   · Erledigt wird pro Frage und Termin auf dem Gerät gemerkt („fragen_stand“). „Nicht jetzt“ gilt bis zum nächsten Öffnen.
   · Nicht in der allerersten Sitzung und nie über anderen Fenstern (Startanimation, Anleitung, Schlüssel-Angebot).
   Braucht: Speicher V7 (SP.DB, SP.senden, SP.melde, SP.einwilligung). Ziel zum Archivieren: window.FRAGEN_ZIEL.
   ============================================================ */
(function(){
const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const sj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- wann ist eine Frage fällig? ---------- */
function termin(f,jetzt){const z=f.zeitplan||{},erst=new Date(f.erstellt||0);
 if(z.bis){const b=new Date(z.bis+'T23:59:59');if(jetzt>b)return null}
 if(!z.typ||z.typ==='einmal'){const t=z.am?new Date(z.am):erst;return t<=jetzt?t:null}
 const [h,m]=String(z.uhr||'09:00').split(':').map(Number),tag0=new Date(erst);tag0.setHours(0,0,0,0);
 for(let d=0;d<8;d++){const t=new Date(jetzt);t.setDate(t.getDate()-d);t.setHours(h||0,m||0,0,0);
  if(t>jetzt)continue;if(t<tag0)return null;
  if(z.typ==='tage'&&!(z.tage||[]).includes(((t.getDay()+6)%7)+1))continue;
  return t}
 return null}
function faellige(fr,jetzt){const st=lj('fragen_stand',{})||{};let sp=[];try{sp=JSON.parse(sessionStorage.getItem('fragen_spaeter')||'[]')}catch(_){}
 return fr.map(f=>({f,t:termin(f,jetzt)})).filter(x=>x.t&&!(st[x.f.id]&&new Date(st[x.f.id])>=x.t)&&!sp.includes(x.f.id+'|'+x.t.toISOString()))
  .sort((a,b)=>a.t-b.t)}
const erledigt=(f,t)=>{const st=lj('fragen_stand',{})||{};st[f.id]=t.toISOString();sj('fragen_stand',st)};

/* ---------- Aussehen: wie das Schlüssel-Angebot (Blatt von unten, X oben links, Knopf unten rechts) ---------- */
/* nutzt die Klassen des Starts: .angebot .ahead .ringb .aT .arow .bar – hier nur die Antwortfelder */
const CSS=`
.angebot.fq{z-index:31}
.fq-tx{width:100%;min-height:48px;max-height:30vh;padding:var(--s3) 0 var(--s2);border:0;border-bottom:var(--stroke) solid var(--ink);border-radius:0;background:transparent;color:var(--ink);caret-color:var(--ink);font:var(--fw-ui) var(--fs-m)/var(--lh-text) var(--font);resize:none;outline:0;box-sizing:border-box}
.fq-tx::placeholder{color:var(--ink);opacity:1}
.fq-tx:focus-visible{border-bottom-width:2px}
.fq-sk{-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:transparent;cursor:pointer}
.fq-sk::-webkit-slider-runnable-track{height:var(--stroke);background:var(--ink);border-radius:2px}
.fq-sk::-moz-range-track{height:var(--stroke);background:var(--ink);border-radius:2px}
.fq-sk::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:calc(var(--stroke) / 2 - 14px);border-radius:50%;background:var(--ink);border:0}
.fq-sk::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:var(--ink);border:0}
.fq-sk:focus-visible{outline:2px solid var(--ink);outline-offset:4px}
.fq-pls{display:flex;flex-wrap:wrap;gap:var(--s2)}
.fq-pl{height:var(--pill,44px);padding:0 var(--s4);border:0;border-radius:var(--r-pill);box-shadow:inset 0 0 0 var(--stroke) var(--ink);background:transparent;color:var(--ink);font:inherit;font-size:var(--fs-pill,var(--fs-ui));font-weight:var(--fw-display);cursor:pointer}
.fq-pl[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.fq-pl:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.angebot.fq.geht{animation:fqAus .3s ease both}
@keyframes fqAus{to{opacity:0;transform:translateY(24px)}}
@media (hover:hover){.fq-pl{transition:transform var(--hover-dur) var(--hover-ease)}.fq-pl:hover{transform:scale(var(--hover-scale))}}
@media (prefers-reduced-motion:reduce){.angebot.fq.geht{animation:none}}`;
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

function zu(ov){ov.classList.add('geht');setTimeout(()=>ov.remove(),300)}
function archivieren(f,t,name){try{sessionStorage.setItem('frage_offen',JSON.stringify({id:f.id,termin:t.toISOString(),text:f.text,art:f.art,name:name||null}))}catch(_){}
 const z=window.FRAGEN_ZIEL||'../index.html?zu=schluessel';location.href=z+(z.includes('?')?'&':'?')+'frage=1'}
/* beantwortete Fragen bleiben auch auf dem Gerät (Profil → Beantwortete Fragen) */
function merke(d){const a=lj('frage_antworten',[])||[];a.push(Object.assign({id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),beantwortet:new Date().toISOString()},d));sj('frage_antworten',a)}

function zeige(x){const {f,t}=x,a=f.antworten||{},fr=f.art==='frage';
 if(!document.getElementById('fqCss')){const s=document.createElement('style');s.id='fqCss';s.textContent=CSS;document.head.append(s)}
 const ov=document.createElement('section');ov.className='angebot fq';ov.setAttribute('role','dialog');ov.setAttribute('aria-labelledby','fqT');
 const op=(a.auswahl&&a.auswahl.optionen)||[];
 ov.innerHTML=`<header class="ahead"><button type="button" class="ringb fq-zu" aria-label="Nicht jetzt">${X}</button></header>
  <p class="aT" id="fqT">${esc(f.text)}</p>
  ${fr&&a.text?'<textarea class="fq-tx" rows="2" maxlength="2000" placeholder="Deine Antwort" aria-label="Deine Antwort"></textarea>':''}
  ${fr&&a.skala?'<input class="fq-sk" type="range" min="0" max="1000" value="500" aria-label="Skala">':''}
  ${fr&&op.length?`<div class="fq-pls" role="group" aria-label="Antworten">${op.map(o=>`<button type="button" class="fq-pl" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`:''}
  <div class="arow"><button type="button" class="bar fq-ok">${!fr?'Archivieren':a.emotion?'Formen':'Senden'}</button></div>`;
 document.body.append(ov);
 const ok=ov.querySelector('.fq-ok'),tx=ov.querySelector('.fq-tx'),sk=ov.querySelector('.fq-sk');let bewegt=false;
 const wahl=()=>[...ov.querySelectorAll('.fq-pl[aria-pressed=true]')].map(b=>b.textContent);
 const pruefe=()=>{if(!fr||a.emotion){ok.disabled=false;return}ok.disabled=!((tx&&tx.value.trim())||(sk&&bewegt)||wahl().length)};
 if(tx){tx.addEventListener('input',()=>{tx.style.height='auto';tx.style.height=tx.scrollHeight+'px';pruefe()})}
 if(sk)sk.addEventListener('input',()=>{bewegt=true;pruefe()});
 ov.querySelectorAll('.fq-pl').forEach(b=>b.addEventListener('click',()=>{const an=b.getAttribute('aria-pressed')!=='true';
  if(!(a.auswahl&&a.auswahl.mehrfach))ov.querySelectorAll('.fq-pl').forEach(x=>x.setAttribute('aria-pressed','false'));
  b.setAttribute('aria-pressed',String(an));if(window.haptik)haptik(8);pruefe()}));
 pruefe();
 SP.melde('frage_gezeigt',{frage_id:f.id,termin:t.toISOString(),art:f.art,frage_text:f.text});
 const spaeter=()=>{let sp=[];try{sp=JSON.parse(sessionStorage.getItem('fragen_spaeter')||'[]')}catch(_){}
  sp.push(f.id+'|'+t.toISOString());try{sessionStorage.setItem('fragen_spaeter',JSON.stringify(sp))}catch(_){}
  SP.melde('frage_spaeter',{frage_id:f.id,termin:t.toISOString(),art:f.art,frage_text:f.text});zu(ov)};
 ov.querySelector('.fq-zu').addEventListener('click',spaeter);
 const esc_=e=>{if(e.key==='Escape'&&document.body.contains(ov)){removeEventListener('keydown',esc_);spaeter()}};addEventListener('keydown',esc_);
 ok.addEventListener('click',()=>{if(ok.disabled)return;ok.disabled=true;erledigt(f,t);
  if(!fr){SP.melde('erinnerung_geoeffnet',{frage_id:f.id,termin:t.toISOString(),frage_text:f.text});return archivieren(f,t,null)}
  const d={frage_id:f.id,termin:t.toISOString(),frage_text:f.text,antwortarten:Object.keys(a),emotion_folgt:!!a.emotion};
  if(tx&&tx.value.trim())d.text=tx.value.trim();
  if(sk&&bewegt)d.skala=Math.round(+sk.value)/1000;
  if(op.length&&wahl().length)d.auswahl=wahl();
  if(d.text||d.skala!=null||d.auswahl)SP.senden('frage_antwort',d);
  merke({frage_id:d.frage_id,termin:d.termin,frage_text:d.frage_text,text:d.text,skala:d.skala,auswahl:d.auswahl,emotion_folgt:d.emotion_folgt});
  if(a.emotion)return archivieren(f,t,a.emotion.name);
  ov.querySelector('.fq-ok').closest('.arow').remove();ov.querySelectorAll('.fq-tx,.fq-sk,.fq-pls').forEach(e=>e.remove());ov.querySelector('.aT').textContent='Danke.';setTimeout(()=>zu(ov),1200)});
 setTimeout(()=>{(tx||ok).focus({preventScroll:true})},450)}

/* ---------- Start: warten, bis nichts anderes offen ist ---------- */
function frei(){const H=document.documentElement;if(H.classList.contains('intro')||H.classList.contains('introaus'))return false;
 if(document.querySelector('.angebot.fq'))return false;
 return ![...document.querySelectorAll('[role=dialog],[role=alertdialog],.tour')].some(e=>{if(e.hidden||e.closest('[hidden]'))return false;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0})}
async function los(){
 if(!window.SP||!SP.DB||!SP.DB.url||!SP.einwilligung())return;
 if(sessionStorage.getItem('erste_sitzung'))return;/* nicht beim allerersten Öffnen */
 if(!navigator.onLine)return;
 let fr;try{const r=await fetch(SP.DB.url.replace(/\/$/,'')+'/rest/v1/fragen?select=id,art,text,antworten,zeitplan,erstellt&aktiv=eq.true',{headers:{apikey:SP.DB.key,Authorization:'Bearer '+SP.DB.key}});
  if(!r.ok)return;fr=await r.json()}catch(_){return}
 const f=faellige(fr||[],new Date());if(!f.length)return;
 let n=0;const warte=()=>{if(frei())return setTimeout(()=>{if(frei())zeige(f[0]);else warte()},700);if(++n<90)setTimeout(warte,1000)};warte()}
if(document.readyState==='complete')setTimeout(los,600);else addEventListener('load',()=>setTimeout(los,600),{once:true});
window.Fragen={termin,faellige,VERSION:'fragen_app_V2'};
})();
