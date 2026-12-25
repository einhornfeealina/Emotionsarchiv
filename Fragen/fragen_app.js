/* ============================================================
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

/* ---------- Aussehen: Karte in Gegenfarbe, oben bündig ---------- */
const CSS=`
.fq-ov{position:fixed;inset:0;z-index:60;display:flex;justify-content:center;align-items:flex-start;padding:calc(env(safe-area-inset-top) + var(--s8,48px)) var(--margin) var(--s6);background:var(--overlay,rgba(0,0,0,.35));overflow-y:auto;animation:fqEin .45s cubic-bezier(.2,.7,.2,1) both}
.fq-k{width:100%;max-width:560px;display:grid;gap:var(--s5);padding:var(--s5);border-radius:var(--r-m,20px);background:var(--ink);color:var(--bg);box-sizing:border-box}
.fq-t{margin:0;font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l);overflow-wrap:anywhere}
.fq-tx{width:100%;min-height:48px;max-height:30vh;padding:var(--s3) 0 var(--s2);border:0;border-bottom:var(--stroke) solid var(--bg);border-radius:0;background:transparent;color:var(--bg);caret-color:var(--bg);font:var(--fw-ui) var(--fs-m)/var(--lh-text) var(--font);resize:none;outline:0;box-sizing:border-box}
.fq-tx::placeholder{color:var(--bg);opacity:1}
.fq-tx:focus-visible{border-bottom-width:2px}
.fq-sk{-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:transparent;cursor:pointer}
.fq-sk::-webkit-slider-runnable-track{height:var(--stroke);background:var(--bg);border-radius:2px}
.fq-sk::-moz-range-track{height:var(--stroke);background:var(--bg);border-radius:2px}
.fq-sk::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:calc(var(--stroke) / 2 - 14px);border-radius:50%;background:var(--bg);border:0}
.fq-sk::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:var(--bg);border:0}
.fq-sk:focus-visible{outline:2px solid var(--bg);outline-offset:4px}
.fq-pls{display:flex;flex-wrap:wrap;gap:var(--s2)}
.fq-pl{height:var(--pill,44px);padding:0 var(--s4);border:0;border-radius:var(--r-pill);box-shadow:inset 0 0 0 var(--stroke) var(--bg);background:transparent;color:var(--bg);font:inherit;font-size:var(--fs-pill,var(--fs-ui));font-weight:var(--fw-display);cursor:pointer}
.fq-pl[aria-pressed=true]{background:var(--bg);color:var(--ink)}
.fq-r{display:flex;align-items:center;justify-content:space-between;gap:var(--s3);margin-top:var(--s2)}
.fq-lk{padding:var(--s2) 0;border:0;background:transparent;color:var(--bg);font:inherit;font-size:var(--fs-ui);font-weight:var(--fw-display);cursor:pointer}
.fq-ok{height:var(--pill,44px);padding:0 var(--s5);border:0;border-radius:var(--r-pill);background:var(--bg);color:var(--ink);font:inherit;font-size:var(--fs-ui);font-weight:var(--fw-display);cursor:pointer}
.fq-ok:disabled{background:transparent;color:var(--bg);box-shadow:inset 0 0 0 var(--stroke) var(--bg);cursor:default}
.fq-pl:focus-visible,.fq-ok:focus-visible,.fq-lk:focus-visible{outline:2px solid var(--bg);outline-offset:3px}
.fq-ov.geht{animation:fqAus .3s ease both}
@keyframes fqEin{from{opacity:0;transform:translateY(12px)}}
@keyframes fqAus{to{opacity:0}}
@media (hover:hover){.fq-pl,.fq-ok:not(:disabled),.fq-lk{transition:transform var(--hover-dur) var(--hover-ease)}.fq-pl:hover,.fq-ok:not(:disabled):hover,.fq-lk:hover{transform:scale(var(--hover-scale))}}
@media (prefers-reduced-motion:reduce){.fq-ov,.fq-ov.geht{animation:none}}`;

function zu(ov){ov.classList.add('geht');setTimeout(()=>ov.remove(),300)}
function archivieren(f,t,name){try{sessionStorage.setItem('frage_offen',JSON.stringify({id:f.id,termin:t.toISOString(),text:f.text,art:f.art,name:name||null}))}catch(_){}
 const z=window.FRAGEN_ZIEL||'../index.html?zu=schluessel';location.href=z+(z.includes('?')?'&':'?')+'frage=1'}

function zeige(x){const {f,t}=x,a=f.antworten||{},fr=f.art==='frage';
 if(!document.getElementById('fqCss')){const s=document.createElement('style');s.id='fqCss';s.textContent=CSS;document.head.append(s)}
 const ov=document.createElement('div');ov.className='fq-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','fqT');
 const op=(a.auswahl&&a.auswahl.optionen)||[];
 ov.innerHTML=`<div class="fq-k"><p class="fq-t" id="fqT">${esc(f.text)}</p>
  ${fr&&a.text?'<textarea class="fq-tx" rows="2" maxlength="2000" placeholder="Deine Antwort" aria-label="Deine Antwort"></textarea>':''}
  ${fr&&a.skala?'<input class="fq-sk" type="range" min="0" max="1000" value="500" aria-label="Skala">':''}
  ${fr&&op.length?`<div class="fq-pls" role="group" aria-label="Antworten">${op.map(o=>`<button type="button" class="fq-pl" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`:''}
  <div class="fq-r"><button type="button" class="fq-lk">Nicht jetzt</button><button type="button" class="fq-ok">${!fr?'Archivieren':a.emotion?'Weiter':'Senden'}</button></div></div>`;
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
 ov.querySelector('.fq-lk').addEventListener('click',()=>{let sp=[];try{sp=JSON.parse(sessionStorage.getItem('fragen_spaeter')||'[]')}catch(_){}
  sp.push(f.id+'|'+t.toISOString());try{sessionStorage.setItem('fragen_spaeter',JSON.stringify(sp))}catch(_){}
  SP.melde('frage_spaeter',{frage_id:f.id,termin:t.toISOString(),art:f.art,frage_text:f.text});zu(ov)});
 ok.addEventListener('click',()=>{if(ok.disabled)return;ok.disabled=true;erledigt(f,t);
  if(!fr){SP.melde('erinnerung_geoeffnet',{frage_id:f.id,termin:t.toISOString(),frage_text:f.text});return archivieren(f,t,null)}
  const d={frage_id:f.id,termin:t.toISOString(),frage_text:f.text,antwortarten:Object.keys(a),emotion_folgt:!!a.emotion};
  if(tx&&tx.value.trim())d.text=tx.value.trim();
  if(sk&&bewegt)d.skala=Math.round(+sk.value)/1000;
  if(op.length&&wahl().length)d.auswahl=wahl();
  if(d.text||d.skala!=null||d.auswahl)SP.senden('frage_antwort',d);
  if(a.emotion)return archivieren(f,t,a.emotion.name);
  ov.querySelector('.fq-k').innerHTML='<p class="fq-t">Danke.</p>';setTimeout(()=>zu(ov),1100)});
 setTimeout(()=>{(tx||ok).focus({preventScroll:true})},450)}

/* ---------- Start: warten, bis nichts anderes offen ist ---------- */
function frei(){const H=document.documentElement;if(H.classList.contains('intro')||H.classList.contains('introaus'))return false;
 if(document.querySelector('.fq-ov'))return false;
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
window.Fragen={termin,faellige,VERSION:'fragen_app_V1'};
})();
