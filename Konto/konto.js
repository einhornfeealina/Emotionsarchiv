/* KONTO V8: „vernetzt seit“ schließt Emotionen ein, die bis zu 60 Minuten vor dem Vernetzen archiviert wurden (archivieren → anmelden → die Emotion ist da). */
/* KONTO V7: Nach dem Anmelden gilt „vernetzt seit“ ab jetzt, wenn man vorher nicht vernetzt war – ältere Emotionen werden nicht nachträglich geteilt. */
/* Konto V5 – ohne eigenes Foto wird das Formbild (wie im Profil) als Profilbild geteilt.
   Konto V4 – eigene Emotionen im Feed, stilles Zeichen „bei dir“.
   · lesen() liefert jetzt auch die eigenen geteilten Emotionen und das eigene Profil (im Feed als „du“).
   · lesen().reaktionen: eigene Zeichen und die Zeichen bei den eigenen Emotionen (Tabelle netz_reaktion, SQL V3); reaktionAn=false, solange die Tabelle fehlt.
   · zeichen(emotionId, an) setzt oder nimmt das eigene Zeichen zurück.
   Konto V3 – Netzwerk-Konto mit E-Mail und Passwort (Supabase).
   · V3: Passwort vergessen. vergessen(email) schickt einen Link zum Zurücksetzen (verrät nicht, ob es das Konto gibt).
     Kommt man über diesen Link zurück (#…type=recovery), meldet ausLink() {ok, neuesPasswort:true}; die Anmeldung aus dem Link bleibt nur im Arbeitsspeicher,
     bis neuesPasswort(pw) das Passwort gesetzt hat. Erst dann ist man angemeldet (oder, mit {merken:false}, nur das Passwort geändert – für einen fremden Browser).
   · V2: Wer sich vernetzt, legt gleich ein Konto an: Nutzername → E-Mail + Passwort → Link in der E-Mail bestätigen. Kein unsichtbares Konto mehr.
     Damit kommt man auf jedem Gerät wieder ins Netzwerk. Die Anmeldung bleibt auf dem Handy gespeichert („netz_konto“).
   · Nutzername wird vorab geprüft (nutzername_frei), „Nicht mehr vernetzen“ löscht das ganze Konto samt E-Mail (netz_konto_loeschen).
   · In der Datenbank liegen nur: E-Mail (nur für die Anmeldung), Nutzername, kleines Profilbild und die Emotionen ab dem Vernetzen (Name, Datum, Bild – ohne Ort, Wetter, Herzschlag, Gedanken).
   · Getrennt von der Forschung: das Konto kennt die Forschungs-Kennung nicht.
   window.Netz = { an, sitzung, abgleich, lesen, suchen, anfragen, bestaetigen, loesen, kontoInfo, nutzernameFrei, registrieren, nochmalSenden, ausLink, anmelden, vergessen, neuesPasswort, verlassen, abmelden } */
(function(){
const URL_='https://azvdnnfaxyvilvdylsmu.supabase.co',KEY='sb_publishable_B7yfMt2VggPcVRtKMBFXeg_gIobvJLp';/* öffentlich – wie im Speicher */
const lj=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},sj=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const profil=()=>lj('profil',{})||{};
const an=()=>!!(URL_&&KEY);
/* wohin der Bestätigungslink führt: zurück auf die Netzwerk-Seite */
const zurueckAdresse=()=>{try{const u=new URL(location.href);u.search='';u.hash='';return u.href}catch(_){return undefined}};

/* ---------- Anmeldung ---------- */
let LAEUFT=null;
function merke(s){const alt=lj('netz_konto',{})||{};const k={access:s.access_token,refresh:s.refresh_token,ablauf:Date.now()+((s.expires_in||3600)-60)*1000,
 uid:(s.user&&s.user.id)||alt.uid,email:(s.user&&s.user.email)||alt.email||null,nutzername:(s.user&&s.user.user_metadata&&s.user.user_metadata.nutzername)||alt.nutzername||null};sj('netz_konto',k);return k}
async function auth(pfad,body,token,methode){try{const r=await fetch(URL_+'/auth/v1/'+pfad,{method:methode||'POST',headers:Object.assign({apikey:KEY,'Content-Type':'application/json'},token?{Authorization:'Bearer '+token}:{}),body:body?JSON.stringify(body):undefined});
 let d=null;try{d=await r.json()}catch(_){}return {ok:r.ok,status:r.status,d}}catch(_){return {ok:false,status:0,d:null}}}
/* gültige Sitzung – abgelaufene erneuern; ohne Konto: null */
function sitzung(){if(LAEUFT)return LAEUFT;LAEUFT=(async()=>{try{const k=lj('netz_konto',null);
  if(!k||!k.access)return null;
  if(Date.now()<k.ablauf)return k;
  if(k.refresh){const r=await auth('token?grant_type=refresh_token',{refresh_token:k.refresh});if(r.ok)return merke(r.d);
   if(r.status>=400&&r.status<500){try{localStorage.removeItem('netz_konto')}catch(_){}}}
  return null}catch(_){return null}finally{LAEUFT=null}})();return LAEUFT}
/* Anfrage an die Datenbank mit der eigenen Anmeldung */
async function api(pfad,o){o=o||{};const k=await sitzung();if(!k)return {ok:false,status:0,d:null};
 try{const r=await fetch(URL_+'/rest/v1/'+pfad,{method:o.method||'GET',headers:Object.assign({apikey:KEY,Authorization:'Bearer '+k.access,'Content-Type':'application/json'},o.prefer?{Prefer:o.prefer}:{}),body:o.body?JSON.stringify(o.body):undefined});
 let d=null;if(r.status!==204){try{d=await r.json()}catch(_){}}return {ok:r.ok,status:r.status,d,uid:k.uid}}catch(_){return {ok:false,status:0,d:null}}}

/* ---------- Profilbild klein (96 px) für die Datenbank ---------- */
function klein(url){return new Promise(res=>{if(!url||!/^data:image\//.test(url))return res(null);const im=new Image();im.onload=()=>{const N=96,c=document.createElement('canvas');c.width=c.height=N;
 const s=Math.min(im.width,im.height),g=c.getContext('2d');/* V6: immer JPEG – die Datenbank nimmt nur JPEG an; durchsichtige Formbilder bekommen den Seitengrund */
 g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#e9e9e4';g.fillRect(0,0,N,N);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,N,N);res(c.toDataURL('image/jpeg',.85))};im.onerror=()=>res(null);im.src=url})}

/* ---------- Was geteilt wird: nur das Bild der Emotion (ohne Herzschlag, Ort, Wetter, Gedanken) ---------- */
function bildVon(r){const z=r.endzustand||{};return {endzustand:{farben:z.farben||[],anteile:z.anteile||null,ohne_farbe:!!z.ohne_farbe,regler:z.regler||{},beruehrt:z.beruehrt||{},licht:z.licht},seed:r.seed||null,darstellung:{leuchten:(r.darstellung&&r.darstellung.leuchten)||null}}}
/* V8: Wer kurz vor dem Vernetzen archiviert hat (bis 60 Minuten vorher), behält diese Emotionen im Netzwerk – „vernetzt seit“ beginnt dann mit der ersten davon. Andere sehen sie trotzdem nicht: sie sehen nur, was nach dem Bestätigen der Verbindung archiviert wurde. */
const VORLAUF_MS=60*60*1000;
function beginn(){const jetzt=Date.now();let ab=jetzt;
 ['emotionen','schluessel'].forEach(k=>{(lj(k,[])||[]).forEach(r=>{const t=Date.parse(r&&r.gespeichert);if(t&&t<ab&&jetzt-t<=VORLAUF_MS)ab=t})});
 return new Date(ab).toISOString()}
function eigene(seit){const t=Date.parse(seit||0)||0,a=[];
 (lj('emotionen',[])||[]).forEach(r=>{if(r&&r.id&&r.name&&r.endzustand&&Date.parse(r.gespeichert)>=t)a.push({id:r.id,art:'emotion',name:String(r.name).slice(0,80),gespeichert:r.gespeichert,bild:bildVon(r)})});
 (lj('schluessel',[])||[]).forEach(r=>{if(r&&r.id&&r.endzustand&&Date.parse(r.gespeichert)>=t)a.push({id:r.id,art:'schluessel',name:String(r.emotion_name||r.emotion||'Schlüssel').slice(0,80),gespeichert:r.gespeichert,bild:bildVon(r)})});
 return a}

/* ---------- Abgleich: Profil und neue Emotionen hochladen ---------- */
let AB=null;
function abgleich(){if(!an())return Promise.resolve({ok:false});if(AB)return AB;AB=(async()=>{try{const P=profil(),st=lj('netz_stand',{})||{};
  if(P.sichtbarkeit!=='vernetzt')return {ok:true,aus:true};
  const k=await sitzung();if(!k)return {ok:false,grund:lj('netz_konto',null)?'netz':'konto'};
  if(!P.nutzername)return {ok:false,grund:'nutzername'};
  const fb=lj('form_bild',null),bild=await klein(P.bild||(fb?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(fb):null)),sig=P.nutzername+'|'+(bild?bild.length+':'+bild.slice(-24):'');
  if(!st.profil||st.sig!==sig){
   const r=await api('netz_profil?on_conflict=user_id',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:{user_id:k.uid,nutzername:P.nutzername,bild,aktualisiert:new Date().toISOString()}});
   if(r.status===409)return {ok:false,grund:'vergeben'};if(!r.ok)return {ok:false,grund:'netz'};
   st.profil=true;st.sig=sig;sj('netz_stand',st)}
  if(!P.vernetzt_seit){P.vernetzt_seit=beginn();sj('profil',P)}
  const schon=new Set(lj('netz_geteilt',[])||[]),neu=eigene(P.vernetzt_seit).filter(e=>!schon.has(e.id));
  for(let i=0;i<neu.length;i+=50){const teil=neu.slice(i,i+50),r=await api('netz_emotion',{method:'POST',prefer:'return=minimal',body:teil});
   if(r.ok||r.status===409){teil.forEach(e=>schon.add(e.id));sj('netz_geteilt',[...schon])}
   else if(r.status===400||r.status===422){for(const e of teil){const q=await api('netz_emotion',{method:'POST',prefer:'return=minimal',body:[e]});if(q.ok||q.status===409||q.status===400||q.status===422)schon.add(e.id)}sj('netz_geteilt',[...schon])}
   else break}
  return {ok:true}}catch(_){return {ok:false,grund:'netz'}}finally{AB=null}})();return AB}

/* ---------- Lesen: Verbindungen, Profile, Emotionen der Verbundenen ---------- */
async function lesen(){const v=await api('netz_verbindung?select=von,an,status,erstellt,bestaetigt');if(!v.ok)return null;const ich=v.uid;
 const andere=[...new Set((v.d||[]).map(x=>x.von===ich?x.an:x.von))];
 /* V4: das eigene Profil und die eigenen geteilten Emotionen gehören dazu (im Feed als „du“) */
 const ids=[ich,...andere].map(encodeURIComponent).join(',');
 const [p,e,r]=await Promise.all([api('netz_profil?select=user_id,nutzername,bild&user_id=in.('+ids+')'),
  api('netz_emotion?select=id,user_id,art,name,gespeichert,erstellt,bild&order=gespeichert.desc&limit=300'),
  api('netz_reaktion?select=emotion_id,von,erstellt')]);
 const profile=p.ok?p.d||[]:[],em=e.ok?e.d||[]:[],reaktionen=r.ok?r.d||[]:[];
 const PM=new Map(profile.map(p=>[p.user_id,p]));
 const verb=(v.d||[]).map(x=>{const o=x.von===ich?x.an:x.von;return {person:o,profil:PM.get(o)||null,status:x.status,ichFrage:x.von===ich,erstellt:x.erstellt,bestaetigt:x.bestaetigt}});
 return {ich,verbindungen:verb,profile:PM,emotionen:em,reaktionen,reaktionAn:r.ok}}
/* V4: stilles Zeichen „bei dir“ setzen (an=true) oder zurücknehmen */
async function zeichen(emotionId,an){const k=await sitzung();if(!k)return {ok:false};
 if(an){const r=await api('netz_reaktion',{method:'POST',prefer:'return=minimal',body:{emotion_id:emotionId,von:k.uid}});return {ok:r.ok||r.status===409}}
 const r=await api('netz_reaktion?emotion_id=eq.'+encodeURIComponent(emotionId)+'&von=eq.'+k.uid,{method:'DELETE',prefer:'return=minimal'});return {ok:r.ok}}
async function suchen(q){q=String(q||'').toLowerCase().replace(/[^a-z0-9._]/g,'');if(q.length<2)return [];
 const r=await api('netz_profil?select=user_id,nutzername,bild&nutzername=ilike.'+encodeURIComponent(q.replace(/[._]/g,c=>'\\'+c))+'*&order=nutzername.asc&limit=12');
 const k=lj('netz_konto',{})||{};return r.ok?(r.d||[]).filter(p=>p.user_id!==k.uid):[]}
async function anfragen(person){const k=await sitzung();if(!k)return {ok:false};
 const r=await api('netz_verbindung',{method:'POST',prefer:'return=minimal',body:{von:k.uid,an:person}});
 if(r.status===409){/* die andere Person hat schon gefragt → direkt bestätigen */return bestaetigen(person)}
 return {ok:r.ok}}
async function bestaetigen(person){const k=await sitzung();if(!k)return {ok:false};
 const r=await api('netz_verbindung?von=eq.'+encodeURIComponent(person)+'&an=eq.'+k.uid,{method:'PATCH',prefer:'return=minimal',body:{status:'bestaetigt',bestaetigt:new Date().toISOString()}});return {ok:r.ok}}
async function loesen(person){const k=await sitzung();if(!k)return {ok:false};const p=encodeURIComponent(person);
 const r=await api('netz_verbindung?or=(and(von.eq.'+k.uid+',an.eq.'+p+'),and(von.eq.'+p+',an.eq.'+k.uid+'))',{method:'DELETE',prefer:'return=minimal'});return {ok:r.ok}}

/* ---------- Konto anlegen, bestätigen, anmelden ---------- */
function kontoInfo(){const k=lj('netz_konto',null);if(k&&k.access)return {da:true,email:k.email||null};const w=lj('netz_wartet',null);return w?{da:false,wartet:true,email:w.email}:{da:false}}
/* Nutzername noch frei? true / false / null (keine Verbindung) */
async function nutzernameFrei(name){const r=await fetch(URL_+'/rest/v1/rpc/nutzername_frei',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({name})}).catch(()=>null);
 if(!r||!r.ok)return null;try{return !!(await r.json())}catch(_){return null}}
/* Konto anlegen. Ergebnis: {ok, bestaetigen:true} = Mail ist unterwegs; {ok, angemeldet:true} = sofort drin (wenn das Bestätigen ausgeschaltet ist) */
async function registrieren(email,passwort,nutzername){const ziel=zurueckAdresse();
 const r=await auth('signup'+(ziel?'?redirect_to='+encodeURIComponent(ziel):''),{email,password:passwort,data:nutzername?{nutzername}:{}});
 if(!r.ok){const m=((r.d&&(r.d.msg||r.d.message||r.d.error_description||r.d.error_code))||'')+'';
  if(/already|registered|exists/i.test(m))return {ok:false,fehler:'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.',schonDa:true};
  if(/password/i.test(m))return {ok:false,fehler:'Das Passwort ist zu kurz oder zu einfach.'};
  if(/email/i.test(m)&&r.status!==429)return {ok:false,fehler:'Diese E-Mail-Adresse geht nicht.'};
  return {ok:false,fehler:r.status===429?'Gerade zu viele Versuche. Probier es gleich noch einmal.':'Das hat nicht geklappt. Versuch es später noch einmal.'}}
 if(r.d&&r.d.access_token){merke(r.d);try{localStorage.removeItem('netz_wartet')}catch(_){}return {ok:true,angemeldet:true}}
 /* Supabase meldet bei schon bestätigten Adressen „ok“ ohne Identitäten – dann gibt es das Konto schon */
 const u=r.d&&(r.d.user||r.d);if(u&&Array.isArray(u.identities)&&!u.identities.length)return {ok:false,fehler:'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.',schonDa:true};
 sj('netz_wartet',{email,seit:new Date().toISOString()});return {ok:true,bestaetigen:true}}
async function nochmalSenden(){const w=lj('netz_wartet',null);if(!w)return {ok:false};const ziel=zurueckAdresse();
 const r=await auth('resend'+(ziel?'?redirect_to='+encodeURIComponent(ziel):''),{type:'signup',email:w.email});return {ok:r.ok,status:r.status}}
/* Kommt man über den Link aus der E-Mail zurück, steht die Anmeldung in der Adresse (#access_token=…) – übernehmen und aus der Adresse entfernen */
async function ausLink(){const h=new URLSearchParams((location.hash||'').slice(1));
 if(h.get('error')||h.get('error_code')){try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}return {ok:false,fehler:'Der Link ist abgelaufen oder wurde schon benutzt. Melde dich mit E-Mail und Passwort an.'}}
 const at=h.get('access_token'),rt=h.get('refresh_token');if(!at||!rt)return null;
 try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
 /* V3: Link zum Zurücksetzen – noch nicht anmelden, erst das neue Passwort setzen lassen */
 if(h.get('type')==='recovery'){WIEDER={access_token:at,refresh_token:rt,expires_in:+h.get('expires_in')||3600};return {ok:true,neuesPasswort:true}}
 const u=await auth('user',null,at,'GET');
 merke({access_token:at,refresh_token:rt,expires_in:+h.get('expires_in')||3600,user:u.ok?u.d:null});try{localStorage.removeItem('netz_wartet')}catch(_){}
 return nachAnmeldung()}
async function anmelden(email,passwort){const r=await auth('token?grant_type=password',{email,password:passwort});
 if(!r.ok){const m=((r.d&&(r.d.msg||r.d.error_description||r.d.error_code))||'')+'';
  if(/confirm/i.test(m))return {ok:false,fehler:'Bestätige zuerst den Link in der E-Mail.',unbestaetigt:true};
  return {ok:false,fehler:r.status===400?'E-Mail oder Passwort stimmt nicht.':'Das hat nicht geklappt.'}}
 merke(r.d);try{localStorage.removeItem('netz_wartet')}catch(_){}return nachAnmeldung()}
/* ---------- V3: Passwort vergessen ---------- */
let WIEDER=null;/* Anmeldung aus dem Zurücksetzen-Link, nur im Arbeitsspeicher */
async function vergessen(email){const ziel=zurueckAdresse();
 const r=await auth('recover'+(ziel?'?redirect_to='+encodeURIComponent(ziel):''),{email});
 if(r.ok)return {ok:true};
 return {ok:false,fehler:r.status===429?'Gerade zu viele Versuche. Probier es in ein paar Minuten noch einmal.':'Das hat nicht geklappt. Versuch es später noch einmal.'}}
async function neuesPasswort(passwort,o){o=o||{};if(!WIEDER)return {ok:false,fehler:'Der Link ist abgelaufen. Lass dir einen neuen schicken.',abgelaufen:true};
 const r=await auth('user',{password:passwort},WIEDER.access_token,'PUT');
 if(!r.ok){const m=((r.d&&(r.d.msg||r.d.message||r.d.error_description||r.d.error_code))||'')+'';
  if(/same|different/i.test(m))return {ok:false,fehler:'Das ist dein bisheriges Passwort. Nimm ein anderes.'};
  if(/password|weak|short/i.test(m))return {ok:false,fehler:'Das Passwort ist zu kurz oder zu einfach.'};
  if(r.status===401||r.status===403){WIEDER=null;return {ok:false,fehler:'Der Link ist abgelaufen. Lass dir einen neuen schicken.',abgelaufen:true}}
  return {ok:false,fehler:'Das hat nicht geklappt. Versuch es später noch einmal.'}}
 const s=Object.assign({},WIEDER,{user:r.d&&r.d.id?r.d:null});WIEDER=null;
 if(o.merken===false)return {ok:true,nurGeaendert:true};
 merke(s);try{localStorage.removeItem('netz_wartet')}catch(_){}return nachAnmeldung()}
/* nach dem Anmelden: gibt es schon ein Profil (anderes Gerät)? dann Nutzername und Bild übernehmen */
async function nachAnmeldung(){const k=lj('netz_konto',{})||{};sj('netz_stand',{});sj('netz_geteilt',[]);
 const p=await api('netz_profil?select=nutzername,bild&user_id=eq.'+k.uid);const d=p.ok&&p.d&&p.d[0];const P=profil();
 if(d){P.nutzername=d.nutzername;if(d.bild&&!P.bild&&!lj('form_bild',null))P.bild=d.bild;/* V5: ein geteiltes Formbild nicht als festes Foto übernehmen */
  /* was schon in der Datenbank liegt, nicht noch einmal schicken */const e=await api('netz_emotion?select=id&user_id=eq.'+k.uid);if(e.ok)sj('netz_geteilt',(e.d||[]).map(x=>x.id))}
 else if(!P.nutzername&&k.nutzername)P.nutzername=k.nutzername;/* beim Anlegen gewählt */
 /* V7: „vernetzt seit“ nur weiterführen, wenn man gerade vernetzt war – sonst gilt ab jetzt (vorher konnten nach erneutem Vernetzen ältere Emotionen mitwandern) */
 P.vernetzt_seit=(P.sichtbarkeit==='vernetzt'&&P.vernetzt_seit)||beginn();P.sichtbarkeit='vernetzt';sj('profil',P);
 return {ok:true,profil:!!d}}
/* Nicht mehr vernetzen: Konto samt E-Mail, Profil, Verbindungen und geteilten Emotionen löschen */
async function verlassen(){const k=await sitzung();
 if(k){const r=await api('rpc/netz_konto_loeschen',{method:'POST',body:{}});if(!r.ok)return {ok:false}}
 abmelden();return {ok:true}}
function abmelden(){['netz_konto','netz_stand','netz_geteilt','netz_wartet','netz_zuletzt'].forEach(k=>{try{localStorage.removeItem(k)}catch(_){}})}

window.Netz={an,sitzung,api,abgleich,lesen,zeichen,suchen,anfragen,bestaetigen,loesen,kontoInfo,nutzernameFrei,registrieren,nochmalSenden,ausLink,anmelden,vergessen,neuesPasswort,verlassen,abmelden,bildVon,VERSION:'konto_V8',beginn};
})();
