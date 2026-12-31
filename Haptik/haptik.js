/* Haptik V1 – kurzes Vibrieren bei Berührungen.
   Android (Chrome, Firefox): navigator.vibrate – funktioniert auch auf der Webseite.
   iPhone: Safari kennt navigator.vibrate nicht. Ab iOS 18 gibt ein Schalter-Feld (<input type="checkbox" switch>) beim Umschalten
   ein kurzes Tippen der Taptic Engine – das wird hier unsichtbar ausgelöst. Klappt nur innerhalb einer Berührung.
   In einer echten App (z. B. mit Capacitor) später durch die System-Haptik ersetzen.
   haptik(ms, mindestAbstandMs) */
(function(){
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let lbl=null,last=0;
 function iosTipp(){if(!lbl){const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.id='haptik-schalter';i.tabIndex=-1;i.setAttribute('aria-hidden','true');
   i.style.cssText='position:fixed;left:-200px;top:0;opacity:0;pointer-events:none';lbl=document.createElement('label');lbl.htmlFor=i.id;lbl.setAttribute('aria-hidden','true');lbl.style.cssText=i.style.cssText;document.body.append(i,lbl)}
  lbl.click()}
 window.haptik=function(ms,min){ms=ms||8;min=min==null?45:min;const n=performance.now();if(n-last<min)return;last=n;
  try{if(navigator.vibrate&&navigator.vibrate(ms))return}catch(e){}
  if(ios)try{iosTipp()}catch(e){}};
})();
