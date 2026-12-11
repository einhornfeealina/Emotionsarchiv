/* Speicher V2: Ort und Wetter werden auch dann noch ergänzt, wenn die Seite beim Speichern zu früh verlassen wurde. */
/* ============================================================
   SPEICHER V1 – gemeinsamer Baustein für alle Seiten
   1. Einwilligung (Datenschutz) – ohne sie wird nichts archiviert und nichts gesendet.
   2. Pseudonym je Gerät (zufällig, kein Name, kein Konto).
   3. Warteschlange zur Forschungsdatenbank: jeder Eintrag wird zuerst auf dem Handy gespeichert
      und dann gesendet. Ohne Netz oder ohne eingetragene Datenbank bleibt er in der Warteschlange
      und wird beim nächsten Öffnen nachgeschickt. Es geht nichts verloren.
   4. Kontext: Datum/Uhrzeit, ungefährer Ort (auf ca. 1 km gerundet) und Wetter – automatisch,
      nur wenn bei der Einwilligung erlaubt. Wird schon beim Öffnen geholt, damit Archivieren nie wartet.
   Datenbank: Supabase (Postgres), Tabelle „eintraege“, nur Einfügen erlaubt (siehe Dokumentation).
   Solange URL und Schlüssel unten leer sind, sammelt die Warteschlange nur.
   ============================================================ */
(function(){
const DB={url:'',key:'',tabelle:'eintraege'};        /* ← hier später eintragen (öffentlicher anon-Schlüssel) */
const EINWILLIGUNG_VERSION='E1';
const KONTEXT_MAX_MS=30*60e3;                         /* Ort/Wetter höchstens 30 min wiederverwenden */
const RUNDEN=100;                                     /* 2 Nachkommastellen ≈ 1 km */

const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const sj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const uid=()=>{try{return crypto.randomUUID()}catch(e){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2)}};

/* ---------- Einwilligung ---------- */
function einwilligung(){const e=lj('einwilligung',null);return e&&e.version===EINWILLIGUNG_VERSION&&e.ja?e:null}
function einwilligen(ort){const e={version:EINWILLIGUNG_VERSION,ja:true,ort_wetter:!!ort,zeit:new Date().toISOString()};
 sj('einwilligung',e);senden('einwilligung',e);if(ort)kontext(true);return e}
function ortErlaubt(){const e=einwilligung();return !!(e&&e.ort_wetter)}

/* ---------- Pseudonym ---------- */
function teilnehmer(){let t=null;try{t=localStorage.getItem('teilnehmer')}catch(e){}
 if(!t){t=uid();try{localStorage.setItem('teilnehmer',t)}catch(e){}}return t}

/* ---------- Warteschlange → Datenbank ---------- */
let laeuft=false;
function senden(typ,daten,bezug){if(!einwilligung()&&typ!=='einwilligung')return;
 const q=lj('warteschlange',[]);q.push({id:uid(),teilnehmer:teilnehmer(),typ,bezug:bezug||(daten&&daten.id)||null,erstellt:new Date().toISOString(),daten});
 sj('warteschlange',q);nachschicken()}
async function nachschicken(){if(laeuft||!DB.url||!DB.key||!navigator.onLine)return;const q=lj('warteschlange',[]);if(!q.length)return;
 laeuft=true;const pack=q.slice(0,20);
 try{const r=await fetch(DB.url.replace(/\/$/,'')+'/rest/v1/'+DB.tabelle,{method:'POST',
   headers:{apikey:DB.key,Authorization:'Bearer '+DB.key,'Content-Type':'application/json',Prefer:'return=minimal,resolution=ignore-duplicates'},
   body:JSON.stringify(pack)});
  if(r.ok){const ids=new Set(pack.map(x=>x.id));sj('warteschlange',lj('warteschlange',[]).filter(x=>!ids.has(x.id)));laeuft=false;if(pack.length===20)nachschicken();return}
 }catch(e){}
 laeuft=false}
function offen(){return lj('warteschlange',[]).length}
addEventListener('online',nachschicken);
if(einwilligung())setTimeout(nachschicken,800);

/* ---------- Kontext: Datum, Ort, Wetter ---------- */
const WMO={0:'klar',1:'überwiegend klar',2:'teils bewölkt',3:'bedeckt',45:'Nebel',48:'Nebel mit Reif',51:'leichter Nieselregen',53:'Nieselregen',55:'starker Nieselregen',
 56:'gefrierender Nieselregen',57:'gefrierender Nieselregen',61:'leichter Regen',63:'Regen',65:'starker Regen',66:'gefrierender Regen',67:'gefrierender Regen',
 71:'leichter Schneefall',73:'Schneefall',75:'starker Schneefall',77:'Schneegriesel',80:'leichte Regenschauer',81:'Regenschauer',82:'heftige Regenschauer',
 85:'Schneeschauer',86:'starke Schneeschauer',95:'Gewitter',96:'Gewitter mit Hagel',99:'Gewitter mit Hagel'};
function zeitJetzt(){const d=new Date(),o=-d.getTimezoneOffset(),p=n=>String(Math.floor(Math.abs(n))).padStart(2,'0');
 const lokal=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${o<0?'-':'+'}${p(o/60)}:${p(o%60)}`;
 let tz=null;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}return{lokale_zeit:lokal,zeitzone:tz}}
let K=null,kP=null;
try{const c=JSON.parse(sessionStorage.getItem('kontext'));if(c&&Date.now()-c.geholt<KONTEXT_MAX_MS&&c.ort&&c.ort.status==='ok')K=c}catch(e){}
function merken(){try{sessionStorage.setItem('kontext',JSON.stringify(K))}catch(e){}}
function ort(){return new Promise(res=>{if(!navigator.geolocation)return res({status:'nicht_verfuegbar'});
 navigator.geolocation.getCurrentPosition(p=>res({status:'ok',lat:Math.round(p.coords.latitude*RUNDEN)/RUNDEN,lon:Math.round(p.coords.longitude*RUNDEN)/RUNDEN,gerundet_km:1}),
  e=>res({status:e.code===1?'abgelehnt':'fehler'}),{enableHighAccuracy:false,maximumAge:KONTEXT_MAX_MS,timeout:15000})})}
async function ortsname(o){try{const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${o.lat}&longitude=${o.lon}&localityLanguage=de`);
 const j=await r.json();return{name:j.city||j.locality||null,region:j.principalSubdivision||null,land:j.countryName||null}}catch(e){return{name:null}}}
async function wetter(o){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${o.lat}&longitude=${o.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,cloud_cover,wind_speed_10m,weather_code,is_day&timezone=auto`);
 const c=(await r.json()).current;if(!c)throw 0;
 return{status:'ok',temperatur:c.temperature_2m,gefuehlt:c.apparent_temperature,feuchte:c.relative_humidity_2m,niederschlag:c.precipitation,bewoelkung:c.cloud_cover,wind:c.wind_speed_10m,code:c.weather_code,text:WMO[c.weather_code]||null,tag:!!c.is_day,gemessen:c.time}}
 catch(e){return{status:'fehler'}}}
function kontext(neu){if(!ortErlaubt())return Promise.resolve(null);if(K&&!neu)return Promise.resolve(K);if(kP)return kP;
 K={geholt:Date.now(),ort:{status:'laeuft'},wetter:{status:'laeuft'}};
 kP=(async()=>{const o=await ort();if(o.status==='ok'){const [n,w]=await Promise.all([ortsname(o),wetter(o)]);K={geholt:Date.now(),ort:Object.assign(o,n),wetter:w}}
  else K={geholt:Date.now(),ort:o,wetter:{status:'kein_ort'}};
  merken();kP=null;dispatchEvent(new CustomEvent('kontext',{detail:K}));return K})();return kP}
/* Schnappschuss für einen Eintrag – wartet nie. Läuft Ort/Wetter noch, wird es nachgetragen (siehe nachtragen). */
function schnappschuss(){const z=zeitJetzt();if(!ortErlaubt())return Object.assign(z,{ort:{status:'aus'},wetter:{status:'aus'}});
 if(!K)kontext();return Object.assign(z,{ort:K?K.ort:{status:'laeuft'},wetter:K?K.wetter:{status:'laeuft'}})}
/* Eintrag fertig, Ort/Wetter kamen erst danach → im Handy-Speicher ergänzen und als Nachtrag senden */
function nachtragen(speicherKey,id){if(!ortErlaubt()||(K&&K.ort.status!=='laeuft'))return;
 kontext().then(k=>{if(!k)return;const a=lj(speicherKey,[]),r=a.find(x=>x.id===id);if(!r||!r.kontext)return;
  r.kontext.ort=k.ort;r.kontext.wetter=k.wetter;sj(speicherKey,a);senden('nachtrag_kontext',{id,ort:k.ort,wetter:k.wetter},id)})}
function aktuell(){return K}

window.SP={einwilligung,einwilligen,ortErlaubt,teilnehmer,senden,nachschicken,offen,kontext,schnappschuss,nachtragen,aktuell,WMO,VERSION:'speicher_V2'};
if(einwilligung()&&ortErlaubt())kontext();
/* V2: Wurde eine Seite verlassen, bevor Ort und Wetter da waren, blieb der Eintrag ohne Ort. Jetzt wird beim nächsten Öffnen
   jeder Eintrag der letzten 3 Stunden ergänzt, dessen Ort noch „läuft“. */
(function(){if(!ortErlaubt())return;const grenze=Date.now()-3*36e5,offen=r=>r&&r.kontext&&r.kontext.ort&&r.kontext.ort.status==='laeuft'&&Date.parse(r.gespeichert)>grenze;
 ['emotionen','schluessel'].forEach(sk=>{if(!lj(sk,[]).some(offen))return;
  kontext().then(k=>{if(!k||!k.ort||k.ort.status==='laeuft')return;const a=lj(sk,[]);
   a.forEach(r=>{if(!offen(r))return;r.kontext.ort=k.ort;r.kontext.wetter=k.wetter;senden('nachtrag_kontext',{id:r.id,ort:k.ort,wetter:k.wetter},r.id)});sj(sk,a)})})})();
})();
