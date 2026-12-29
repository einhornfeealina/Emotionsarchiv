/* Statistik V28: alle gesperrten Mappen stehen da, jede mit eigenem Ladebalken; Antippen blendet kurz ein, wie viele Emotionen bis zu ihr fehlen. */
/* Statistik V26: beim Freischalten blendete die Rückseite (Satz) kurz mit ein und lag über der Vorderseite – sie bleibt jetzt verborgen. */
/* Statistik V25: Wochenrückblick mit Jahreszahl (16.12. – 23.12.2026). */
/* Statistik V24: Mappen: Umdrehen-Pfeil statt Info-i oben rechts. */
/* Statistik V23: Mappen schalten langsamer frei (1, 3, 6, 10, 15, 20, 26, 33, 40, 50, 60, 75, 90 Emotionen statt bis 30). Wochenrückblick: der Hinweis beim Antippen hat seinen Platz von Anfang an – nichts springt. */
/* Statistik V22: meldet für die Forschung, wann Mappen freigeschaltet, geöffnet oder gesperrt angetippt werden und wann der Wochenrückblick angesehen, angetippt, freigeschaltet oder geteilt wird (SP.melde, nur mit Einwilligung). */
/* Statistik V21: alles etwas ruhiger – Mappen erscheinen langsamer, das Schloss öffnet langsamer, mehrere neue Mappen gehen nacheinander auf. */
/* Statistik V20: Werte nachgerechnet – Farbe nach Anteil, Helligkeit wahrgenommen (L*) und nach Mehrheit, Tag-Satz „archivierst du am häufigsten“. Wochenrückblick: sieben Tage in Folge, Stand „k von 7 Tagen in Folge“ unter den Pillen, Antippen sagt, wie viele Tage noch fehlen. */
/* Statistik V19: erste Mappe (Archiviert) bunt als ganze Durchschnittsemotion; Freischalt-Animation zuverlässiger (merkt sich Neues pro Seitenaufruf, auch beim ersten Besuch, startet schon bei 35 % sichtbar). */
/* STATISTIK V18: Mappenbilder nur zum Thema (einfarbig außer Farbe/Helligkeit/Monate), kein Fortschrittssatz, Schloss springt beim Freischalten auf. Neu: Statistik.woche(el) – Wochenrückblick zum Teilen, gesperrt bis zu sieben Tagen mit Archiv. */
/* STATISTIK V17: Rückseiten-Sätze neutral – nur noch der Fortschritt zur nächsten Karte, keine Vorschläge zu Farbe, Form, Zeit usw. In der großen Ansicht beide Sätze in großer Schrift. */
/* STATISTIK V16: gesperrte Mappe mit überall gleich dickem Umriss; Fortschritt als Linien-Pille. */
/* STATISTIK V15: Linien der Mappen (Blätter hinten, gesperrte Mappe) in voller Strichstärke und Farbe wie überall in der App. */
/* STATISTIK V14: Rückseite ohne das kleine Kategorie-Wort; dafür unter dem Satz eine Einladung zum Weitermachen (z. B. „Noch 2 Emotionen bis zur nächsten Karte“, „Schaffst du 3 Tage am Stück?“). */
/* STATISTIK V13: Mappen etwas kleiner (höchstens 330 px für zwei nebeneinander), in der Großansicht kein Hover mehr; der Marker hat keinen eigenen Hover. */
/* STATISTIK V12: Mappen ohne Nummer und innere Linie; das Bild blendet rund aus. Ein Marker oben rechts dreht die Mappe um – hinten steht der Satz zur Kategorie (auch in der Großansicht). Großansicht mit Kreuz. Keine Info-Sätze mehr (leeres Archiv, gesperrte Karte: nur das Schloss). */
/* STATISTIK V11: Archivmappen statt Kacheln – Lasche oben links wie die Reiter im Kalender, dahinter schauen Blätter heraus. In der Mitte die Durchschnittsemotion der Kategorie als echtes Emotionsbild (Farben, Form, Kontur, Bewegung, Herzschlag gemittelt; „Dabei“ zeigt die erste Emotion). */
/* STATISTIK V10: Schrift: keine dünne/kleine Textschrift mehr – alle Texte unter Titelgröße im Schnitt der Bedienelemente (580), 13 px → 17 px (Theme V41). */
/* STATISTIK V9: Karten in der Gegenfarbe der Seite – hell schwarz, dunkel weiß; exakt Schrift- und Grundfarbe (vorher eigene Schwarztöne, im Dunkeln dunkelgrau). */
/* STATISTIK V8 – Sammelkarten (nach den Moodbildern der Nutzerin):
   - Jede freie Statistik ist eine dunkle Karte mit feinem Innenrahmen: oben Icon und Nummer, in der Mitte die Farbform aus deinen echten Farben (fertiges Bild – läuft auch in Safari), unten der Wert.
   - Mehr Werte: Archiviert, Farbe, Form, Zeit, Kontur, Herzschlag, Bewegung, Helligkeit, Serie, Tag, Wetter, Dabei, Monate.
   - Gesperrt: nur die nächste Karte steht als zarter Umriss mit Schloss und Fortschritt da – die gesammelten bilden das Bild.
   - Antippen: die Karte kommt groß nach vorn, darunter EIN großer Satz. Kein kleiner Satz mehr unter dem Album.
   Statistik(el) → {stop()}. Liest localStorage „emotionen“, merkt sich „stat_frei“. Sendet nichts. */
(function(){
const $e=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function lade(){try{return (JSON.parse(localStorage.getItem('emotionen'))||[]).filter(r=>r&&r.gespeichert&&r.endzustand&&(r.endzustand.farben||[]).length).sort((a,b)=>a.gespeichert<b.gespeichert?-1:1)}catch(e){return []}}
function hsl(hex){const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
 let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return {h,s:d?d/(1-Math.abs(2*l-1)):0,l}}
function familie(hex){const {h,s,l}=hsl(hex);if(s<.16||l<.08||l>.94)return l<.3?'Schwarz':l>.8?'Weiß':'Grau';
 return h<15?'Rot':h<40?'Orange':h<65?'Gelb':h<160?'Grün':h<195?'Türkis':h<255?'Blau':h<290?'Violett':h<335?'Pink':'Rot'}
function lum(hex){const n=parseInt(hex.slice(1),16);return [n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
function farben(xs){const w={};xs.forEach(r=>{const z=r.endzustand,f=z.farben,a=z.anteile||f.map(()=>1),s=a.reduce((p,q)=>p+q,0)||1;f.forEach((c,i)=>{w[c]=(w[c]||0)+(a[i]||0)/s})});
 return Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4)}
const TZ=[['Nachts',0,5],['Morgens',5,11],['Mittags',11,14],['Nachmittags',14,18],['Abends',18,24]],WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const tag=d=>{d=new Date(d);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
function meiste(xs,f){const m=new Map();xs.forEach(r=>{const k=f(r);if(k==null)return;(m.get(k)||m.set(k,[]).get(k)).push(r)});let b=null;m.forEach((v,k)=>{if(!b||v.length>b[1].length)b=[k,v]});return b}
const zeit=r=>{const h=new Date(r.gespeichert).getHours();return TZ.find(z=>h>=z[1]&&h<z[2])[0]};


/* V20: Anteile einer Emotion auf 1 normiert */
const anteile=z=>{const a=z.anteile&&z.anteile.length===z.farben.length?z.anteile:z.farben.map(()=>1),s=a.reduce((p,q)=>p+(+q||0),0)||1;return a.map(q=>(+q||0)/s)};
const lstern=hex=>{const y=lum(hex);return y>.008856?116*Math.cbrt(y)-16:903.3*y};
/* V20: Farbfamilie nach Anteil – eine Farbe, die nur ein kleiner Teil ist, zählt weniger als die Hauptfarbe */
function famAnteil(E){const m=new Map();E.forEach(r=>{const z=r.endzustand;if(z.ohne_farbe)return;const a=anteile(z);z.farben.forEach((c,i)=>{const f=familie(c),o=m.get(f)||{w:0,cs:[]};o.w+=a[i];o.cs.push(c);m.set(f,o)})});
 let b=null;m.forEach((o,f)=>{if(!b||o.w>b[2])b=[f,o.cs.map(c=>({c})),o.w]});return b}
const mittel=(E,f)=>{const v=E.map(f).filter(x=>x!=null&&!isNaN(x));return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
const rg=(r,k)=>{const g=r.endzustand.regler||{},b=r.endzustand.beruehrt;return b&&b[k]===false?null:(g[k]!=null?+g[k]:null)};

function felder(E){const N=E.length,F=[];
 F.push({ab:1,t:'Archiviert',w:`${N}`,satz:`${N} ${N===1?'Emotion hast':'Emotionen hast'} du archiviert.`,xs:()=>E});
 const fm=famAnteil(E);
 if(fm)F.push({ab:3,t:'Farbe',w:fm[0],satz:`${fm[0]} wählst du am häufigsten.`,xs:()=>[{endzustand:{farben:fm[1].map(x=>x.c),anteile:fm[1].map(()=>1)}}]});
 else F.push({ab:3,t:'Farbe',braucht:false});
 const fo=mittel(E,r=>rg(r,'form'));const fw=fo==null?null:fo<.2?'Rund':fo<.45?'Weich':fo<.7?'Kantig':'Spitz';
 F.push({ab:6,t:'Form',braucht:fo!=null,w:fw,satz:fw&&`Deine Emotionen sind meist ${fw.toLowerCase()}.`,xs:()=>E,form:fo});
 const zm=meiste(E,zeit);F.push({ab:10,t:'Zeit',w:zm&&zm[0],satz:zm&&`${zm[0]} archivierst du am häufigsten.`,xs:()=>zm[1]});
 const ko=mittel(E,r=>rg(r,'kontur'));const kw=ko==null?null:ko<.4?'Weich':ko<.7?'Klar':'Scharf';
 F.push({ab:15,t:'Kontur',braucht:ko!=null,w:kw,satz:kw&&`Die Ränder deiner Emotionen sind meist ${kw.toLowerCase()}.`,xs:()=>E});
 const hz=E.map(r=>r.endzustand.herzschlag).filter(h=>h&&h.quelle==='getippt'&&h.bpm);const bpm=hz.length?Math.round(hz.reduce((a,h)=>a+h.bpm,0)/hz.length):null;
 F.push({ab:20,t:'Herzschlag',braucht:hz.length>=2,ohne:'Tippe beim Archivieren deinen Herzschlag mit, dann sammelst du diese Karte.',w:bpm&&`${bpm}`,satz:bpm&&`Im Schnitt schlägt dein Herz ${bpm}-mal pro Minute, wenn du archivierst.`,xs:()=>E.filter(r=>{const h=r.endzustand.herzschlag;return h&&h.quelle==='getippt'})});
 const bw=mittel(E,r=>rg(r,'bewegung'));const bww=bw==null?null:bw<.38?'Ruhig':bw>.62?'Bewegt':'Wechselnd';
 F.push({ab:26,t:'Bewegung',braucht:bw!=null,w:bww,satz:bww&&`Deine Emotionen sind meist ${bww==='Wechselnd'?'mal ruhig, mal bewegt':bww.toLowerCase()}.`,xs:()=>E});
 /* V20: wahrgenommene Helligkeit (L*, Gelb hell, Blau dunkel) je Farbe nach Anteil; „Hell“/„Dunkel“ erst ab 60 % */
 let hS=0,hA=0;E.forEach(r=>{const z=r.endzustand;if(z.ohne_farbe)return;const a=anteile(z);z.farben.forEach((c,i)=>{hA+=a[i];if(lstern(c)>=55)hS+=a[i]})});const hl=hA?hS/hA:null;const hw=hl==null?null:hl>=.6?'Hell':hl<=.4?'Dunkel':'Gemischt';
 F.push({ab:33,t:'Helligkeit',braucht:hl!=null,w:hw,satz:hw&&(hw==='Gemischt'?'Du wählst helle und dunkle Farben etwa gleich oft.':`Deine Farben sind meist ${hw.toLowerCase()}.`),xs:()=>E});
 const tage=[...new Set(E.map(r=>tag(r.gespeichert)))].sort((a,b)=>a-b);let serie=tage.length?1:0,s=1;for(let i=1;i<tage.length;i++){s=Math.round((tage[i]-tage[i-1])/864e5)===1?s+1:1;serie=Math.max(serie,s)}
 F.push({ab:40,t:'Serie',w:`${serie} ${serie===1?'Tag':'Tage'}`,satz:`${serie} ${serie===1?'Tag':'Tage'} am Stück – deine längste Serie.`,xs:()=>E.slice(-6)});
 const tm=meiste(E,r=>WT[new Date(r.gespeichert).getDay()]);F.push({ab:50,t:'Tag',w:tm&&tm[0],satz:tm&&`Am ${tm[0]} archivierst du am häufigsten.`,xs:()=>tm[1]});
 const mw=E.filter(r=>r.kontext&&r.kontext.wetter&&r.kontext.wetter.status==='ok'&&r.kontext.wetter.text);const wm=meiste(mw,r=>r.kontext.wetter.text);
 F.push({ab:60,braucht:mw.length>=3,ohne:'Schalte im Profil Ort und Wetter ein, dann sammelst du auch diese Karte.',t:'Wetter',w:wm&&wm[0],satz:wm&&`Bei „${wm[0]}“ archivierst du am häufigsten.`,xs:()=>wm[1]});
 const dabei=N?Math.floor((tag(Date.now())-tag(E[0].gespeichert))/864e5)+1:0;
 F.push({ab:75,t:'Dabei',mitte:()=>E[0],w:`${dabei} ${dabei===1?'Tag':'Tage'}`,satz:`Seit ${dabei} ${dabei===1?'Tag':'Tagen'} sammelst du deine Emotionen.`,xs:()=>E.slice(0,6)});
 const pm=new Map();E.forEach(r=>{const d=new Date(r.gespeichert),k=d.getFullYear()*12+d.getMonth();(pm.get(k)||pm.set(k,[]).get(k)).push(r)});
 F.push({ab:90,t:'Monate',w:`${pm.size}`,monate:[...pm.entries()].sort((a,b)=>a[0]-b[0]).slice(-6),satz:'Deine Farben, Monat für Monat.'});
 /* V14: Rückseite – ein Satz, der zum Weitermachen einlädt */
 const nx=F.find(f=>f.ab>N),k=nx?nx.ab-N:0;
 /* V18: keine Zusatzsätze mehr */
 F.forEach(f=>{f.mut=''});
 return F.map(f=>Object.assign(f,{frei:N>=f.ab&&f.braucht!==false}))}

let SEED=7;const rnd=()=>(SEED=(SEED*16807)%2147483647)/2147483647;
/* Form als fertiges Bild (SVG als <img>, wie das Profilbild): weiche Farben, klarer Umriss, fließt langsam. spitz 0…1 macht die Bausteine schmaler und länger. */
function svgForm(bl,glanz){const im=document.createElement('img');im.className='fl';im.alt='';im.setAttribute('aria-hidden','true');im.decoding='async';
 const re=bl.map(([b,c])=>{const w=b[2],h=b[3],x=b[0]-w/2,y=b[1]-h/2,rx=Math.min(w,h)*.42,dx=((rnd()-.5)*7).toFixed(1),dy=((rnd()-.5)*7).toFixed(1),d=(8+rnd()*6).toFixed(1);
  return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${c}"><animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0" dur="${d}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></rect>`}).join('');
 const sv=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><filter id="g" filterUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/><feColorMatrix in="b" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 20 -8" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="w"/><feColorMatrix in="w" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 0" result="f"/><feComposite in="f" in2="m" operator="in" result="k"/><feGaussianBlur in="k" stdDeviation="5" result="h"/><feMerge><feMergeNode in="h"/><feMergeNode in="k"/></feMerge></filter><g filter="url(#g)">${re}</g></svg>`;
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sv);return im}
const LAGE=[[[42,44,34,32],[60,52,30,34],[48,62,36,24]],[[46,40,36,28],[58,56,30,30],[40,58,26,26]],[[50,42,30,36],[42,58,32,24],[62,56,24,28]],
 [[44,46,38,34],[62,40,20,20],[52,62,34,22]],[[50,50,40,38],[38,40,18,18],[64,62,20,20]]];/* [Mitte x, Mitte y, Breite, Höhe] in % – mittig, Platz für Icon oben und Wert unten */
function bild(cs,i,f){SEED=31+i*97;let L=LAGE[i%LAGE.length].map(b=>b.slice());
 if(f&&f.form!=null){const sp=f.form;L=L.map(([x,y,w,h],j)=>j%2?[x,y,w*(1-.45*sp),h*(1+.35*sp)]:[x,y,w*(1+.35*sp),h*(1-.45*sp)])}
 if(f&&f.monate){const M=f.monate,n=M.length,col=Math.min(3,n),bw=col>2?20:24;L=M.map((_,j)=>[50+((j%3)-(col-1)/2)*(bw-2),(n>3?42:50)+Math.floor(j/3)*(bw-4),bw,bw]);return svgForm(L.map((b,j)=>[b,farben(M[j][1])[0][0]]))}
 const bl=L.map((b,j)=>[b,cs[j%cs.length][0]]);cs.slice(L.length).forEach((c,j)=>bl.push([[44+j*10,52,22,22],c[0]]));return svgForm(bl)}
const IC={
 Archiviert:'<path fill-rule="evenodd" d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V8H3zM4 9.5h16V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm5 2.5a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2z"/>',
 Farbe:'<path d="M12 2.5c3.6 4.4 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.5 8.4 6.9 12 2.5z"/>',
 Zeit:'<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 5h2v5.4l3.6 2.1-1 1.7L11 13.6z"/>',
 Serie:'<path d="M12 2.5c4 4.2 6.5 7.6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-2.6 1.2-4.6 3-6.4.2 2 1 3.4 2.4 3.9C10.6 8.6 11 5.6 12 2.5z"/>',
 Tag:'<path d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v3H3V6a2 2 0 0 1 2-2h2zM3 10.5h18V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 Rhythmus:'<path d="M5.5 9a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-3 0v-6A1.5 1.5 0 0 1 5.5 9zM12 4a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-3 0v-13A1.5 1.5 0 0 1 12 4zM18.5 7A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-3 0v-9A1.5 1.5 0 0 1 18.5 7z"/>',
 Wetter:'<path d="M7 19.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10a4.75 4.75 0 0 1-.5 9.5z"/>',
 Dabei:'<path d="M5 3c7 0 11 3.5 11 9.5V21h-2v-6.6C8.5 14.2 5 11 5 3zm9.5 9.2C15 8.6 17.6 6 21 6c0 4-2.6 6.5-6.5 6.2z"/>',
 Monate:'<path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h5A1.5 1.5 0 0 1 11 4.5v5A1.5 1.5 0 0 1 9.5 11h-5A1.5 1.5 0 0 1 3 9.5zm10 0A1.5 1.5 0 0 1 14.5 3h5A1.5 1.5 0 0 1 21 4.5v5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 13 9.5zm-10 10A1.5 1.5 0 0 1 4.5 13h5a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 9.5 21h-5A1.5 1.5 0 0 1 3 19.5zm10 0a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5z"/>'};
IC.Form=IC.Form||'<path d="M12 2.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 8.8l6-.7z"/>';
IC.Kontur='<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z"/>';
IC.Herzschlag='<path d="M12 20.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z"/>';
IC.Bewegung=IC.Rhythmus;
IC.Helligkeit='<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2v16a8 8 0 0 0 0-16z"/>';
const icon=t=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[t]||''}</svg>`;
const SCHLOSS='<svg class="sl" viewBox="0 0 24 24" aria-hidden="true"><path class="bg" d="M7.5 10.5V8.5a4.5 4.5 0 0 1 9 0v2"/><path d="M6 10.5h12v9H6z"/></svg>';

if(!document.getElementById('statCss')){const st=$e('style');st.id='statCss';st.textContent=`
.stat{--karte:var(--ink);--auf:var(--bg);display:grid;grid-template-columns:repeat(2,1fr);gap:var(--s3)}
@media (min-width:600px){.stat{grid-template-columns:repeat(3,1fr)}}

.stat .k{position:relative;isolation:isolate;aspect-ratio:3/4;display:flex;flex-direction:column;justify-content:flex-end;padding:0 7% 8%;border:0;border-radius:0;background:transparent;color:var(--auf);font:inherit;text-align:left;cursor:pointer;overflow:hidden;
 transition:transform var(--hover-dur) var(--hover-ease)}
.stat .mp{position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:visible;pointer-events:none}
.stat .mp .kp{fill:var(--karte)}.stat .mp .b1,.stat .mp .b2{fill:var(--bg);stroke:color-mix(in srgb,var(--ink) 45%,transparent);stroke-width:1;vector-effect:non-scaling-stroke}.stat .mp .b1{fill:color-mix(in srgb,var(--ink) 8%,var(--bg))}
.stat .mp .rl{fill:none;stroke:color-mix(in srgb,var(--auf) 30%,transparent);stroke-width:1;vector-effect:non-scaling-stroke}
.stat .zu .mp .kp{fill:none;stroke:color-mix(in srgb,var(--ink) 30%,transparent);stroke-width:1;vector-effect:non-scaling-stroke}
.stat .em,.stat .k>.fl{position:absolute;left:14%;top:23%;width:72%;height:auto;aspect-ratio:1;pointer-events:none;z-index:-1}/* quadratisch: das Bild blendet an allen Seiten weich aus */
.stat .la{position:absolute;left:8%;top:0;height:12%;display:flex;align-items:center}
.stat .la .ic{width:auto;height:66%;max-height:22px;aspect-ratio:1}
.stat .nr{position:absolute;right:9%;top:18.5%}
@media (hover:hover){.stat .k:hover{transform:scale(var(--hover-scale))}}
.stat .fl{object-fit:contain}

.stat .ic{width:22px;height:22px;fill:currentColor;flex:none}
.stat .nr{font-size:var(--fs-s);font-weight:var(--fw-ui);letter-spacing:.04em;font-variant-numeric:tabular-nums;line-height:22px}
.stat p{margin:0}
.stat .kw{font-size:var(--fs-l);font-weight:var(--fw-text);line-height:1;letter-spacing:var(--tr-l);white-space:nowrap}
.stat .zu{background:transparent;color:var(--ink);align-items:center;justify-content:center;gap:var(--s3);padding-top:12%}

.stat .zu .sl{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:var(--stroke);stroke-linejoin:round;stroke-linecap:round}
.stat .zu .bahn{width:46%;height:var(--stroke);border-radius:2px;background:color-mix(in srgb,var(--ink) 18%,transparent);overflow:hidden}
.stat .zu .bahn i{display:block;height:100%;width:calc(var(--p) * 100%);background:var(--ink)}
.stat .k{animation:statEin 1s var(--hover-ease) both;animation-delay:calc(var(--n) * 110ms)}/* V21: ruhiger */
.stat .k.neu{animation:statNeu 1.6s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(var(--n) * 110ms + .4s)}
@keyframes statEin{from{opacity:0;transform:scale(.94)}}
@keyframes statNeu{0%{opacity:0;transform:scale(.6) rotate(-4deg)}60%{opacity:1}100%{transform:none}}
.stat-gross{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--s5);padding:var(--margin);background:color-mix(in srgb,var(--bg) 92%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);cursor:pointer;animation:statAuf .3s ease both}
.stat-gross.geht{animation:statAb .25s ease forwards}
@keyframes statAuf{from{opacity:0}}@keyframes statAb{to{opacity:0}}
.stat-gross .k{width:min(78vw,340px);cursor:pointer;animation:none}
.stat-gross .k .kw{font-size:var(--fs-xl);letter-spacing:-.03em}
.stat-gross .k .la .ic{max-height:26px}
.stat-gross .satz{margin:0;max-width:340px;width:min(78vw,340px);font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l);text-wrap:balance;color:var(--ink)}
/* V12: Mappe ohne innere Linie und ohne Nummer; Bild blendet rund weich aus; Marker oben rechts dreht die Mappe um */
.stat .em{-webkit-mask-image:radial-gradient(closest-side,#000 58%,transparent 100%);mask-image:radial-gradient(closest-side,#000 58%,transparent 100%)}
.stat .k{cursor:default}
.stat .rs{position:absolute;left:9%;right:9%;top:27%;bottom:7%;display:flex;flex-direction:column;justify-content:flex-end;gap:var(--s1);overflow:hidden;opacity:0;pointer-events:none}
.stat .k.um .vo{opacity:0}.stat .k.um .rs{opacity:1}
.stat .rt{margin:0;font-size:var(--fs-m);font-weight:var(--fw-display);letter-spacing:var(--tr-text);line-height:var(--lh-text)}
.stat .rm{margin:var(--s2) 0 0;font-size:var(--fs-m);font-weight:var(--fw-ui);letter-spacing:var(--tr-text);line-height:1.3;text-wrap:pretty}
.stat-gross .k .rm{font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l);margin-top:var(--s3)}/* V17: auch der zweite Satz groß */
.stat .rx{margin:0;font-size:var(--fs-m);font-weight:var(--fw-ui);letter-spacing:var(--tr-text);line-height:1.3;text-wrap:pretty}
.stat .ka{position:absolute;inset:0;z-index:1;border:0;padding:0;background:transparent;cursor:pointer;border-radius:12px}
.stat .ka:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.stat .mk{position:absolute;z-index:2;right:4%;top:14%;width:40px;height:40px;display:grid;place-items:center;border:0;padding:0;background:transparent;color:var(--auf);cursor:pointer;border-radius:50%}
.stat .mk svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:var(--stroke);stroke-linecap:round;stroke-linejoin:round}
.stat .k.um .mk svg circle{fill:currentColor}.stat .k.um .mk svg path{stroke:var(--karte)}
.stat .mk:focus-visible{outline:2px solid var(--auf);outline-offset:-4px}

.stat .zu{cursor:pointer}
.stat-gross .sx{position:fixed;top:env(safe-area-inset-top);left:0;right:0;max-width:640px;margin:0 auto;padding:0 var(--margin);display:flex;align-items:center;height:56px;z-index:2}
.stat-gross .k .rx{font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l)}
.stat-gross .k .mk{width:48px;height:48px}.stat-gross .k .mk svg{width:26px;height:26px}
/* V13: Mappen etwas kleiner; groß ohne Hover – nur die Mappe in der Übersicht reagiert */
/* V15: alle Linien der Mappen in derselben Strichstärke und Farbe wie in der übrigen App (2 px, volle Farbe) – klein wie groß */
.stat .mp .b1,.stat .mp .b2{fill:var(--bg);stroke:var(--ink);stroke-width:var(--stroke);vector-effect:non-scaling-stroke}
.stat .zu .mp .kp{stroke:var(--ink);stroke-width:var(--stroke)}
.stat .mp .rl{stroke:var(--auf);stroke-width:var(--stroke)}
/* V16: gesperrte Mappe – Umriss liegt ganz innen, damit er an keiner Kante halb abgeschnitten wird (überall gleich dick); Fortschritt als Linien-Pille wie die übrigen Bedienelemente, ohne Grau */
.stat .zu .mp{inset:calc(var(--stroke) / 2);width:calc(100% - var(--stroke));height:calc(100% - var(--stroke))}
.stat .zu .mp .kp{stroke-linejoin:round}
.stat .zu .bahn{height:10px;border-radius:var(--r-pill,999px);background:transparent;box-shadow:inset 0 0 0 var(--stroke) var(--ink)}
.stat .zu .bahn i{border-radius:inherit} .stat .zu .sl,.stat .zu .bahn{transition:opacity .3s ease} .stat .zu .hz{position:absolute;inset:14% 9% 6%;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:var(--fs-ui);font-weight:var(--fw-ui);line-height:1.2;letter-spacing:var(--tr-text);color:var(--ink);opacity:0;transition:opacity .3s ease;pointer-events:none} .stat .zu.sagt .hz{opacity:1} .stat .zu.sagt .sl,.stat .zu.sagt .bahn{opacity:0} .stat .zu:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.stat{grid-template-columns:repeat(2,minmax(0,1fr));max-width:330px;column-gap:var(--s4);row-gap:var(--s4)}
@media (min-width:600px){.stat{grid-template-columns:repeat(3,minmax(0,1fr));max-width:500px}}
.stat-gross{max-width:none}
.stat-gross .k,.stat-gross .k:hover{transform:none;transition:none}
/* V18: Schloss geht auf */
.stat .k .ent{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:var(--bg);pointer-events:none}
.stat .k .ent .mp{inset:calc(var(--stroke) / 2);width:calc(100% - var(--stroke));height:calc(100% - var(--stroke))}
.stat .k .ent .mp .kp{fill:none;stroke:var(--ink);stroke-width:var(--stroke);vector-effect:non-scaling-stroke;stroke-linejoin:round}
.stat .k .ent .sl{width:28px;height:28px;fill:none;stroke:var(--ink);stroke-width:var(--stroke);stroke-linejoin:round;stroke-linecap:round;overflow:visible}
.stat .k .ent .sl .bg{transform-box:view-box;transform-origin:16.5px 10.5px}
.stat .k.wartet>:not(.ent):not(.mp){opacity:0}
.stat .k.geht-auf .ent .sl .bg{animation:bgAuf .8s cubic-bezier(.3,1.6,.5,1) forwards}
.stat .k.geht-auf .ent .sl{animation:slHuepf .8s ease-out .1s}
.stat .k.geht-auf .ent{animation:entWeg .9s ease-in 1.3s forwards}
.stat .k.geht-auf>:not(.ent):not(.mp):not(.rs){animation:entDa 1s cubic-bezier(.2,.9,.3,1) 1.5s forwards}
@keyframes bgAuf{0%{transform:none}45%{transform:translateY(-3.5px)}100%{transform:translateY(-3.5px) rotate(38deg)}}
@keyframes slHuepf{0%,100%{transform:none}40%{transform:scale(1.12)}}
@keyframes entWeg{to{opacity:0;transform:scale(1.04)}}
@keyframes entDa{from{opacity:0}to{opacity:1}}
/* V18: Wochenrückblick */
.woche{--auf:var(--bg);max-width:330px;margin:0}
@media (min-width:600px){.woche{max-width:500px}}
.woche .wk{position:relative;display:flex;flex-direction:column;gap:var(--s5);padding:var(--s5);border-radius:var(--r-m,20px);background:var(--ink);color:var(--auf)}
.woche h3,.woche .wz{margin:0;font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l)}
.woche .wd{margin:var(--s1) 0 0;font-size:var(--fs-m);font-weight:var(--fw-ui);letter-spacing:var(--tr-text);line-height:var(--lh-text)}
.woche .tage{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.woche .tg{display:grid;gap:6px;justify-items:center;font-size:var(--fs-m);font-weight:var(--fw-ui)}
.woche .fl{width:100%;aspect-ratio:1/1.6;border-radius:10px;background:var(--f,transparent)}
.woche .fl.leer{box-shadow:inset 0 0 0 var(--stroke) var(--auf);background:transparent}
.woche .zl{display:grid;gap:var(--s2)}
.woche .zl p{margin:0;font-size:var(--fs-l);font-weight:var(--fw-text);letter-spacing:var(--tr-l);line-height:var(--lh-l)}
.woche .teil{align-self:flex-end;height:var(--pill);padding:0 var(--s5);border:0;border-radius:var(--r-pill);background:var(--auf);color:var(--ink);font:inherit;font-size:var(--fs-ui);font-weight:var(--fw-ui);cursor:pointer;display:inline-flex;align-items:center;gap:var(--s2)}
.woche .teil svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:var(--stroke);stroke-linecap:round;stroke-linejoin:round}
.woche .teil:focus-visible{outline:2px solid var(--auf);outline-offset:3px}
@media (hover:hover){.woche .teil{transition:transform var(--hover-dur) var(--hover-ease)}.woche .teil:hover{transform:scale(var(--hover-scale-bar,1.02))}}
.woche .zu{position:relative;aspect-ratio:4/5;display:flex;flex-direction:column;justify-content:space-between;padding:var(--s5);border-radius:var(--r-m,20px);box-shadow:inset 0 0 0 var(--stroke) var(--ink);color:var(--ink)}
.woche .zu h3{color:var(--ink)}
.woche .zu .mitte{display:grid;justify-items:center;gap:var(--s4)}
.woche .zu .sl{width:28px;height:28px;fill:none;stroke:var(--ink);stroke-width:var(--stroke);stroke-linejoin:round;stroke-linecap:round}
.woche .zu .sieben{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;width:70%}
.woche .zu .sieben i{height:10px;border-radius:var(--r-pill,999px);box-shadow:inset 0 0 0 var(--stroke) var(--ink)}
.woche .zu .sieben i.voll{background:var(--ink)}
.woche .zu .sieben i.heute{animation:wHeute 1.8s cubic-bezier(.2,.9,.3,1) .5s both}
@keyframes wHeute{from{background:transparent}to{background:var(--ink)}}
.woche .zu{cursor:pointer}
.woche .zu .stand{margin:0;font-size:var(--fs-ui);font-weight:var(--fw-ui);color:var(--ink)}
.woche .zu .unten{visibility:hidden;opacity:0;transition:opacity .3s ease;margin:0;font-size:var(--fs-ui);font-weight:var(--fw-ui);color:var(--ink);text-wrap:pretty}
.woche .zu .unten.an{visibility:visible;opacity:1}
.woche .zu:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.stat .k,.stat .k.neu,.stat-gross,.stat-gross.geht{animation:none}}
/* V24: Umdrehen-Pfeil – auf der Rückseite gespiegelt statt gefüllt */
.stat .k.um .mk svg path{stroke:currentColor}.stat .mk svg{transition:transform .3s var(--hover-ease)}.stat .k.um .mk svg{transform:scaleX(-1)}`;document.head.append(st)}

/* V11: Archivmappe – Lasche oben links (wie die Reiter im Kalender), dahinter schauen Blätter heraus; in der Mitte die Durchschnittsemotion der Kategorie (echtes Emotionsbild) */
function schnitt(xs){xs=(xs||[]).filter(Boolean);const cs=farben(xs.length?xs:[{endzustand:{farben:['#8a8a85'],anteile:[1]}}]);
 const m=k=>{const v=xs.map(r=>rg(r,k)).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
 const hz=xs.map(r=>r.endzustand&&r.endzustand.herzschlag).filter(h=>h&&h.quelle==='getippt'&&h.bpm);
 const sd=(xs.find(r=>Array.isArray(r.seed))||{}).seed;
 return {seed:sd,endzustand:{farben:cs.map(c=>c[0]),anteile:cs.map(c=>c[1]),regler:{form:m('form')??.15,verzweigung:m('verzweigung')??.2,kontur:m('kontur')??.6,bewegung:m('bewegung')??.2},
  herzschlag:{bpm:hz.length?hz.reduce((a,h)=>a+h.bpm,0)/hz.length:72}}}}
const MAPPE=(zu)=>`<svg class="mp" viewBox="0 0 150 200" aria-hidden="true">${zu?'':'<rect class="b2" x="78" y="2" width="64" height="34" rx="3"/><rect class="b1" x="86" y="9" width="50" height="30" rx="3"/>'}<path class="kp" d="M0 10L10 0H58L70 24H136Q150 24 150 38V186Q150 200 136 200H14Q0 200 0 186Z"/></svg>`;
/* V12: Vorderseite = Bild + Wert, Rückseite = der Satz dazu. Der Marker oben rechts dreht die Mappe um. */
/* V24: statt Info-i ein Umdrehen-Pfeil (zwei Bogenpfeile) */
const MARKER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11a7.5 7.5 0 0 1 13-4.2L19.5 9M19.5 4.5V9H15M19.5 13a7.5 7.5 0 0 1-13 4.2L4.5 15M4.5 19.5V15H9"/></svg>';
/* V18: Jede Mappe zeigt nur, worum es geht – Farbe nur bei Farbe, Helligkeit und Monate; sonst ist die Form einfarbig in der Gegenfarbe der Mappe */
const BUNT={Archiviert:1,Farbe:1,Helligkeit:1};/* V19: die erste Mappe ist die ganze Durchschnittsemotion – mit Farbe */
function einfarbig(e){const c=(getComputedStyle(document.documentElement).getPropertyValue('--bg')||'#e9e9e4').trim();const z=JSON.parse(JSON.stringify(e||{endzustand:{}}));z.endzustand=z.endzustand||{};z.endzustand.farben=[c];z.endzustand.anteile=[1];z.endzustand.ohne_farbe=false;return z}
function karte(f,i){const d=$e('div','k');d.style.setProperty('--n',i);d.insertAdjacentHTML('afterbegin',MAPPE(false));
 if(f.monate){const b=bild(null,i,f);b.classList.add('vo');d.append(b)}else{const c=document.createElement('canvas');c.className='em vo';c.setAttribute('aria-hidden','true');c._e=f.mitte?f.mitte():schnitt(f.xs());if(!BUNT[f.t])c._e=einfarbig(c._e);d.append(c)}
 d.insertAdjacentHTML('beforeend',`<span class="la" aria-hidden="true">${icon(f.t)}</span>`);
 d.append($e('p','kw vo',esc(f.w)));
 const rs=$e('div','rs');rs.setAttribute('aria-hidden','true');rs.append($e('p','rx',esc(f.satz||'')));if(f.mut)rs.append($e('p','rm',esc(f.mut)));/* V14: ohne kleines Wort, dafür ein Satz zum Weitermachen */d.append(rs);
 const ka=$e('button','ka');ka.type='button';ka.setAttribute('aria-label',`${f.t}: ${f.w}`);d.append(ka);
 const mk=$e('button','mk');mk.type='button';mk.innerHTML=MARKER;mk.setAttribute('aria-label','Erklärung zeigen');mk.setAttribute('aria-pressed','false');d.append(mk);
 mk.addEventListener('click',e=>{e.stopPropagation();dreh(d)});return d}
function dreh(d){if(window.haptik)haptik(6);const um=()=>{const an=d.classList.toggle('um');const mk=d.querySelector('.mk');mk.setAttribute('aria-pressed',String(an));mk.setAttribute('aria-label',an?'Bild zeigen':'Erklärung zeigen');d.querySelector('.rs').setAttribute('aria-hidden',String(!an));if(an)fit(d)};
 if(!d.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return um();
 d.animate([{transform:'perspective(900px) rotateY(0deg)'},{transform:'perspective(900px) rotateY(90deg)'}],{duration:150,easing:'ease-in'}).onfinish=()=>{um();d.animate([{transform:'perspective(900px) rotateY(-90deg)'},{transform:'perspective(900px) rotateY(0deg)'}],{duration:230,easing:'cubic-bezier(.2,.9,.3,1)'})}}
/* Rückseite: der Satz passt sich der Mappe an (17 px, höchstens bis 15 px kleiner) */
function fit(d){const x=d.querySelector('.rx'),b=d.querySelector('.rs'),m=d.querySelector('.rm');if(!x||!b)return;x.style.fontSize='';b.style.justifyContent='flex-start';/* unten bündig zählt Überlauf oben nicht mit – zum Messen oben bündig */if(m){m.hidden=false;if(b.scrollHeight>b.clientHeight+1)m.hidden=true}/* V14: Einladungssatz nur, wenn Platz ist */let fs=parseFloat(getComputedStyle(x).fontSize);while(b.scrollHeight>b.clientHeight+1&&fs>15){fs-=.5;x.style.fontSize=fs+'px'}b.style.justifyContent=''}
/* Bilder zeichnen: ein Zeichner für alle Mappen; ohne WebGL die weiche Farbform */
function zeichnen(wurzel){const cvs=[...wurzel.querySelectorAll('canvas.em')];if(!cvs.length)return {stop(){}};
 if(window.EmotionBild&&EmotionBild.raster){const h=EmotionBild.raster(cvs.map(c=>({ziel:c,eintraege:[c._e]})),{gegen:true,proBild:2,ausschnitt:1,nurSichtbar:true,dpr:1.25});if(h)return h}
 cvs.forEach((c,i)=>{const z=c._e.endzustand;c.replaceWith(bild(z.farben.map((x,j)=>[x,z.anteile[j]]),i,{form:z.regler.form}))});return {stop(){}}}

/* V18: Neu freigeschaltet → die Mappe liegt erst noch verschlossen da, das Schloss springt auf, dann kommt die Mappe zum Vorschein */
function entsperren(d,rang=0){if(matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('neu');return}
 const h=$e('div','ent');h.setAttribute('aria-hidden','true');h.innerHTML=MAPPE(true)+SCHLOSS;d.append(h);d.classList.add('wartet');
 const los=()=>{d.classList.add('geht-auf');if(window.haptik)setTimeout(()=>haptik(10),820);setTimeout(()=>{d.classList.remove('wartet','geht-auf');h.remove();SPIEL.add(d.dataset.t)},2600)};
 if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();/* V21: mehrere neue Mappen gehen nacheinander auf, nicht alle zugleich */if(!REIHE)REIHE=Date.now()+600;const t=Math.max(Date.now()+600,REIHE+rang*1100);setTimeout(los,t-Date.now())}},{threshold:.35});requestAnimationFrame(()=>io.observe(d))}else setTimeout(los,500)}
/* V19: Was beim Öffnen der Seite neu ist, merkt sich die Seite – auch wenn die Mappen danach neu gezeichnet werden (z. B. Hell/Dunkel), läuft die Animation noch */
const SPIEL=new Set();let NEU=null,REIHE=0;
/* V22: Ereignisse für die Forschung */
const melde=(a,d)=>{try{if(window.SP&&SP.melde)SP.melde(a,d)}catch(_){}};
const einmal=k=>{try{const s=JSON.parse(sessionStorage.getItem('stat_ev')||'{}');if(s[k])return false;s[k]=1;sessionStorage.setItem('stat_ev',JSON.stringify(s));return true}catch(_){return true}};
window.Statistik=function(el){const E=lade(),N=E.length,F=felder(E);let gesehen=0,hat=false;try{const v=localStorage.getItem('stat_frei');hat=v!==null;gesehen=+v||0}catch(_){}
 if(NEU===null){NEU=new Set();let z=0;F.forEach(f=>{if(f.frei){z++;if(z>gesehen&&(hat||z>1))NEU.add(f.t)}});NEU.forEach(t=>melde('karte_frei',{karte:t}))}
 el.innerHTML='';el.classList.add('stat');let frei=0,offen=null;
 const zu=()=>{if(!offen)return;const o=offen;offen=null;o.classList.add('geht');setTimeout(()=>{o.remove();if(GB){GB.stop();GB=null}},260)};
 let GB=null,RA=null;
 const auf=(f,i,von)=>{if(window.haptik)haptik(6);melde('karte_geoeffnet',{karte:f.t});const g=$e('div','stat stat-gross');g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-label',f.t);
  const kopf=$e('header','head sx');kopf.innerHTML='<button type="button" class="ringb" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>';
  const k=karte(f,i);if(von.classList.contains('um'))k.classList.add('um');g.append(kopf,k);document.body.append(g);offen=g;
  {const c=k.querySelector('canvas.em');if(c){if(window.EmotionBild)GB=EmotionBild(c,c._e,{gegen:true});else GB=zeichnen(k)}}
  const a=von.getBoundingClientRect(),b=k.getBoundingClientRect();if(b.width&&k.animate)k.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'});
  passen(g);if(k.classList.contains('um'))fit(k);
  k.querySelector('.ka').addEventListener('click',e=>{e.stopPropagation();dreh(k)});k.addEventListener('click',e=>e.stopPropagation());
  g.addEventListener('click',zu);kopf.querySelector('button').addEventListener('click',e=>{e.stopPropagation();zu()});kopf.querySelector('button').focus({preventScroll:true})};
 const esc_=e=>{if(e.key==='Escape')zu()};addEventListener('keydown',esc_);
 const naechste=F.find(f=>!f.frei&&f.braucht!==false)||F.find(f=>!f.frei);
 REIHE=0;let rg=0;/* V21: Reihenfolge von oben nach unten */F.forEach((f,i)=>{if(f.frei){frei++;const d=karte(f,i);d.dataset.t=f.t;if(NEU.has(f.t)&&!SPIEL.has(f.t))entsperren(d,rg++);else if(frei>gesehen)d.classList.add('neu');d.querySelector('.ka').addEventListener('click',()=>auf(f,i,d));el.append(d)}});
 /* V28: alle gesperrten Mappen mit eigenem Ladebalken – man sieht, wie viel noch kommt. Antippen blendet kurz ein, wie viele Emotionen bis zu dieser Mappe fehlen (neutral, nur Fortschritt). */
 let zn=frei;F.forEach(f=>{if(f.frei)return;const d=$e('div','k zu');d.style.setProperty('--n',zn++);const fehlt=Math.max(0,f.ab-N);
  const satz=fehlt?`Noch ${fehlt} ${fehlt===1?'Emotion':'Emotionen'} bis zu dieser Mappe.`:(f.ohne||'Diese Mappe öffnet sich, sobald es dazu etwas zu zeigen gibt.');
  d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','Gesperrte Mappe. '+satz);
  d.innerHTML=MAPPE(true)+SCHLOSS+`<span class="bahn" style="--p:${Math.max(0,Math.min(1,N/f.ab)).toFixed(3)}"><i></i></span><p class="hz" aria-hidden="true">${satz}</p>`;
  let T=0;const sag=()=>{if(window.haptik)haptik(6);melde('karte_gesperrt_getippt',{fehlt,mappe:f.t});clearTimeout(T);d.classList.add('sagt');T=setTimeout(()=>d.classList.remove('sagt'),2800)};
  d.addEventListener('click',sag);d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sag()}});
  el.append(d)});
 /* V12: kein Info-Satz bei leerem Archiv */
 /* lange Werte passen sich der Karte an */
 function passen(r){(r||el).querySelectorAll('.kw').forEach(w=>{w.style.fontSize='';const k=w.parentElement,pw=k.clientWidth-parseFloat(getComputedStyle(k).paddingLeft)*2;if(w.scrollWidth>pw){const fs=parseFloat(getComputedStyle(w).fontSize);w.style.fontSize=Math.max(12,fs*pw/w.scrollWidth-.3).toFixed(1)+'px'}})}
 const pa=()=>passen();requestAnimationFrame(pa);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pa);addEventListener('resize',pa);
 try{localStorage.setItem('stat_frei',String(frei))/* V23: nach den neuen Stufen kann es weniger freie geben */}catch(_){}
 RA=zeichnen(el);
 return {stop(){zu();if(RA)RA.stop();removeEventListener('keydown',esc_);removeEventListener('resize',pa)}}};
window.Statistik.familie=familie;
/* V18: Wochenrückblick – eine Karte mit der ganzen Woche zum Teilen. Gesperrt, bis an sieben Tagen archiviert wurde; jeder Tag füllt ein Stück der Leiste. */
window.Statistik.woche=function(el){const E=lade(),T=[...new Set(E.map(r=>tag(r.gespeichert)))].sort((a,b)=>a-b);el.innerHTML='';el.classList.add('woche');
 const WTK=['So','Mo','Di','Mi','Do','Fr','Sa'],heute=tag(Date.now());
 /* V20: Freigeschaltet nach sieben Tagen in Folge (einmal erreicht, bleibt er offen). Die Serie zählt bis heute oder gestern – heute kann man sie noch fortsetzen. */
 let S=0;if(T.length&&heute-T[T.length-1]<=864e5+36e5){S=1;for(let i=T.length-1;i>0;i--){if(Math.round((T[i]-T[i-1])/864e5)===1)S++;else break}}
 let frei=false;try{frei=localStorage.getItem('woche_frei')==='1'}catch(_){}if(S>=7){if(!frei)melde('woche_frei',{});frei=true;try{localStorage.setItem('woche_frei','1')}catch(_){}}S=Math.min(S,7);
 if(einmal((frei?'woche_':'wochezu_')+heute))melde(frei?'woche_angesehen':'woche_gesperrt_angesehen',frei?{}:{tage:Math.min(S,7)});
 if(!frei){const z=$e('div','zu');z.setAttribute('aria-label',`Wochenrückblick – ${S} von 7 Tagen in Folge archiviert. Antippen für mehr.`);
  let gest=0;try{gest=+localStorage.getItem('woche_tage')||0}catch(_){}
  const n=7-S,hHeute=T.length&&T[T.length-1]===heute;
  z.innerHTML=`<h3>Wochenrückblick</h3><div class="mitte">${SCHLOSS}<span class="sieben">${Array.from({length:7},(_,i)=>`<i class="${i<S?'voll':''}${i<S&&i>=gest&&gest>0?' heute':''}"></i>`).join('')}</span><p class="stand">${S} von 7 Tagen in Folge</p></div><p class="unten" aria-live="polite"></p>`;
  /* V23: Satz steht von Anfang an (unsichtbar) – beim Antippen springt nichts */
  const SATZ=S===0?'Archiviere an sieben Tagen in Folge, dann öffnet sich dein Rückblick.':`Noch ${n} ${n===1?'Tag':'Tage'} in Folge archivieren, dann öffnet sich dein Rückblick.${hHeute?'':' Heute zählt mit.'}`;z.querySelector('.unten').textContent=SATZ;
  try{localStorage.setItem('woche_tage',String(S))}catch(_){}
  /* V20: Antippen erklärt, was noch fehlt */
  z.setAttribute('role','button');z.tabIndex=0;
  const sag=()=>{if(window.haptik)haptik(6);melde('woche_gesperrt_getippt',{tage:S});const u=z.querySelector('.unten');
   u.classList.add('an');
   const l=z.querySelector('.sl');if(l&&l.animate)l.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg)'},{transform:'rotate(10deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(0)'}],{duration:420,easing:'ease-out'})};
  z.addEventListener('click',sag);z.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sag()}});
  el.append(z);return {stop(){}}}
 /* V20: Ist heute noch nichts archiviert, endet die Woche gestern – so zählt die gerade erreichte Serie ganz */
 const letzt=T.length?T[T.length-1]:heute,ende=letzt<heute&&heute-letzt<=864e5+36e5?letzt:heute;
 const tage=Array.from({length:7},(_,i)=>tag(ende-(6-i)*864e5+36e5*2)),W=E.filter(r=>{const t=tag(r.gespeichert);return t>=tage[0]&&t<=ende});
 const fv=xs=>{const cs=[];xs.forEach(r=>(r.endzustand.farben||[]).forEach(c=>cs.push(c)));if(!cs.length)return null;const u=[...new Set(cs)].slice(0,4);
  return u.length===1?u[0]:u.map((c,i)=>`radial-gradient(circle at ${[30,70,40,65][i]}% ${[30,40,75,70][i]}%,${c} 0%,${c} 22%,transparent 70%)`).join(',')+','+u[0]};
 const fm=famAnteil(W);
 const aktiv=tage.filter(t=>W.some(r=>tag(r.gespeichert)===t)).length;
 const hz=W.map(r=>r.endzustand.herzschlag).filter(h=>h&&h.quelle==='getippt'&&h.bpm),bpm=hz.length?Math.round(hz.reduce((a,h)=>a+h.bpm,0)/hz.length):null;
 const von=new Date(tage[0]),bis=new Date(ende),dd=(d,j)=>d.toLocaleDateString('de-DE',j?{day:'2-digit',month:'2-digit',year:'numeric'}:{day:'2-digit',month:'2-digit'});
 const k=$e('div','wk');
 k.innerHTML=`<div><h3>Deine Woche</h3><p class="wd">${dd(von,von.getFullYear()!==bis.getFullYear())} – ${dd(bis,true)}</p></div>
  <div class="tage">${tage.map(t=>{const xs=W.filter(r=>tag(r.gespeichert)===t),f=fv(xs);return `<span class="tg"><span class="fl${f?'':' leer'}"${f?` style="--f:${esc(f)}"`:''}></span>${WTK[new Date(t).getDay()]}</span>`}).join('')}</div>
  <div class="zl"><p>${W.length} ${W.length===1?'Emotion':'Emotionen'}</p><p>an ${aktiv} von 7 Tagen</p>${fm?`<p>meist ${esc(fm[0])}</p>`:''}${bpm?`<p>Herz ${bpm} pro Minute</p>`:''}</div>
  <button type="button" class="teil"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>Teilen</button>`;
 el.append(k);
 k.querySelector('.teil').addEventListener('click',()=>{melde('woche_geteilt',{});teilen({tage,W,WTK,dd,von,bis,aktiv,fm,bpm})});
 return {stop(){}}};
function teilen(o){const cs=getComputedStyle(document.documentElement),ink=cs.getPropertyValue('--ink').trim()||'#0b0b0c',bg=cs.getPropertyValue('--bg').trim()||'#e9e9e4',ff=getComputedStyle(document.body).fontFamily;
 const c=document.createElement('canvas'),W=1080,H=1350;c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle=ink;g.fillRect(0,0,W,H);g.fillStyle=bg;g.textBaseline='top';
 g.font=`540 84px ${ff}`;g.fillText('Deine Woche',80,90);g.font=`580 44px ${ff}`;g.fillText(`${o.dd(o.von)} – ${o.dd(o.bis)}`,80,200);
 const bw=(W-160-6*20)/7;o.tage.forEach((t,i)=>{const x=80+i*(bw+20),y=330,h=bw*1.6,xs=o.W.filter(r=>tag(r.gespeichert)===t),cols=[...new Set(xs.flatMap(r=>r.endzustand.farben||[]))].slice(0,4);
  g.save();g.beginPath();g.roundRect(x,y,bw,h,24);g.clip();
  if(cols.length){g.fillStyle=cols[0];g.fillRect(x,y,bw,h);cols.slice(1).forEach((cc,j)=>{const gx=x+bw*[.7,.4,.65][j],gy=y+h*[.4,.75,.7][j],rg=g.createRadialGradient(gx,gy,0,gx,gy,bw*.9);rg.addColorStop(0,cc);rg.addColorStop(.3,cc);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(x,y,bw,h)})}
  g.restore();if(!cols.length){g.strokeStyle=bg;g.lineWidth=5;g.beginPath();g.roundRect(x+2.5,y+2.5,bw-5,h-5,22);g.stroke()}
  g.fillStyle=bg;g.font=`580 40px ${ff}`;g.textAlign='center';g.fillText(o.WTK[new Date(t).getDay()],x+bw/2,y+h+24);g.textAlign='left'});
 g.font=`540 84px ${ff}`;let y=760;[`${o.W.length} ${o.W.length===1?'Emotion':'Emotionen'}`,`an ${o.aktiv} von 7 Tagen`].concat(o.fm?[`meist ${o.fm[0]}`]:[]).concat(o.bpm?[`Herz ${o.bpm} pro Minute`]:[]).forEach(t=>{g.fillText(t,80,y);y+=110});
 g.font=`640 44px ${ff}`;g.fillText('archive of emotions',80,H-130);
 c.toBlob(b=>{if(!b)return;const f=new File([b],'wochenrueckblick.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Meine Woche'}).catch(()=>{});
  else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='wochenrueckblick.png';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}},'image/png')}
})();
