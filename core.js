// Gemeinsames Werkzeug. Jede App meldet sich mit app(...) an und bekommt einen Kontext c,
// dessen Timer, Listener und Animationen beim Schließen automatisch enden.
const $=(s,e=document)=>e.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt()+';');
const euro=ct=>(ct/100).toFixed(2).replace('.',',')+' €';
const S={open:null,text:'',code:null,alarm:null,gans:false,weg:[]};   // reiner JSON-Zustand
const APPS=[];
const app=(id,name,col,icon,mount)=>APPS.push({id,name,col,icon,mount});

function makeCtx(el){
  const off=[];let live=true,child=null;
  const c={el,
    end(f){off.push(f)},
    after(ms,f){const t=setTimeout(()=>live&&f(),ms);off.push(()=>clearTimeout(t));return t},
    every(ms,f){const t=setInterval(()=>live&&f(),ms);off.push(()=>clearInterval(t));return t},
    on(t,e,f,o){t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))},
    loop(f){let last=performance.now();const r=n=>{if(!live)return;const dt=clamp((n-last)/1000,0,.04);last=n;f(dt,n/1000);requestAnimationFrame(r)};requestAnimationFrame(r)},
    scene(f){child&&child.done();el.innerHTML='';child=makeCtx(el);f(child)},
    ui(text,buttons=''){el.innerHTML=`<p class="say">${text}</p><div class="play"></div><div class="row">${buttons}</div>`;
      return{say:t=>{$('.say',el).textContent=t},play:$('.play',el),row:$('.row',el),b:i=>$('#'+i,el)}},
    click(id,f){$('#'+id,el).onclick=f},
    sheet(html){$('.sheet',el)?.remove();const d=document.createElement('div');d.className='sheet';d.innerHTML=html;(($('.play',el))||el).append(d);return d},
    hold(b,start,stop){const up=()=>{if(b._h){b._h=0;stop()}},dn=()=>{if(!b._h){b._h=1;start()}};
      c.on(b,'pointerdown',e=>{e.preventDefault();dn()});c.on(window,'pointerup',up);c.on(window,'pointercancel',up);
      c.on(b,'keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();dn()}});c.on(b,'keyup',up);c.on(b,'contextmenu',e=>e.preventDefault())},
    stage(host){ // Leinwand, immer 360 breit gedacht; H richtet sich nach dem Platz
      const cv=document.createElement('canvas');host.append(cv);const g=cv.getContext('2d');
      const s={cv,g,W:360,H:480,p:{x:-999,y:-999,down:false}};let k=1;
      const fit=()=>{const w=host.clientWidth||360,h=host.clientHeight||480,d=Math.min(devicePixelRatio||1,2.5);cv.width=w*d;cv.height=h*d;k=w*d/360;s.H=h/w*360};
      fit();const ro=new ResizeObserver(fit);ro.observe(host);off.push(()=>ro.disconnect());
      const pos=e=>{const r=cv.getBoundingClientRect();s.p.x=(e.clientX-r.left)/r.width*360;s.p.y=(e.clientY-r.top)/r.height*s.H;s.p.cx=e.clientX};
      cv.onpointerdown=e=>{pos(e);s.p.down=true;try{cv.setPointerCapture(e.pointerId)}catch{}s.down?.(s.p)};
      cv.onpointermove=e=>{pos(e);s.move?.(s.p)};
      cv.onpointerup=cv.onpointercancel=e=>{pos(e);s.p.down=false;s.up?.(s.p);if(e.pointerType=='touch')s.p.x=s.p.y=-999};
      cv.onpointerleave=()=>{if(!s.p.down)s.p.x=s.p.y=-999};
      s.begin=bg=>{g.setTransform(k,0,0,k,0,0);g.fillStyle=bg;g.fillRect(0,0,360,s.H)};
      return s},
    done(){child&&child.done();live=false;off.forEach(f=>f())}};
  return c}

// Zeichnen
const circ=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()};
const ell=(g,x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const box=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const line=(g,pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
const txt=(g,s,x,y,z=16,f='#2b1736',a='center')=>{g.font=`600 ${z}px Fredoka,"Trebuchet MS",sans-serif`;g.textAlign=a;g.textBaseline='middle';g.fillStyle=f;g.fillText(s,x,y)};
const bubble=(g,s,x,y,z=14)=>{g.font=`600 ${z}px Fredoka,"Trebuchet MS",sans-serif`;const w=Math.min(340,g.measureText(s).width+20);x=clamp(x,w/2+6,354-w/2);box(g,x-w/2,y-15,w,30,13,'#fff');txt(g,s,x,y+1,z)};
function drawSheep(g,x,y,s=1,wool='#fffaf0',dir=1,t=0){g.save();g.translate(x,y);g.scale(s*dir,s);ell(g,0,14,17,4,'#0003');
  const w=Math.sin(t*12)*3;line(g,[[-7,6],[-7+w,14]],'#3b2a3f',3.5);line(g,[[7,6],[7-w,14]],'#3b2a3f',3.5);
  for(const[a,b,r]of[[-9,0,8],[0,-5,9],[9,0,8],[0,4,9]])circ(g,a,b,r,wool);ell(g,14,-4,5.5,7,'#3b2a3f');circ(g,16,-6,2,'#fff');circ(g,16.6,-6,1,'#000');g.restore()}
function drawGoose(g,x,y,dir=1,t=0,s=1){g.save();g.translate(x,y);g.scale(dir*s,s);const w=Math.sin(t*10)*5;ell(g,0,30,28,5,'#0003');
  line(g,[[-3,14],[-3+w,28],[5+w,28]],'#f07a1c',4);line(g,[[5,14],[5-w,28],[13-w,28]],'#f07a1c',4);
  g.fillStyle='#fff';g.beginPath();g.moveTo(-34,-8);g.quadraticCurveTo(-10,-14,10,-8);g.quadraticCurveTo(30,4,14,16);g.quadraticCurveTo(-18,24,-34,-8);g.fill();
  ell(g,-6,3,16,8,'#dfe3ea');line(g,[[14,0],[20,-20],[20,-34]],'#fff',10);circ(g,22,-38,8,'#fff');circ(g,24,-40,1.8,'#000');
  g.fillStyle='#f07a1c';g.beginPath();g.moveTo(28,-42);g.lineTo(41,-36);g.lineTo(28,-33);g.fill();
  g.fillStyle='#d5263d';g.beginPath();g.moveTo(17,-20);g.lineTo(25,-20);g.lineTo(22,-2);g.fill();g.restore()}

// Ton: nur nach einem Klick, sonst still
let AC;function tone(f=440,d=.15,type='sine',v=.06,to=f){try{AC=AC||new AudioContext();AC.resume();const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(AC.destination);o.start();o.stop(t+d)}catch{}}
const honk=()=>tone(330,.28,'sawtooth',.07,210);

let nt;function notify(title,text){const n=$('#note');n.innerHTML='<b></b><span></span>';n.firstChild.textContent=title;n.lastChild.textContent=text;n.classList.add('on');clearTimeout(nt);nt=setTimeout(()=>n.classList.remove('on'),4500)}
