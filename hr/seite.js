'use strict';
const $=i=>document.getElementById(i),q=(s,e=document)=>[...e.querySelectorAll(s)];
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const kl=(x,a=0,b=1)=>Math.max(0,Math.min(1,(x-a)/(b-a))),weich=x=>x*x*(3-2*x),grenze=(x,m)=>Math.max(-m,Math.min(m,x));
document.documentElement.classList.add('js');

/* Kritisch gedämpfte Feder, exakt gelöst: läuft auf 60 und 120 Hz gleich, Ziel jederzeit änderbar. */
function feder(o,z,w,t){if(ruhig){o.x=z;o.v=0;return}const d=o.x-z,c=o.v+w*d,e=Math.exp(-w*t);o.x=z+(d+c*t)*e;o.v=(o.v-w*c*t)*e}
const F=(x=0)=>({x,v:0});

/* Eine Schleife für alles. Eine Szene rechnet nur, solange sie sichtbar ist und sich etwas bewegt. */
const szenen=[];let laeuft=0,vor=0;
function szene(el,bild){const s={el,bild,sichtbar:false,wach:false,weck(){if(!s.wach){s.wach=true;s.neu=true}if(s.sichtbar&&!laeuft){vor=0;laeuft=requestAnimationFrame(lauf)}}};szenen.push(s);
 new IntersectionObserver(e=>{s.sichtbar=e.at(-1).isIntersecting;if(s.sichtbar)s.weck()},{rootMargin:'8%'}).observe(el);return s}
function lauf(n){const t=vor?Math.min(.05,(n-vor)/1000):1/60;vor=n;let an=false;
 for(const s of szenen)if(s.sichtbar&&s.wach){s.wach=s.bild(t,n)!==false;an=an||s.wach}
 laeuft=an?requestAnimationFrame(lauf):0}
const zeig=(stapel,i)=>[...stapel.children].forEach((e,j)=>e.classList.toggle('da',i===j));
const druck=(k,i)=>k.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));

/* Hintergrund: Die Farbe geht mit dem Scrollen weich in die nächste über. */
const grund=document.createElement('div');grund.style.cssText='position:fixed;inset:0;z-index:-1;will-change:background-color';document.body.prepend(grund);
const teile=q('section'),rgb=teile.map(s=>s.dataset.farbe.match(/\w\w/g).map(h=>parseInt(h,16)));let oben=[];
function farbe(){const m=scrollY+innerHeight/2,b=innerHeight*.42;let c=rgb[0];for(let i=1;i<teile.length;i++){const k=weich(kl(m,oben[i]-b,oben[i]+b));if(!k)break;c=c.map((v,j)=>v+(rgb[i][j]-v)*k)}grund.style.backgroundColor=`rgb(${c.map(v=>v.toFixed(1))})`}

/* Hängende Ausweise: Pendel an einem weichen Band, fester Rechenschritt 1/240 s mit Zwischenbild. */
const H=1/240,NS='http://www.w3.org/2000/svg';
function haengen(B,D,lage,wahl){
 const S=document.createElementNS(NS,'svg');S.setAttribute('aria-hidden','true');B.append(S);
 let w,h,zieh=null,rest=0,still=0,band=8;
 const a=D.map((d,i)=>{const e=document.createElement('button');e.className='a'+(d.frei?' frei':'');e.style.setProperty('--f',d.farbe);if(D.length>1)e.setAttribute('aria-pressed','false');e.setAttribute('aria-label',`${d.ort}: ${d.zahl} ${d.was}`);if(d.zahl.length>5)e.style.setProperty('--z',.27);
  e.innerHTML=`<span class="clip"></span><span class="k"><span class="ort">${d.ort.replace('&','&amp;')}</span><span class="zahl">${d.zahl}</span><span class="was">${d.was}</span><span class="kurz">${d.kurz||''}</span>${d.innen||''}</span>`;B.append(e);
  const p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',d.farbe);p.setAttribute('stroke-linejoin','round');S.append(p);
  const o={e,p,i,x:0,y:0,vx:0,vy:0,r:0,vr:0,t:0,vt:0,l:F(0),warte:i*.07};o.a={x:0,y:0,r:0,t:0};
  e.onpointerdown=ev=>{if(ev.button)return;e.setPointerCapture(ev.pointerId);zieh={o,dx:ev.clientX-o.x,dy:ev.clientY-o.y,h:[],sx:ev.clientX,sy:ev.clientY};q('.a',B).forEach(x=>x.style.zIndex='');e.style.zIndex=5;s.weck();wahl?.(i,o,'griff')};
  e.onpointermove=ev=>{if(zieh?.o!==o)return;zieh.h.push([ev.clientX,ev.clientY,ev.timeStamp]);zieh.h=zieh.h.slice(-6);
   let X=ev.clientX-zieh.dx-o.ax,Y=Math.max(40,ev.clientY-zieh.dy-o.ay);const d=Math.hypot(X,Y),m=o.l.x+10;if(d>m){const k=(m+(d-m)*190/(190+d-m))/d;X*=k;Y*=k}zieh.x=o.ax+X;zieh.y=o.ay+Y;s.weck();wahl?.(i,o,'zug',Math.hypot(ev.clientX-zieh.sx,ev.clientY-zieh.sy))};
  const los=()=>{if(zieh?.o!==o)return;const v=zieh.h,z=v.at(-1),f=v[0];if(z&&z[2]>f[2]&&performance.now()-z[2]<80){o.vx=grenze((z[0]-f[0])/(z[2]-f[2])*1000,1900);o.vy=grenze((z[1]-f[1])/(z[2]-f[2])*1000,1900)}zieh=null;if(ruhig)ruhe(o);s.weck()};
  e.onpointerup=e.onpointercancel=los;
  e.onclick=ev=>{wahl?.(i,o,'klick');if(!ev.detail&&!ruhig){o.vx+=330;s.weck()}};
  return o});
 if(!ruhig)B.parentElement.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse'||zieh)return;const g=B.getBoundingClientRect(),X=ev.clientX-g.left,Y=ev.clientY-g.top;for(const o of a)if(Math.abs(X-o.x)<w*.6&&Y>o.y-20&&Y<o.y+h){o.vx=grenze(o.vx+grenze(ev.movementX,30)*1.1,260);s.weck()}});
 const ruhe=o=>{o.x=o.ax;o.y=o.ay+o.L+10;o.l.x=o.L;o.vx=o.vy=o.r=o.vr=o.t=o.vt=0;Object.assign(o.a,{x:o.x,y:o.y,r:0,t:0})};
 function mass(erst){const g=lage(B.clientWidth,B.clientHeight);w=g.w;h=g.h;band=g.band;B.style.setProperty('--w',w+'px');B.style.setProperty('--h',h+'px');q('path',S).forEach(p=>p.setAttribute('stroke-width',band));
  a.forEach((o,i)=>{const alt=o.ax;[o.ax,o.L,o.reihe]=g.pos[i];o.ay=-(h+90);o.L+=h+90;if(erst){o.l.x=60;o.x=o.a.x=o.ax+(i%2?-7:7);o.y=o.a.y=o.ay+60}else if(alt!==o.ax&&zieh?.o!==o){o.x+=o.ax-alt;o.a.x=o.x}if(ruhig)ruhe(o)});still=0;s.weck()}
 function schritt(){
  for(const o of a){o.a.x=o.x;o.a.y=o.y;o.a.r=o.r;o.a.t=o.t;
   if(o.warte>0){o.warte-=H;continue}
   feder(o.l,o.L,4.2,H);
   if(zieh?.o===o){if(zieh.x!=null){const k=1-Math.exp(-H*75),nx=o.x+(zieh.x-o.x)*k,ny=o.y+(zieh.y-o.y)*k;o.vx=(nx-o.x)/H;o.vy=(ny-o.y)/H;o.x=nx;o.y=ny}}
   else{const X=o.x-o.ax,Y=o.y-o.ay,d=Math.hypot(X,Y)||1;let fx=0,fy=2600;
    if(d>o.l.x){const ux=X/d,uy=Y/d,v=o.vx*ux+o.vy*uy,f=-(d-o.l.x)*260-v*27;fx+=f*ux;fy+=f*uy}
    for(const p of a)if(p!==o&&p.reihe===o.reihe&&Math.abs(p.y-o.y)<h*.85){const n=o.i>p.i?1:-1,l=w*1.02-n*((o.x-Math.sin(o.r)*h*.5)-(p.x-Math.sin(p.r)*h*.5));if(l>0&&l<w)fx+=n*l*850-(o.vx-p.vx)*14}
    const c=Math.exp(-H*3.6);o.vx=(o.vx+fx*H)*c;o.vy=(o.vy+fy*H)*c;o.x+=o.vx*H;o.y+=o.vy*H}
   const z=-Math.atan2(o.x-o.ax,Math.max(40,o.y-o.ay));o.vr+=((z-o.r)*170-o.vr*21)*H;o.r+=o.vr*H;
   o.vt+=((grenze(o.vx*.024,22)-o.t)*70-o.vt*14)*H;o.t+=o.vt*H}}
 function mal(k){for(const o of a){const m=n=>o.a[n]+(o[n]-o.a[n])*k,x=m('x'),y=m('y'),r=m('r');
  o.e.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) perspective(800px) rotate(${r.toFixed(4)}rad) rotateY(${m('t').toFixed(2)}deg)`;
  const d=Math.hypot(x-o.ax,y-o.ay),sl=Math.max(0,o.l.x-d)*.6,b=w*.2,c=Math.cos(r),n=Math.sin(r),e=w*.035,mx=(x+o.ax)/2,my=(y+o.ay)/2+sl;
  o.p.setAttribute('d',`M${(o.ax-b).toFixed(1)},${o.ay}Q${(mx-b*.55).toFixed(1)},${my.toFixed(1)} ${(x-e*c).toFixed(1)},${(y-e*n).toFixed(1)}L${(x+e*c).toFixed(1)},${(y+e*n).toFixed(1)}Q${(mx+b*.55).toFixed(1)},${my.toFixed(1)} ${(o.ax+b).toFixed(1)},${o.ay}`)}}
 const s=szene(B,t=>{if(ruhig){if(zieh)schritt();mal(1);return !!zieh}
  if(s.neu){rest=0;s.neu=false}rest+=t;while(rest>=H){schritt();rest-=H}mal(rest/H);
  still=!zieh&&a.every(o=>o.warte<=0&&Math.abs(o.vx)+Math.abs(o.vy)<1.2&&Math.abs(o.vr)<.004&&Math.abs(o.l.x-o.L)<.2)?still+t:0;return still<.4});
 mass(true);return{mass,a,weck:s.weck}}

const D=[
{ort:'Deutsche Bahn',zahl:'100+',was:'Bewerbende vorgescreent',kurz:'vorgescreent',farbe:'#a3123f',h:'Über 100 Bewerbende vorgescreent',p:'Vorauswahl im Recruiting, angestellt bei uCastMe, Mai bis September 2023.',z:'menschen',st:0},
{ort:'Mein Kanal auf Twitch',zahl:'2.000+',was:'Menschen live dabei',kurz:'live dabei',farbe:'#b0205f',h:'Über 2.000 Menschen gleichzeitig im Stream',p:'In der Spitze, auf meinem eigenen Kanal, 2022 bis 2024.',z:'content'},
{ort:'Flughafen München',zahl:'100',was:'neue Leute eingearbeitet',kurz:'eingearbeitet',farbe:'#0f6b62',h:'Rund 100 neue Leute eingearbeitet',p:'In Gruppen bis 15, für eurotrade am Flughafen, Oktober 2023 bis Juni 2025.',z:'menschen',st:1},
{ort:'Hochschule München',zahl:'80',was:'Erstsemester begleitet',kurz:'Erstsemester',farbe:'#3f5a2a',h:'Ein guter Start für rund 80 Erstsemester',p:'Mit Welcome Guide, Checklisten und einem Einführungstag, Oktober 2024 bis März 2025.',z:'menschen',st:2},
{ort:'Apple',zahl:'+5',was:'Prozentpunkte Store-Rating, im Team',kurz:'Store-Rating',farbe:'#30333c',h:'Mitgeholfen bei +5 Prozentpunkten im Store-Rating',p:'Innerhalb eines Quartals, in einem Pilotprojekt mit Produktdemos. Dort bin ich seit September 2025.',z:'menschen',st:3},
{ort:'Meine App Arnold',zahl:'1',was:'iPhone-App mit KI gebaut',kurz:'eigene App',farbe:'#6b3fa0',h:'Eine eigene iPhone-App, mit KI gebaut',p:'Von der Idee über den getesteten Prototyp bis aufs iPhone.',z:'arnold'},
{ort:'HR Digital & Innovation',zahl:'?',was:'ab 1. März 2027',kurz:'ab März',farbe:'#d8400f',frei:1,h:'Hier würde ich gern anfangen',p:'Ab 1. März 2027, 20 Stunden pro Woche.',z:'plan'}];
D.forEach(d=>{const e=document.createElement('div');e.innerHTML=`<h3>${d.h}</h3><p>${d.p}</p><a href="#${d.z}"${d.frei?'':` aria-label="Mehr dazu: ${d.h}"`}>${d.frei?'So würde ich anfangen':'Mehr dazu'}</a>`;if(d.st!=null)e.querySelector('a').addEventListener('click',()=>station(d.st));$('info').append(e)});
const start=haengen($('ausweise'),D,(W,HH)=>{const mob=W<=760,w=mob?Math.min(92,(W-20)/4-6):Math.min(212,(W-60)/7-12,HH*.25),h=w*(mob?1.36:1.42);
 return{w,h,band:mob?5:8,pos:D.map((_,i)=>{if(mob){const o=i<3,n=o?3:4,j=o?i:i-3;return[W/2+(j-(n-1)/2)*(w+(o?22:5)),o?26+[0,16,4][j]:26+h+46+[0,10,18,4][j],o?0:1]}
  return[W/2+(i-3)*Math.min(w+26,(W-60-w)/6),HH*.565-h-[70,34,52,22,46,28,0][i]*Math.min(1,HH/800),0]})}},
 i=>{zeig($('info'),i);druck(q('.a',$('ausweise')),i)});
zeig($('info'),6);

const schluss=haengen($('letzter'),[{ort:'HR Digital & Innovation',zahl:'?',was:'Zieh mal dran',farbe:'#d8400f',frei:1,innen:'<span class="name">Dennis Larrea Orellana<small>Werkstudent<br>ab 1.&nbsp;März 2027</small></span>'}],
 (W,HH)=>{const w=Math.min(W<=760?170:220,innerHeight*.27),h=w*1.42;return{w,h,band:9,pos:[[W/2,Math.max(30,HH-document.querySelector('.schluss').offsetHeight-h-(W<=760?84:120)),0]]}},
 (i,o,art,weg)=>{if(art==='klick'||weg>34){o.e.classList.add('voll2');o.e.setAttribute('aria-label','Ausweis HR Digital & Innovation: Dennis Larrea Orellana, Werkstudent, ab 1. März 2027')}});

/* Menschen: 100 Punkte, jeder mit eigener Feder. */
const C=$('punkte'),c=C.getContext('2d'),mk=q('#mwahl button');let mb,akt=0,maus=null;
const punkte=Array.from({length:101},(_,i)=>({x:F(Math.random()),y:F(Math.random()),r:F(0),w:5+((i*37)%17)/9,f:['#0f6b62','#0f6b62','#1f8a7c','#3a9d8c','#0b4c46'][(i*7)%5]}));
function ziele(k){const z=[];
 if(k===0){for(let i=0;i<100;i++){const r=Math.floor(i/10),s=i%10;z.push([.11+.0867*(r%2?9-s:s),.2+r*.078,1])}z.push([.11,.1,1.75])}
 if(k===1){const g=[15,15,15,14,14,14,13];g.forEach((n,j)=>{const w=j/7*Math.PI*2-Math.PI/2,X=.5+Math.cos(w)*.34,Y=.5+Math.sin(w)*.34;for(let i=0;i<n;i++){const v=i*2.39996,r=.0245*Math.sqrt(i+.4);z.push([X+Math.cos(v)*r*1.12,Y+Math.sin(v)*r*1.12,1])}});z.push([.5,.5,1.75])}
 if(k===2){let n=0;for(let r=0;r<5;r++){const m=[10,13,16,19,22][r];for(let i=0;i<m;i++,n++){const w=Math.PI*(1.06+.88*i/(m-1)),R=.15+r*.07;z.push([.5-Math.cos(w)*R*-1,.76+Math.sin(w)*R*1.1,1])}}while(z.length<100)z.push([.5,.76,0]);z.push([.5,.8,1.75])}
 if(k===3){for(let i=0;i<100;i++)z.push(i?[.5+Math.cos(i)*.3,.5+Math.sin(i)*.3,0]:[.6,.5,4.2]);z.push([.4,.5,4.2])}
 return z}
let zl=ziele(0);
function station(i){akt=i;zl=ziele(i);druck(mk,i);zeig($('mtext'),i);sm.weck()}
const sm=szene(C,t=>{let ruht=true;const g=mb/100;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,mb,mb);
 punkte.forEach((p,i)=>{let[x,y,r]=zl[i];if(maus&&i<100){const dx=x*mb-maus[0],dy=y*mb-maus[1],d=Math.hypot(dx,dy)||1,k=mb*.13;if(d<k){const s=(1-d/k)**2*k*.55/mb;x+=dx/d*s;y+=dy/d*s}}
  const w=i===100?6:p.w;feder(p.x,x,w,t);feder(p.y,y,w,t);feder(p.r,r,w,t);if(Math.abs(p.x.x-x)+Math.abs(p.y.x-y)+Math.abs(p.r.x-r)*.02>.0004)ruht=false;
  if(p.r.x>.02){c.fillStyle=i===100?'#1a1c22':p.f;c.beginPath();c.arc(p.x.x*mb,p.y.x*mb,p.r.x*g*1.75,0,7);c.fill()}});
 return !ruht});
mk.forEach((b,i)=>b.onclick=()=>station(i));zeig($('mtext'),0);
C.onpointermove=e=>{const g=C.getBoundingClientRect();maus=[e.clientX-g.left,e.clientY-g.top];sm.weck()};C.onpointerleave=C.onpointercancel=()=>{maus=null;sm.weck()};

/* Arnold: Der Weg zur App hängt am normalen Scrollen, der Regler springt im selben Weg. */
const tel=$('tel'),r=$('r'),stufen=q('#stufen button'),texte=$('atext');
const LG=[[0,.143],[.143,.357],[.357,.498],[.498,.795],[.795,1]],l='fill="none" stroke="#6d5bb8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"',f='fill="#ded6fa"';
const V=[`<g ${l}><circle cx="82" cy="146" r="38"/><path d="M66 140l16 16 16-16M290 124h152M230 168h272"/><circle cx="650" cy="146" r="38"/><path d="M42 211h100"/></g>`,
`<g ${l}><rect x="40" y="14" width="652" height="310" rx="34"/><path d="M40 300L280 120l130 110 90-70 192 150"/><circle cx="560" cy="90" r="32"/></g>`,
`<rect x="40" y="26" width="240" height="42" rx="12" ${f}/><g ${l}><path d="M42 106h270M42 166h140"/></g>`,
`<g ${l}><rect x="40" y="22" width="184" height="86" rx="20"/><rect x="238" y="22" width="180" height="86" rx="20"/><rect x="432" y="22" width="176" height="86" rx="20"/><rect x="40" y="136" width="652" height="330" rx="34"/><path d="M366 176v160"/></g><rect x="130" y="176" width="140" height="78" rx="16" ${f}/><rect x="462" y="176" width="140" height="78" rx="16" ${f}/><path ${l} d="M90 390h552"/>`,
`<g ${l}><path d="M42 60h300M660 44l16 16-16 16"/><rect x="40" y="136" width="506" height="118" rx="34"/><circle cx="630" cy="196" r="56"/><path d="M606 184v24M622 168v56M638 178v36M654 188v16"/></g><rect x="180" y="176" width="230" height="38" rx="12" ${f}/>`];
const A='arnold/assets/';
const E=LG.map(([a,b],i)=>{const e=document.createElement('div'),h=b-a;e.className='l l'+i;e.style.top=a*100+'%';e.style.height=h*100+'%';
 e.innerHTML=`<s></s><b><svg viewBox="0 0 732 ${1640*h}" preserveAspectRatio="none">${V[i]}</svg><i style="background-image:url(m/arnold_training.jpg);background-size:107% ${103.6/h}%;background-position:50% ${(a+.018)/(1.036-h)*100}%"></i></b>`;tel.append(e);return e});
const voll=document.createElement('div');voll.className='schirm';voll.innerHTML=`<div style="background:url(m/arnold_training.jpg) 50% 50%/107% 103.6%"></div><div class="wisch"><div style="background:url(${A}arnold_app_train.webp) 0 0/100% 100%"></div></div>`;tel.append(voll);
const wisch=voll.children[1],innen=wisch.firstChild;['m/arnold_training.jpg',A+'arnold_app_train.webp',A+'arnold_app_listen.webp',A+'arnold_app_logged.webp'].forEach(u=>{const b=new Image;b.src=u;b.decode?.().catch(()=>{})});
const bild=(u,k)=>{const d=document.createElement('div');d.className='voll '+k;d.style.backgroundImage=`url(${A+u})`;tel.append(d);return d},hoer=bild('arnold_app_listen.webp','hoer'),fertig=bild('arnold_app_logged.webp','fertig');
const orb=document.createElement('button');orb.className='orb';orb.setAttribute('aria-label','Mit Arnold sprechen: 60 mal 10, war leicht');tel.append(orb);
const ap=F(0),rx=F(0),ry=F(0);let roh=0,weg0=0,wegL=1,kipp=null,zx=0,zy=0,gesagt=0,uhr=0,stand=-1;
const plan=s=>s<.5?.5*kl(s,.04,.46):.5+.5*kl(s,.56,.94);
function malTel(){const p=ap.x,u=weich(kl(p,0,.5)),v=weich(kl(p,.5,1)),o=1-u,mob=innerWidth<=760,w=tw;
 tel.style.transform=`translateY(${(o*w*.2).toFixed(2)}px) scale(${(1-o*(mob?.3:.2)-Math.sin(v*Math.PI)*.03).toFixed(4)}) rotateX(${(o*50+rx.x).toFixed(2)}deg) rotateY(${(ry.x-Math.sin(u*Math.PI)*8+Math.sin(v*Math.PI)*16).toFixed(2)}deg) rotateZ(${(-o*34).toFixed(2)}deg)`;
 E.forEach((e,i)=>{const k=weich(kl(p*2,(4-i)*.09,.62+(4-i)*.09)),z=(1-k)*w*(.16+.2*(4-i));e.style.transform=`translateZ(${(1+z).toFixed(2)}px)`;e.children[0].style.opacity=((1-k)*.8).toFixed(3);e.children[1].lastChild.style.opacity=weich(kl(p*2,.12+(4-i)*.09,.6+(4-i)*.09)).toFixed(3)});
 voll.style.opacity=Math.max(.004,kl(p,.485,.5));wisch.style.transform=`translateY(${((v-1)*100).toFixed(2)}%)`;innen.style.transform=`translateY(${((1-v)*100).toFixed(2)}%)`;
 const da=p>.985;if(!da&&gesagt){gesagt=0;clearTimeout(uhr);hoer.classList.remove('da');fertig.classList.remove('da')}
 orb.classList.toggle('da',da&&!gesagt);$('sag').classList.toggle('da',da&&!gesagt);
 const n=gesagt?2+gesagt:p<.27?0:p<.77?1:2;if(n!==stand){stand=n;zeig(texte,n);druck(stufen,Math.min(2,n))}}
let tw=0;
const sa=szene($('weg'),t=>{const z=plan(roh);feder(ap,z,8.5,t);feder(rx,zx,kipp?26:9,t);feder(ry,zy,kipp?26:9,t);malTel();
 return kipp||Math.abs(ap.x-z)+Math.abs(ap.v)>.0002||Math.abs(rx.x-zx)+Math.abs(ry.x-zy)+Math.abs(rx.v)+Math.abs(ry.v)>.02});
function wegLesen(){if(!ruhig)roh=kl((scrollY-weg0)/wegL);r.value=roh*100;r.style.setProperty('--p',5+roh*90+'%');if(sa.sichtbar)sa.weck()}
function wegSetzen(s){if(ruhig){roh=s;wegLesen()}else scrollTo({top:weg0+s*wegL,behavior:'instant'})}
r.oninput=()=>wegSetzen(r.value/100);stufen.forEach((b,i)=>b.onclick=()=>wegSetzen([0,.5,1][i]));
const Z=$('szene');Z.onpointerdown=e=>{if(e.target===orb||ruhig)return;Z.setPointerCapture(e.pointerId);kipp=[e.clientX,e.clientY];sa.weck()};
Z.onpointermove=e=>{if(!kipp)return;const a=e.clientX-kipp[0],b=e.clientY-kipp[1];zy=80*a/(190+Math.abs(a));zx=-60*b/(200+Math.abs(b));sa.weck()};
Z.onpointerup=Z.onpointercancel=()=>{kipp=null;zx=zy=0;sa.weck()};
orb.onclick=()=>{gesagt=1;hoer.classList.add('da');sa.weck();malTel();uhr=setTimeout(()=>{gesagt=2;fertig.classList.add('da');malTel()},2300)};
if(ruhig)roh=1;
const kino=$('kino'),film=kino.querySelector('video');$('film').onclick=()=>{kino.showModal();film.play().catch(()=>{})};kino.onclose=()=>film.pause();kino.onclick=e=>{if(e.target===kino)kino.close()};

/* Roter Faden: Das Band des freien Ausweises läuft durch die Seite bis zum letzten Ausweis. */
// In kurze Stücke zerlegt: Neu gezeichnet wird nur das Stück, an dem das Band gerade endet.
const fs=$('faden'),hk=$('haken'),fl=F(0);let fT=[[0,0]],fG=1,st=[],aktiv=-1;
function fadenBauen(){const mob=innerWidth<=760,W=document.documentElement.clientWidth,R=W-(mob?8:Math.max(24,Math.min(64,W*.024))),L=W-R,o=start.a[6],y=i=>oben[teile.findIndex(t=>t.id===i)],br=mob?5:8,teil=[];
 const h0=oben[0]+o.ay+o.L+10+o.e.offsetHeight,g=mob?56:92,ende=y('kontakt')+4;let x=R,yy=h0+(mob?110:190);
 teil.push(`M${o.ax},${h0}C${o.ax},${h0+70} ${R},${h0+(mob?30:60)} ${R},${yy}`);
 const runter=Y=>{while(yy<Y-1){const n=Math.min(Y,yy+600);teil.push(`M${x},${yy}L${x},${n}`);yy=n}};
 const quer=(zu,Y,schl)=>{const von=x,s=zu>von?1:-1,m=(von+zu)/2,r=mob?20:46;runter(Y-g);
  if(schl){teil.push(`M${von},${yy}C${von},${Y+r*.6} ${m+s*r*-3},${Y+r} ${m},${Y+r}C${m+s*r*1.35},${Y+r} ${m+s*r*1.35},${Y-r} ${m},${Y-r}C${m-s*r*1.35},${Y-r} ${m-s*r*1.35},${Y+r} ${m},${Y+r}C${m+s*r*3},${Y+r} ${zu},${Y+r*1.2} ${zu},${Y+g*1.5}`);yy=Y+g*1.5}
  else{teil.push(`M${von},${yy}C${von},${Y+g*.35} ${zu},${Y-g*.35} ${zu},${Y+g}`);yy=Y+g}x=zu};
 quer(L,y('menschen')+(mob?34:10),true);quer(R,y('content'));quer(L,y('ki'));quer(R,y('plan'));runter(ende-(mob?70:110));teil.push(`M${R},${yy}C${R},${ende-20} ${W/2},${ende-(mob?80:120)} ${W/2},${ende}`);
 fs.replaceChildren();fG=0;fT=[];aktiv=-1;let hoch=0;
 st=teil.map(d=>{const v=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('stroke-width',br);v.append(p);fs.append(v);const b=p.getBBox(),r=br,l=p.getTotalLength(),n=Math.max(8,Math.ceil(l/8));
  v.setAttribute('viewBox',`${b.x-r} ${b.y-r} ${b.width+2*r} ${b.height+2*r}`);v.style.cssText=`left:${b.x-r}px;top:${b.y-r}px;width:${b.width+2*r}px;height:${b.height+2*r}px`;
  for(let i=0;i<=n;i++){const q=l*i/n;hoch=Math.max(hoch,p.getPointAtLength(q).y);fT.push([hoch,fG+q])}
  p.style.strokeDasharray=`${l} ${l+9}`;p.style.strokeDashoffset=l;v.style.visibility='hidden';const e={v,p,l,ab:fG};fG+=l;return e})}
function fadenZiel(){const m=document.documentElement.scrollHeight-innerHeight,y=scrollY+innerHeight*(.62+.38*kl(scrollY,m-innerHeight,m));let a=0,b=fT.length-1;while(a<b){const n=a+b+1>>1;fT[n][0]<=y?a=n:b=n-1}return fT[a][1]}
const sf=szene(document.querySelector('main'),t=>{const z=ruhig?fG:fadenZiel();feder(fl,z,5.5,t);const l=Math.max(0,Math.min(fG,fl.x));let n=st.findIndex(e=>l<=e.ab+e.l);if(n<0)n=st.length-1;
 if(n!==aktiv){st.forEach((e,i)=>{e.v.style.visibility=i<=n?'visible':'hidden';if(i<n)e.p.style.strokeDashoffset=0});aktiv=n}
 const e=st[n],m=l-e.ab;e.p.style.strokeDashoffset=(e.l-m).toFixed(1);const p=e.p.getPointAtLength(m),k=m>6?e.p.getPointAtLength(m-6):p,h=m>6?p:e.p.getPointAtLength(m+6);
 hk.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${(Math.atan2(h.y-k.y,h.x-k.x)-Math.PI/2).toFixed(3)}rad)`;hk.style.opacity=ruhig?0:kl(fG-l,4,60);return Math.abs(z-fl.x)+Math.abs(fl.v)>.3});

/* Chat und Zuschauer: Die Kurve folgt dem Chat mit Verzögerung. Beispiel, keine echten Zahlen. */
const K=$('kurve'),g=K.getContext('2d'),chat=[];let kb,kh,alter=0,tempo=F(1),leute=F(.86),spur=[],marken=[],zeit=0,naechste=0,phase=0,saat=7;
const zufall=()=>(saat=saat*16807%2147483647)/2147483647,DAUER=11;
const neu=()=>{chat.unshift({y:F(-1),a:.18+zufall()*.2,b:.25+zufall()*.4,f:['#b0205f','#6b3fa0','#0f6b62','#c2410c'][zufall()*4|0]});chat.length=Math.min(chat.length,14)};
function takt(t){zeit+=t;alter+=t;feder(tempo,.06+.94*Math.exp(-((Math.max(0,alter-1.2)/3.6)**2)),4,t);feder(leute,.2+.68*Math.pow(tempo.x,.8),.95,t);
 naechste-=t*(.12+6*tempo.x*tempo.x);if(naechste<=0){neu();naechste+=1}chat.forEach((m,i)=>feder(m.y,i,11,t));
 if(!spur.length||zeit-spur.at(-1)[0]>.05)spur.push([zeit,leute.x,tempo.x]);while(spur[1]&&spur[1][0]<zeit-DAUER)spur.shift();
 const n=tempo.x>.62?0:leute.x>.6?1:2;if(n!==phase){phase=n;zeig($('ltext'),n)}}
function malKurve(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,kb,kh);const mob=kb<560,cw=mob?kb*.36:Math.min(300,kb*.27),x0=cw+(mob?16:36),B=kb-x0-14,zh=mob?26:32,Y=v=>kh-14-v*(kh-52);
 g.save();g.beginPath();g.rect(0,0,cw,kh);g.clip();for(const m of chat){const y=kh-zh*(m.y.x+1),a=kl(m.y.x,-1,0)*kl(y,0,60);g.globalAlpha=a;g.fillStyle=m.f;rund(0,y+6,m.a*cw,zh-16);g.fillStyle='#d9bcc6';rund(m.a*cw+7,y+6,Math.min(m.b*cw,cw-m.a*cw-7),zh-16)}g.restore();
 g.globalAlpha=1;g.font='600 16px Figtree';g.fillStyle='#1a1c22';g.fillText('Zuschauer',x0,18);
 g.strokeStyle='#e9ccd5';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,kh-14);g.lineTo(kb,kh-14);g.stroke();
 const X=s=>x0+B*(1-(zeit-s)/DAUER);
 for(const m of marken){const x=X(m);if(x<x0)continue;g.strokeStyle='#1a1c22';g.setLineDash([3,6]);g.beginPath();g.moveTo(x,34);g.lineTo(x,kh-14);g.stroke();g.setLineDash([])}
 const P=[...spur,[zeit,leute.x]];if(P.length<2)return;g.beginPath();P.forEach((p,i)=>{const x=Math.max(x0,X(p[0])),y=Y(p[1]);i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle='#b0205f';g.lineWidth=5;g.lineJoin=g.lineCap='round';g.stroke();
 g.lineTo(kb-14,kh-14);g.lineTo(Math.max(x0,X(P[0][0])),kh-14);g.closePath();g.globalAlpha=.12;g.fillStyle='#b0205f';g.fill();g.globalAlpha=1;g.beginPath();g.arc(kb-14,Y(leute.x),9,0,7);g.fill()}
function rund(x,y,b,h){if(b<=0)return;g.beginPath();g.roundRect(x,y,b,h,h/2);g.fill()}
for(let i=0;i<240;i++){alter=0;takt(.05)}alter=0;zeig($('ltext'),0);
const sk=szene(K,t=>{if(!ruhig)takt(t);malKurve();return !ruhig&&alter<15});
$('thema').onclick=()=>{alter=0;marken.push(zeit);marken=marken.slice(-6);if(ruhig){tempo.x=1;for(let i=0;i<70;i++){zeit+=.1;const a=i<12?1:Math.max(.1,1-(i-12)/22),b=i<26?.86:Math.max(.26,.86-(i-26)/50);spur.push([zeit,b,a]);leute.x=b}zeig($('ltext'),2)}sk.weck()};

/* Kacheln und Schritte */
new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){q('.satz')[0].classList.add('sicht');o.disconnect()}},{threshold:.35}).observe(q('.satz')[0]);
const li=q('#schritte li');
function schritte(){if(ruhig)return;const mob=innerWidth<=760;li.forEach((e,i)=>{const y=e.getBoundingClientRect().top,k=mob?kl((innerHeight*.72-y)/200):kl((innerHeight*.86-y)/(innerHeight*.42)*3-i);e.style.setProperty('--v',weich(k).toFixed(3))})}

let dpr=1,breite=0;
function mass(){dpr=Math.min(2,devicePixelRatio||1);oben=teile.map(s=>s.getBoundingClientRect().top+scrollY);const w=$('weg');weg0=w.getBoundingClientRect().top+scrollY;wegL=Math.max(1,w.offsetHeight-innerHeight);tw=tel.offsetWidth;
 mb=C.clientWidth;C.width=C.height=mb*dpr;kb=K.clientWidth;kh=K.clientHeight;K.width=kb*dpr;K.height=kh*dpr;
 if(breite!==innerWidth||innerWidth>760){start.mass(false);schluss.mass(false)}breite=innerWidth;fadenBauen();szenen.forEach(s=>s.weck());scroll()}
function scroll(){farbe();if(!ruhig)sf.weck();wegLesen();schritte()}
mass();addEventListener('resize',mass);addEventListener('scroll',scroll,{passive:true});addEventListener('load',mass);document.fonts.ready.then(mass);
if(!ruhig)document.documentElement.style.scrollBehavior='smooth';
