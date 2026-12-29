/* SPEICHER V9: Ortsname direkt über api-bdc.io (die alte Adresse api.bigdatacloud.net leitet seit Dezember 2026 nur noch dorthin weiter). */
/* Speicher V6: Datenbank eingetragen (Supabase, West EU/Irland, öffentlicher publishable-Schlüssel – darf nur einfügen). Senden ohne „Doppelte ignorieren“ (das bräuchte ein Leserecht für die App) – kommt ein Eintrag doppelt, meldet die Datenbank 409 und er gilt als erledigt. Studienstart vorerst 2026-12-23T20:15:00+01:00 zum Testen; danach Testdaten löschen und echten Start eintragen. */
/* Speicher V5: Einladungen messbar – jedes Gerät hat einen zufälligen Einladecode (nicht das Pseudonym); ein Einladungslink trägt ihn als ?von=…; wer darüber kommt, merkt sich, von wem. Einmal nach der Einwilligung geht „herkunft“ an die Datenbank (eigener Code, eingeladen von). SP.melde(aktion, daten) für Ereignisse der App (z. B. Wochenrückblick). */
/* Speicher V4: Studienstart – Einträge von vor dem Start (Testdaten) werden nie gesendet, sondern aus der Warteschlange genommen. Ohne eingetragenen Start wird gar nichts gesendet. */
/* Speicher V3: echte UUID auch auf älteren Geräten; ein abgelehnter Eintrag blockiert die Warteschlange nicht mehr; Nachschicken jede Minute und beim Zurückkehren in die App; bei vollem Speicher wird Platz geschaffen. */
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
const DB={url:'https://azvdnnfaxyvilvdylsmu.supabase.co',key:'sb_publishable_B7yfMt2VggPcVRtKMBFXeg_gIobvJLp',tabelle:'eintraege',start:'2026-12-23T20:15:00+01:00'};  /* ← hier später eintragen (öffentlicher anon-Schlüssel); start = Studienbeginn, z. B. '2027-01-15T00:00:00+01:00' */
const EINWILLIGUNG_VERSION='E3';/* V8: E3 – Gedanken zu einer Emotion, die als Antwort auf eine Frage geformt wird, gehen mit der Antwort an die Forschung *//* V7: E2 – Antworten auf Fragen der App (Baustein Fragen) sind neu im Datenschutz; alle werden einmal neu gefragt */
const KONTEXT_MAX_MS=30*60e3;                         /* Ort/Wetter höchstens 30 min wiederverwenden */
const RUNDEN=100;                                     /* 2 Nachkommastellen ≈ 1 km */

const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const sj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
/* V3: immer eine echte UUID – die Datenbank verlangt sie; ältere Safari-Versionen haben kein randomUUID */
const uid=()=>{try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}
 const b=new Uint8Array(16);try{crypto.getRandomValues(b)}catch(e){for(let i=0;i<16;i++)b[i]=Math.random()*256|0}
 b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`};
const istUUID=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x||'');

/* ---------- Einwilligung ---------- */
function einwilligung(){const e=lj('einwilligung',null);return e&&e.version===EINWILLIGUNG_VERSION&&e.ja?e:null}
function einwilligen(ort){const e={version:EINWILLIGUNG_VERSION,ja:true,ort_wetter:!!ort,zeit:new Date().toISOString()};
 sj('einwilligung',e);senden('einwilligung',e);herkunft();if(ort)kontext(true);return e}
function ortErlaubt(){const e=einwilligung();return !!(e&&e.ort_wetter)}

/* ---------- Pseudonym ---------- */
function teilnehmer(){let t=null;try{t=localStorage.getItem('teilnehmer')}catch(e){}
 if(!t){t=uid();try{localStorage.setItem('teilnehmer',t)}catch(e){}}return t}

/* ---------- V5: Einladungen ---------- */
function einladecode(){let c=null;try{c=localStorage.getItem('einladecode')}catch(e){}
 if(!c){c=uid().replace(/-/g,'').slice(0,10);try{localStorage.setItem('einladecode',c)}catch(e){}}return c}
(function(){try{const v=new URLSearchParams(location.search).get('von');
 if(v&&/^[0-9a-f]{6,16}$/i.test(v)&&!localStorage.getItem('eingeladen_von')&&v!==localStorage.getItem('einladecode'))localStorage.setItem('eingeladen_von',v)}catch(e){}})();
function herkunft(){try{if(localStorage.getItem('herkunft_gesendet')==='1')return}catch(e){return}
 senden('herkunft',{einladecode:einladecode(),eingeladen_von:(function(){try{return localStorage.getItem('eingeladen_von')}catch(e){return null}})(),zeit:new Date().toISOString()});
 try{localStorage.setItem('herkunft_gesendet','1')}catch(e){}}
/* V5: kleine Ereignisse der App (nur wenn eingewilligt) */
function melde(aktion,daten){senden('app_ereignis',Object.assign({aktion,zeit:new Date().toISOString(),seite:location.pathname.split('/').pop()},daten||{}))}

/* ---------- Warteschlange → Datenbank ---------- */
let laeuft=false;
function senden(typ,daten,bezug){if(!einwilligung()&&typ!=='einwilligung')return;
 const q=lj('warteschlange',[]);q.push({id:uid(),teilnehmer:teilnehmer(),typ,bezug:bezug||(daten&&daten.id)||null,erstellt:new Date().toISOString(),daten});
 if(!sj('warteschlange',q)){platz();if(!sj('warteschlange',q))FEHLER.push({zeit:new Date().toISOString(),art:'speicher_voll',typ})}/* V3: Speicher voll → erst Platz schaffen */
 nachschicken()}
/* V3: Platz schaffen – der ausführliche Regler-Verlauf wird bei schon gesendeten Einträgen auf dem Handy gelöscht (er ist in der Datenbank) */
const FEHLER=[];
function platz(){const wart=new Set(lj('warteschlange',[]).map(x=>x.bezug));['emotionen','schluessel'].forEach(k=>{const a=lj(k,[]);let n=0;
 a.forEach(r=>{if(r&&r.verlauf&&!wart.has(r.id)){delete r.verlauf;n++}});if(n)sj(k,a)})}
const post=pack=>fetch(DB.url.replace(/\/$/,'')+'/rest/v1/'+DB.tabelle,{method:'POST',
   headers:{apikey:DB.key,Authorization:'Bearer '+DB.key,'Content-Type':'application/json',Prefer:'return=minimal'},
   body:JSON.stringify(pack)});
const raus=ids=>sj('warteschlange',lj('warteschlange',[]).filter(x=>!ids.has(x.id)));
/* V3: Ein fehlerhafter Eintrag blockiert nicht mehr alle anderen. Lehnt die Datenbank ein Paket ab (4xx, kein Netz-/Rechte-Problem),
   wird einzeln gesendet; was einzeln abgelehnt wird, wandert in „warteschlange_fehler“ (bleibt auf dem Handy, für die Forschungsseite sichtbar). */
/* V4: alles von vor dem Studienstart ist Testmaterial und bleibt nur auf dem Handy */
const STARTMS=Date.parse(DB.start);
function vorStart(){if(isNaN(STARTMS))return;const q=lj('warteschlange',[]),n=q.filter(x=>Date.parse(x.erstellt)>=STARTMS);if(n.length!==q.length)sj('warteschlange',n)}
async function nachschicken(){if(laeuft||!DB.url||!DB.key||isNaN(STARTMS)||!navigator.onLine)return;vorStart();let q=lj('warteschlange',[]);if(!q.length)return;
 laeuft=true;
 try{q.forEach(x=>{if(!istUUID(x.id))x.id=uid()});sj('warteschlange',q);const pack=q.slice(0,20);const r=await post(pack);
  if(r.ok){const ids=new Set(pack.map(x=>x.id));raus(ids);laeuft=false;/* V5: was während des Sendens dazukam, gleich hinterher */if(lj('warteschlange',[]).some(x=>!ids.has(x.id)))setTimeout(nachschicken,300);return}
  if(r.status>=400&&r.status<500&&![401,403,408,429].includes(r.status)){const ok=new Set(),kaputt=[];
   for(const x of pack){try{const e=await post([x]);if(e.ok||e.status===409)ok.add(x.id);/* V6: 409 = schon in der Datenbank → erledigt */else if(e.status>=400&&e.status<500&&![401,403,408,429].includes(e.status)){kaputt.push(Object.assign({},x,{fehler:e.status}));ok.add(x.id)}}catch(_){}}
   if(kaputt.length)sj('warteschlange_fehler',lj('warteschlange_fehler',[]).concat(kaputt).slice(-200));raus(ok);laeuft=false;if(ok.size)setTimeout(nachschicken,500);return}
 }catch(e){}
 laeuft=false}
/* V3: auch während die App offen ist regelmäßig nachschicken (z. B. wenn der Server kurz weg war) */
setInterval(()=>{if(document.visibilityState==='visible')nachschicken()},60e3);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nachschicken()});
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
async function ortsname(o){try{const r=await fetch(`https://api-bdc.io/data/reverse-geocode-client?latitude=${o.lat}&longitude=${o.lon}&localityLanguage=de`);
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

window.SP={einwilligung,einwilligen,ortErlaubt,teilnehmer,einladecode,melde,senden,nachschicken,offen,kontext,schnappschuss,nachtragen,aktuell,WMO,platz,FEHLER,DB:{url:DB.url,key:DB.key}/* V7: für den Baustein Fragen (öffentliche Adresse und öffentlicher Schlüssel) */,VERSION:'speicher_V9'};
if(einwilligung())herkunft();
if(einwilligung()&&ortErlaubt())kontext();
/* V2: Wurde eine Seite verlassen, bevor Ort und Wetter da waren, blieb der Eintrag ohne Ort. Jetzt wird beim nächsten Öffnen
   jeder Eintrag der letzten 3 Stunden ergänzt, dessen Ort noch „läuft“. */
(function(){if(!ortErlaubt())return;const grenze=Date.now()-3*36e5,offen=r=>r&&r.kontext&&r.kontext.ort&&r.kontext.ort.status==='laeuft'&&Date.parse(r.gespeichert)>grenze;
 ['emotionen','schluessel'].forEach(sk=>{if(!lj(sk,[]).some(offen))return;
  kontext().then(k=>{if(!k||!k.ort||k.ort.status==='laeuft')return;const a=lj(sk,[]);
   a.forEach(r=>{if(!offen(r))return;r.kontext.ort=k.ort;r.kontext.wetter=k.wetter;senden('nachtrag_kontext',{id:r.id,ort:k.ort,wetter:k.wetter},r.id)});sj(sk,a)})})})();
})();
