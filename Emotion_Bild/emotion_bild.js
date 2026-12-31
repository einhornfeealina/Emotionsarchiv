/* emotion_bild V11: der helle Saum am Rand nimmt die Farbe der Emotion an (vorher immer rot-gelb – sah aus, als wären frühere Farben noch beigemischt). */
/* emotion_bild V9: Bewegung läuft nach einem Neustart nahtlos weiter (an der Uhr statt Zufallsstart).
*/
/* Emotion_Bild V8: Option {gross:z} – Emotion z-mal größer (Maß ist die schmalere Seite); Option {mitte:y} – senkrechte Mitte der Emotion als Anteil von oben (Standard .5), z. B. um sie zwischen Schrift zu setzen; das Raster rechnet bei gross so, dass die Vorab-Bilder genauso groß sind wie das laufende Bild. */
/* Emotion_Bild V7: Raster zeichnet auf Wunsch nur sichtbare Flächen ({nurSichtbar:true}), pausiert im Hintergrund und kann die Auflösung begrenzen ({dpr}). */
/* Emotion_Bild V6: auch das Raster (viele kleine Flächen) kann in der Gegenfarbe zeichnen ({gegen:true}) – für die Archivmappen im Profil. */
/* Emotion_Bild V5: Option {gegen:true} – zeichnet für eine Karte in der Gegenfarbe der Seite (schwarz im Hellen, weiß im Dunkeln). */
/* Emotion_Bild V4: senkrechte Formachse = Ebenen (wie Schlüssel V68) statt Verästelung. */
/* Emotion_Bild V3: Auflösung höchstens 1,5-fach (weich gezeichnet, sieht gleich aus, spart gut die Hälfte Rechenzeit).
   Emotion_Bild V2 – zeigt archivierte Emotionen bewegt, genau wie beim Formen (gleicher Shader wie Schlüssel V38).
   V2: Zeichner und Zustand getrennt → viele Emotionen mit EINEM WebGL-Zeichner (Kalender-Raster; Browser erlauben nur wenige WebGL-Flächen).
   EmotionBild(canvas, eintrag)            → eine Emotion, eigene Fläche, läuft bis .stop()
   EmotionBild.raster([{ziel, eintraege}]) → viele kleine 2D-Flächen; ein versteckter Zeichner malt reihum, Ausschnitt mittig (Emotion füllt die Zelle).
                                             mehrere Einträge an einem Tag wechseln sich ab.
   Hintergrund durchsichtig – der Grund ist die Seite. Hell/Dunkel aus dem Theme (Ereignis „modus“). */
(function(){
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 uR;uniform float uZ;uniform vec2 uM;uniform float uT,uF,uK,uB,uL;uniform vec4 uSd;uniform vec3 uAvg;uniform float uBr,uHb,uMode;uniform vec3 uC[6];uniform float uS[6];uniform int uN;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.02+vec3(17.,9.,5.);a*=.5;}return s/.875;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
uniform float uTm,uFl,uOn,uV;uniform vec3 uBg;uniform float uLt;uniform vec2 uJ;float tm(){return uTm;}
float blobF(vec2 q,float t){float r=length(q),a=atan(q.y,q.x);
 return .34+.075*sin(3.*a+uSd.x*6.28+t*.9)+.05*sin(5.*a-uSd.y*6.28-t*1.3)+.03*sin(8.*a+t*2.)-r;}
float bandF(vec2 q,float t){vec2 b=rot(uSd.x*1.6-.8)*q;
 float x0=.18*sin(b.y*3.4+uSd.y*6.28+t*.9)+.06*sin(b.y*7.+t*1.7);
 float tp=1.-smoothstep(.05,.8,abs(b.y));
 return min((.12+.045*sin(b.y*5.+t))*tp+.012-abs(b.x-x0),.7-abs(b.y));}
float butterF(vec2 q,float t){vec2 m=vec2(abs(q.x),q.y);float r=length(m),a=atan(m.y,m.x);
 float fl=.06*sin(t*2.2);
 float rw=mix(.42,.06,uK);
 float up=.46*exp(-pow((a-.55-fl)/(.42+.12*(1.-uK)),2.));
 float lo=.30*exp(-pow((a+.75+fl)/(.34+.1*(1.-uK)),2.));
 float ray=.55*exp(-pow((abs(a)-1.5708)/(rw*.35+.02),2.))*(a>0.?1.:.75);
 return .07+max(up,max(lo,ray))-r;}
float sparkF(vec2 q,float t){float r=length(q),a=atan(q.y,q.x);
 float ex=mix(4.,140.,uK*uK);
 float m=pow(abs(cos(2.*a)),ex)*(.72+.28*abs(sin(a)));
 float d=pow(abs(cos(2.*a+.785)),ex*1.4)*.55;
 float f=pow(abs(cos(6.*a+uSd.z*3.)),ex*2.)*(.3+.25*sin(a*5.+uSd.y*6.28+t*1.5));
 float tw=.92+.08*sin(t*3.+a*4.);
 return .035+.82*max(m,max(d,f))*tw-r;}
/* V8: Verästelung wächst aus dem Rand der jeweiligen Form heraus – gerade, strahlenförmig, nach außen immer feiner.
   Sie folgt damit der Form (rund/spitz) und der Kontur (weich = breite, verwischte Ausläufer; klar = feine Linien).
   Winkelrauschen liegt auf einem Kreis, damit es keine Naht gibt. */
float rdg(float x){return 1.-abs(2.*x-1.);}
float tendr(vec2 q,float o,float v){
 float a=atan(q.y,q.x);vec2 cs=vec2(cos(a),sin(a));float t=tm()*.12;
/* V11: rund/spitz prägt auch die Verästelung – rund: wenige, weiche Hauptäste; spitz: viele feine Strahlen.
   Kürzer als in V8, damit die Grundform auch oben im Feld sichtbar bleibt. */
 float sp=uF;
 float w=mix(.78,.965,uK)+.015*sp;
 float l1=smoothstep(w,1.,rdg(ns(cs*mix(2.,3.6,sp)+uSd.xy*9.+t)));
 float l2=smoothstep(w+.008,1.,rdg(ns(cs*mix(4.,7.,sp)+uSd.zw*9.-t)))*smoothstep(.01,.09,o)*mix(.25,1.,sp);
 float l3=smoothstep(w+.016,1.,rdg(ns(cs*13.+uSd.yx*9.+t*.7)))*smoothstep(.06,.18,o)*sp;
 float arm=max(l1,max(l2*.82,l3*.62));
 return arm*(.02+.17*v)-o;}
float field(vec2 q){
 float t=tm();float f=uF*4.;
 float A,B,k;
 if(f<1.){A=.38-length(q);B=blobF(q,t);k=f;}
 else if(f<2.){A=blobF(q,t);B=bandF(q,t);k=f-1.;}
 else if(f<3.){A=bandF(q,t);B=butterF(q,t);k=f-2.;}
 else{A=butterF(q,t);B=sparkF(q,t);k=f-3.;}
 float base=mix(A,B,smoothstep(0.,1.,k));
 return base;/* V4: Ebenen siehe main */
}
vec3 pal(float x,float bw){vec3 c=uC[0];
 for(int i=1;i<6;i++){if(i<uN)c=mix(c,uC[i],smoothstep(uS[i]-bw,uS[i]+bw,x));}
 return c;
}
void main(){
 vec2 p=(gl_FragCoord.xy-uM*uR)/min(uR.x,uR.y)*1.8/uZ;
 /* V7: kein sichtbarer Rahmen – die Emotion blendet vor dem Bildrand weich aus */
 vec2 gc=gl_FragCoord.xy;float em=smoothstep(0.,.2,min(min(gc.x,uR.x-gc.x),min(gc.y,uR.y-gc.y))/min(uR.x,uR.y));
 float t=tm();
 /* Die Form bewegt sich selbst: sie wandert, dreht sich leicht und verformt sich aus sich heraus.
    Das Rauschen hängt an der Form (Objektraum) und entwickelt sich in der Zeit, statt durchs Bild zu ziehen. */
 vec2 wan=vec2(sin(t*.23+uSd.x*6.),cos(t*.19+uSd.y*6.))*(.02+.07*uB);
 vec2 o=rot(.35*sin(t*.17+uSd.z*6.)*(.3+uB))*(p+uJ-wan);
 float rr=length(o)+1e-4;vec2 nr=o/rr,tg=vec2(-nr.y,nr.x);
 float amp=.03+.85*pow(uB,1.5);
 float a1=fbm3(vec3(o*1.5+uSd.xy*9.,t*.32))-.5;
 float a2=fbm3(vec3(o*1.5+uSd.zw*9.+5.,t*.32+3.))-.5;
 vec2 q=o+(nr*a1*1.2+tg*a2*.8)*amp;
 float c1=fbm3(vec3(q*3.+uSd.xy*4.,t*.5+7.))-.5;
 float c2=fbm3(vec3(q*3.+uSd.zw*4.+2.,t*.5+11.))-.5;
 vec2 off=vec2(c1,c2)*(.03+.38*uB*uB*uB)*mix(.4,1.,uK);
 q+=off;
 float sw=uB*(1.2+1.2*uB)*sin(t*.3+uSd.x*6.)*exp(-length(q)*2.4);
 q=rot(sw)*q;
 /* Wut: unregelmäßige Zacken, die aus der Form herausschießen */
 vec2 qn=normalize(q+1e-4);
 float rn=fbm3(vec3(qn*2.6+uSd.xy*3.,t*.9));
 float ridge=pow(1.-abs(2.*rn-1.),5.);
 q-=qn*ridge*.22*uB*uB*uB*smoothstep(.05,.3,length(q));
 float breath=uBr;
 q*=1.-(.06+.03*uB)*breath-.014*uHb;
 float uX=smoothstep(.72,1.,uK);float e=mix(.42,.035,uK);
 float fd=field(q)+(fbm(q*22.+tm()*.2)-.5)*.022*uK;
 float d=smoothstep(-e,e*.6,fd);
 vec2 dir=vec2(cos(uSd.x*6.28),sin(uSd.x*6.28));
 float depth=1.-clamp(fd/.32,0.,1.);
 float ph=mix(depth,.5+dot(q,dir)*1.1,.45)+(fbm3(vec3(q*2.2+uSd.zw*7.,t*.22))-.5)*(.5+1.1*uB);
 float phc=clamp(ph,0.,1.);
 if(uMode>.5){gl_FragColor=vec4(phc,d,0.,1.);return;}
 vec3 col=pal(phc,mix(.3,.025,uK));vec3 gcol=pal(phc,.3);
 /* Füllung: nur Palettenfarben. Kontur wirkt NUR hier (Kante, Kontrast, Fugen) */
 vec3 fc=col;
 float flu=max(fc.r,max(fc.g,fc.b))+1e-4;float flc=mix(flu,flu*flu*(3.-2.*flu),.6);fc*=flc/flu;
 vec3 c=fc*smoothstep(0.,.7,d);
 float hl=pow(max(0.,1.-length(q-vec2(-.13,.15))/.34),2.)*smoothstep(0.,.12,fd);
 c+=fc*hl*uK*.3;
 float kr=smoothstep(e*.8,0.,abs(fd))*uK*uK;
 c+=fc*kr*.35;
 float fug=0.;for(int i=1;i<6;i++){if(i<uN)fug=max(fug,smoothstep(.02,0.,abs(phc-uS[i])));}
 c*=1.-fug*uK*uK*uK*.18;
 /* Licht: unabhängig von der Kontur, gemessen ab dem sichtbaren Rand */
 /* Leuchten von innen: zur Mitte hin heller und leicht aufgehellt, zum Rand hin satter und dunkler */
 float inn=smoothstep(-.05,.4,fd);
 c*=mix(.8,1.,inn);
 c*=(1.+inn*inn*uL*(.45+.25*uHb))*mix(1.,uFl,.6);
 float ev=e*.55;
 float fdS=field(q-off*1.2);
 float ou=max(-fdS-ev*.4,0.);
 float cov=1.-smoothstep(-ev-.02,-ev+.04,fdS);
 float pu=uHb*uL;
 float bl=exp(-ou*mix(9.,7.5,pu)-ou*ou*10.)*(1.-d);/* V12: klingt gleichmäßig bis null aus, kein Plateau */
 c+=gcol*bl*(.75+.35*pu)*uFl;/* V8: Puls weniger hell */
 float far=smoothstep(.0,.12,ou);
 float g=exp(-ou*mix(7.,6.,pu)-ou*ou*12.);
 c+=vec3(1.,.97,.93)*g*far*(.32+.5*uL+.15*pu)*(1.-d)*uFl;
 /* Prisma-Saum, ebenfalls unabhängig von der Kontur */
 float k1=.06;
 float dr=smoothstep(-.03,.02,field((q-off)*(1.-k1))+ev);
 float dy=smoothstep(-.03,.02,field((q-off)*(1.-k1*.5))+ev);
 float d0=smoothstep(-.03,.02,fdS+ev);
 c+=mix(gcol,vec3(1.),.3)*(max(dr-dy,0.)+max(dy-d0,0.)*.8)*cov*.9*uL;/* V128/V11: Saum in der eigenen Farbe – vorher fest rot-gelb, das wirkte wie eine alte, noch beigemischte Farbe */
 /* V4: Ebenen um den Kern */
 float A=d;float lv=clamp(uV,0.,1.);
 for(int i=1;i<=3;i++){float fi=float(i);
  float w=smoothstep((fi-1.)*.28+.04,fi*.28+.08,lv);
  float sc=1.+.42*fi*w;float ei=e+.06*fi*fi;
  float la=smoothstep(-ei,ei*.6,field(q/sc)*sc)*w*(1.-.2*fi);
  vec3 lc=pal(clamp(.2+.3*fi,0.,1.),.3)*(1.02-.1*fi);
  c+=lc*la*(1.-A);A+=la*(1.-A);}
 /* Hintergrund mit leisem Schimmer */
 float dm=A*em*uOn;c*=uOn*em;
 vec3 bg=uBg+.03*(.5+.5*cos(6.2831*(p.y*.3+p.x*.18+uT*.012+vec3(0.,.33,.67))))*max(0.,1.-.7*length(p));

 float m=max(c.r,max(c.g,c.b));c/=max(1.,1.+(m-1.)*.85);c=clamp(c,0.,1.);
 gl_FragColor=vec4(c,dm);/* Deckkraft der Form – damit auch dunkle Farben auf hellem Grund sichtbar bleiben */
}`;
const BFS=`precision highp float;uniform sampler2D uTx,uBl;uniform vec2 uDir,uRes;uniform float uG,uT,uBA,uCl,uBM,uLt;uniform vec3 uBgC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec4 s=vec4(0.);float ws=0.;
 for(int i=-6;i<=6;i++){float f=float(i);float w=exp(-f*f/18.);s+=texture2D(uTx,uv+uDir*f)*w;ws+=w;}
 vec3 c=s.rgb/ws;float al=s.a/ws;
 if(uG>.5){float l=dot(c,vec3(.2126,.7152,.0722))+1e-4;float k=clamp(l*smoothstep(0.,.12,l)*1.03,0.,1.);/* V12: weicher Fuß statt harter Schwelle */float l2=mix(k,k*k*(3.-2.*k),.75);c*=l2/l;
 float l3=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(l3),c,1.18),0.,1.);
 vec3 bb=texture2D(uBl,uv).rgb*uBM;
 float la=dot(c,vec3(.2126,.7152,.0722))+1e-4,lb=dot(bb,vec3(.2126,.7152,.0722));
 float cmx=max(c.r,max(c.g,c.b)),cmn=min(c.r,min(c.g,c.b));float mw=4.*la*(1.-la)*smoothstep(.2,.55,(cmx-cmn)/(cmx+1e-4));float ln=max(0.,la+clamp(la-lb,-.3,.3)*uCl*mw);c*=ln/la;float mx=max(c.r,max(c.g,c.b));c/=max(1.,mx);
 vec3 bl=bb*uBA;c=1.-(1.-c)*(1.-bl);}
 /* V5: auf hellem Grund wie Farbe auf Papier auflegen (dunkler Grund: unverändert) */
 /* V8: in beiden Modi wie Farbe auf Papier auflegen – Grund exakt in Seitenfarbe, Körnung nur in der Emotion (kein sichtbarer Rahmen) */
 if(uG>.5){float br=max(c.r,max(c.g,c.b));float a=max(smoothstep(0.,1.,clamp(al,0.,1.)),clamp(br*1.15,0.,1.));float oa=uLt>.5?a:clamp(br*1.05,0.,1.);c+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.055*oa;
 /* V12: dunkler Grund – Emotion aufhellend auflegen, damit es um die Form nie dunkler als die Seite wird; heller Grund – wie Farbe auf Papier */
 /* V13: keinen Grund mehr malen – Fläche ist außerhalb der Emotion durchsichtig, der Grund ist die Seite selbst.
    So kann keine Kante entstehen (Browser rechnen Farben von WebGL und Seite unterschiedlich um).
    Hell: Deckkraft wie Farbe auf Papier. Dunkel: Deckkraft = Helligkeit, wirkt wie Licht auf dunklem Grund. */
 /* V14: vormultipliert ausgeben (Farbe schon mit Deckkraft verrechnet) – V13 teilte durch die Deckkraft, was manche Browser als weiße Fläche zeigten */
 gl_FragColor=vec4(clamp(c,0.,oa),oa);return;}gl_FragColor=vec4(c,al);}`;
const rgb=hx=>{hx=String(hx||'');return /^#[0-9a-f]{6}$/i.test(hx)?[1,3,5].map(i=>parseInt(hx.substr(i,2),16)/255):null};
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const still=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
function theme(){const cs=getComputedStyle(document.documentElement),bg=rgb(cs.getPropertyValue('--shader-bg').trim())||[.02,.02,.028],
  ne=rgb(cs.getPropertyValue('--form-neutral').trim())||[.35,.35,.376];return {bg,neutral:ne,lt:(.2126*bg[0]+.7152*bg[1]+.0722*bg[2])>.5?1:0}}
let TH=theme();addEventListener('modus',()=>{TH=theme()});
/* Zustand einer Emotion (läuft in ihrer eigenen Zeit) */
function zustand(r){const z=(r&&r.endzustand)||{},rg=z.regler||{},cols=(z.farben||[]).slice(0,6),w0=(z.anteile||cols.map(()=>1)).slice(0,cols.length),ws=w0.reduce((a,b)=>a+b,0)||1;
 return {cols,w:w0.map(v=>v/ws),cur:{form:+rg.form||0,ver:+rg.verzweigung||0,kontur:rg.kontur==null?.5:+rg.kontur,bew:+rg.bewegung||0,licht:.75},
  sd:Array.isArray(r&&r.seed)&&r.seed.length>=4?r.seed:[.31,.62,.17,.83],alt:(r&&r.darstellung&&r.darstellung.leuchten)==='alt',
  bpm:(z.herzschlag&&+z.herzschlag.bpm)||72,lastT:null,bph:null,brph:0,tph:null,spk:0,fls:1,jx:0,jy:0,stops:[0,.4,.7,.8,.9,.95],fc:0}}
/* Zeichner: ein WebGL-Kontext, zeichnet einen Zustand in seine Fläche */
function Zeichner(cv){
 const gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl||gl.isContextLost())return null;
 /* V10: freigegebener Kontext darf wiederhergestellt werden – sonst bleibt eine wiederverwendete Fläche (Vorschau, große Karte) beim zweiten Öffnen weiß */if(!cv._lh){cv._lh=1;cv.addEventListener('webglcontextlost',e=>e.preventDefault())}
 function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const al=gl.getAttribLocation(pr,'p');
 const U={};['uR','uT','uF','uK','uB','uL','uSd','uC','uS','uN','uBr','uHb','uMode','uTm','uFl','uJ','uOn','uBg','uLt','uV','uZ','uM'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));let ZZ=1,MX=.5,MY=.5;
 const bp=gl.createProgram();gl.attachShader(bp,sh(gl.VERTEX_SHADER,VS));gl.attachShader(bp,sh(gl.FRAGMENT_SHADER,BFS));gl.linkProgram(bp);
 const bal=gl.getAttribLocation(bp,'p');
 const BU={};['uTx','uDir','uRes','uG','uT','uBl','uBA','uCl','uBM','uLt','uBgC'].forEach(n=>BU[n]=gl.getUniformLocation(bp,n));
 function mkT(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR));
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));return {t,f:gl.createFramebuffer()}}
 const RT=[mkT(),mkT(),mkT()];let GW=0,GH=0;
 function groesse(w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));if(w===GW&&h===GH)return;GW=cv.width=w;GH=cv.height=h;
  RT.forEach(o=>{gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0)});gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 let BM=1,K=.5;
 function pass(src,dst,dx,dy,g,tt){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,GW,GH);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(BU.uTx,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g>.5?RT[2].t:null);gl.uniform1i(BU.uBl,1);
  gl.uniform1f(BU.uBA,g>.5?.42:0.);gl.uniform1f(BU.uBM,BM);gl.uniform1f(BU.uLt,TH.lt);gl.uniform3fv(BU.uBgC,TH.bg);gl.uniform1f(BU.uCl,g>.5?(.6+1.3*Math.pow(Math.max(0,(K-.7)/.3),2)):0.);gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(BU.uDir,dx/GW,dy/GH);gl.uniform2f(BU.uRes,GW,GH);gl.uniform1f(BU.uG,g);gl.uniform1f(BU.uT,tt);gl.drawArrays(gl.TRIANGLES,0,3)}
 const MS=64,fb=gl.createFramebuffer(),tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,MS,MS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const px=new Uint8Array(MS*MS*4);
 function measure(S){const w=S.w;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,MS,MS);gl.uniform2f(U.uR,MS,MS);gl.uniform1f(U.uMode,1);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,MS,MS,gl.RGBA,gl.UNSIGNED_BYTE,px);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.uniform1f(U.uMode,0);
  const h=new Float32Array(256);let tot=0;for(let i=0;i<px.length;i+=4){const d=Math.min(1,px[i+1]/255/.75);const v=d*d*(3-2*d);h[px[i]]+=v;tot+=v}
  if(tot<1e-3)return;const tg=[];let a=0;for(let i=0;i<w.length;i++){tg.push(a);a+=w[i]}
  let cum=0,j=1;const ns=[0];for(let b=0;b<256&&j<w.length;b++){cum+=h[b]/tot;while(j<w.length&&cum>=tg[j]){ns.push((b+.5)/255);j++}}
  while(ns.length<w.length)ns.push(1);for(let i=0;i<w.length;i++)S.stops[i]=(S.fc<10?ns[i]:S.stops[i]+(ns[i]-S.stops[i])*.35)}
 const cc=new Float32Array(18),st=new Float32Array(6);
 function zeichne(S){const n=S.cols.length,cur=S.cur;gl.useProgram(pr);gl.uniform1f(U.uZ,ZZ);gl.uniform2f(U.uM,MX,MY);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  cc.fill(0);for(let i=0;i<n;i++)cc.set(rgb(S.cols[i])||TH.neutral,i*3);if(!n)cc.set(TH.neutral,0);
  gl.uniform3fv(U.uBg,TH.bg);gl.uniform1f(U.uLt,TH.lt);
  const nt=performance.now()/1000,dt=S.lastT==null?.016:Math.min(.1,nt-S.lastT);S.lastT=nt;
  /* V9: Bewegung hängt an der Uhr statt an einem Zufallsstart – wird ein Bild neu gestartet (Scrollen, Ansicht wechseln), läuft es nahtlos weiter statt zu springen */if(S.tph==null){S.tph=S.sd[0]*20+nt*(.1+3.8*Math.pow(cur.bew,1.4));S.bph=(nt*S.bpm/60)%1;S.brph=(nt*S.bpm/60/4.5)%1}
  S.bph=(S.bph+dt*S.bpm/60)%1;S.brph=(S.brph+dt*S.bpm/60/4.5)%1;
  const hb=.7*(Math.exp(-Math.pow((S.bph-.08)/.11,2))+.5*Math.exp(-Math.pow((S.bph-.32)/.13,2)));
  gl.uniform1f(U.uHb,Math.min(1,hb));gl.uniform1f(U.uBr,Math.sin(S.brph*6.2832));
  gl.uniform1f(U.uT,nt%1000);const an=Math.pow(cur.bew,2.2);
  if(Math.random()<dt*(.4+2.5*an)*an)S.spk=Math.max(S.spk,.6+Math.random()*2.4);S.spk*=Math.exp(-dt*3.5);
  S.tph+=dt*(.1+3.8*Math.pow(cur.bew,1.4))*(1+S.spk*an*1.6);gl.uniform1f(U.uTm,S.tph);
  const ft=1+an*((Math.random()-.5)*.5-(Math.random()<.04*an?.45:0))-S.spk*an*.15;S.fls+=(ft-S.fls)*.5;gl.uniform1f(U.uFl,S.fls);
  const js=.012*an*(.25+S.spk);S.jx+=((Math.random()-.5)*js-S.jx)*.6;S.jy+=((Math.random()-.5)*js-S.jy)*.6;gl.uniform2f(U.uJ,S.jx,S.jy);
  gl.uniform1f(U.uF,cur.form);gl.uniform1f(U.uV,cur.ver);gl.uniform1f(U.uK,cur.kontur);gl.uniform1f(U.uB,cur.bew);gl.uniform1f(U.uL,cur.licht);
  gl.uniform4f(U.uSd,S.sd[0],S.sd[1],S.sd[2],S.sd[3]);gl.uniform3fv(U.uC,cc);gl.uniform1i(U.uN,Math.max(1,n));gl.uniform1f(U.uOn,1);
  st.fill(0);for(let i=0;i<n;i++)st[i]=S.stops[i];gl.uniform1fv(U.uS,st);if(S.fc%4===0)measure(S);S.fc++;for(let i=0;i<n;i++)st[i]=S.stops[i];gl.uniform1fv(U.uS,st);
  gl.uniform2f(U.uR,GW,GH);gl.bindFramebuffer(gl.FRAMEBUFFER,RT[0].f);gl.viewport(0,0,GW,GH);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(bp);gl.enableVertexAttribArray(bal);gl.vertexAttribPointer(bal,2,gl.FLOAT,false,0,0);
  K=cur.kontur;BM=S.alt?0:1-sstep(.6,.95,cur.kontur);
  const R=Math.pow(1-cur.kontur,1.4)*.028*Math.min(GW,GH),sp=R/4.2,bs=.045*Math.min(GW,GH)/3;
  if(!S.alt){pass(RT[0],RT[1],bs,0,0,nt%1000);pass(RT[1],RT[2],0,bs,0,nt%1000)}
  if(sp>.3){pass(RT[0],RT[1],sp*1.3,0,0,nt%1000);pass(RT[1],null,0,sp*1.3,1,nt%1000)}else pass(RT[0],null,0,0,1,nt%1000)}
 return {gl,groesse,zeichne,zoom(z){ZZ=z||1},mitte(x,y){MX=x;MY=y},weg(){const e=gl.getExtension('WEBGL_lose_context');if(e){cv._lc=e;e.loseContext()}}}}

/* eine Emotion, eigene Fläche */
/* V5: EmotionBild(cv, eintrag, {gegen:true}) – für Karten in der Gegenfarbe der Seite (hell: schwarze Karte, dunkel: weiße Karte). Grund = Schriftfarbe der Seite. */
function gegenTheme(){const cs=getComputedStyle(document.documentElement),bg=rgb(cs.getPropertyValue('--ink').trim())||[.92,.92,.9],ne=rgb(cs.getPropertyValue('--form-neutral').trim())||[.35,.35,.376];
 return {bg,neutral:ne,lt:(.2126*bg[0]+.7152*bg[1]+.0722*bg[2])>.5?1:0}}
window.EmotionBild=function(cv,r,o){o=o||{};
 /* V10: Fläche hatte schon ein Bild, dessen Kontext freigegeben wurde → erst wiederherstellen, dann starten */
 const alt=cv._lh&&cv.getContext('webgl');if(alt&&alt.isContextLost()){let echt=null,ab=false;
  cv.addEventListener('webglcontextrestored',()=>{if(ab){const e=alt.getExtension('WEBGL_lose_context');if(e){cv._lc=e;e.loseContext()}return}echt=EmotionBild(cv,r,o)},{once:true});
  const e=cv._lc;cv._lc=null;if(e)try{e.restoreContext()}catch(_){}
  return {stop(){ab=true;if(echt)echt.stop()}}}
 const Z=Zeichner(cv);if(!Z)return {stop(){}};const S=zustand(r);if(o.gross)Z.zoom(o.gross);if(o.mitte!=null)Z.mitte(.5,1-o.mitte);let raf=0,aus=false,GT=o.gegen?gegenTheme():null;
 const neuT=()=>{if(o.gegen)GT=gegenTheme()};addEventListener('modus',neuT);
 const gr=()=>{const dpr=Math.min(devicePixelRatio||1,1.5),r=cv.getBoundingClientRect(),b={width:cv.clientWidth||r.width,height:cv.clientHeight||r.height};Z.groesse(b.width*dpr,b.height*dpr)};/* V8: Layoutgröße ohne Skalierung messen – sonst wird ein verkleinert gestartetes Bild pixelig */gr();const ro=new ResizeObserver(gr);ro.observe(cv);
 (function frame(){if(aus)return;if(GT){const alt=TH;TH=GT;Z.zeichne(S);TH=alt}else Z.zeichne(S);if(!still())raf=requestAnimationFrame(frame)})();
 return {stop(){aus=true;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('modus',neuT);Z.weg()}}};

/* viele kleine Flächen (Kalender-Raster): ein Zeichner, reihum */
window.EmotionBild.raster=function(liste,o){o=o||{};const AUS=o.ausschnitt||.62,PRO=o.proBild||3,WECHSEL=o.wechsel||6000;
 const cv=document.createElement('canvas'),Z=Zeichner(cv);if(!Z||!liste.length)return {stop(){}};
 let GT=o.gegen?gegenTheme():null;const neuT=()=>{if(o.gegen)GT=gegenTheme()};addEventListener('modus',neuT);/* V6: Raster auch in Gegenfarbe (Karten) */
 const F=liste.map(({ziel,eintraege,mitte})=>({ziel,mitte,ctx:ziel.getContext('2d'),S:eintraege.map(zustand),i:0,sicht:true,fertig:false}));let raf=0,aus=false,k=0,t0=performance.now();
 /* V7: nur sichtbare Flächen zeichnen (alle anderen einmal, dann Pause) und Auflösung begrenzen – hält die Seite flüssig */
 let io=null;if(o.nurSichtbar&&'IntersectionObserver' in window){io=new IntersectionObserver(es=>es.forEach(e=>{const f=F.find(x=>x.ziel===e.target);if(f)f.sicht=e.isIntersecting}),{rootMargin:'40px'});F.forEach(f=>io.observe(f.ziel))}
 const DPR=o.dpr||1.5;
 function frame(){if(aus)return;const dpr=Math.min(devicePixelRatio||1,DPR);
  if(document.hidden){raf=requestAnimationFrame(frame);return}
  const Q=F.filter(f=>f.sicht||!f.fertig);if(!Q.length){raf=requestAnimationFrame(frame);return}
  const n=Math.min(Q.length,PRO),ws=Math.floor((performance.now()-t0)/WECHSEL);
  for(let m=0;m<n;m++){const f=Q[k++%Q.length],b=f.ziel.getBoundingClientRect();f.fertig=true;if(b.width<2)continue;
   const w=Math.round(b.width*dpr),h=Math.round(b.height*dpr);if(f.ziel.width!==w||f.ziel.height!==h){f.ziel.width=w;f.ziel.height=h}
   const G=Math.round(Math.max(w,h)/AUS);Z.groesse(G,G);if(o.gross)Z.zoom(o.gross*Math.min(w,h)/G);{const sh0=G*AUS*h/Math.max(w,h),m=f.mitte!=null?f.mitte:.5;Z.mitte(.5,1-((G-sh0)/2+m*sh0)/G)}/* V8: gleiche Mitte wie das laufende Bild */f.i=ws%f.S.length;if(GT){const alt=TH;TH=GT;Z.zeichne(f.S[f.i]);TH=alt}else Z.zeichne(f.S[f.i]);
   const sw=G*AUS*w/Math.max(w,h),sh=G*AUS*h/Math.max(w,h);f.ctx.clearRect(0,0,w,h);f.ctx.drawImage(cv,(G-sw)/2,(G-sh)/2,sw,sh,0,0,w,h)}
  if(!still()||F.some(f=>!f.fertig))raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
 return {stop(){aus=true;cancelAnimationFrame(raf);removeEventListener('modus',neuT);if(io)io.disconnect();Z.weg()}}};
})();
