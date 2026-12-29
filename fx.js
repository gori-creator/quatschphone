// Animationswerkzeug: Partikel über dem ganzen Bildschirm, Federn, Wackeln, Hüpfen.
const RUHE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FX={P:[],run:false,last:0};
const fxCv=()=>$('#fx');
function fxLoop(n){const cv=fxCv(),d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d'),dt=clamp((n-FX.last)/1000,0,.04);FX.last=n;
  if(cv.width!=(w*d|0)||cv.height!=(h*d|0)){cv.width=w*d;cv.height=h*d}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  FX.P=FX.P.filter(p=>{p.t+=dt;if(p.t>=p.l)return false;if(p.t<0)return true;const q=p.t/p.l;p.vy+=p.g*dt;const dr=Math.exp(-p.dr*dt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
    g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=p.k=='rauch'?.55*(1-q):q>.6?(1-q)/.4:1;g.fillStyle=g.strokeStyle=p.c;const r=p.r;
    switch(p.k){
      case'conf':g.scale(Math.cos(p.t*9+p.s),1);g.fillRect(-r,-r*.6,r*2,r*1.2);break;
      case'rauch':g.beginPath();g.arc(0,0,r*(1+q*2.4),0,7);g.fill();break;
      case'ring':g.lineWidth=r*.35*(1-q);g.beginPath();g.arc(0,0,r*(.3+q*3.2),0,7);g.stroke();break;
      case'herz':g.scale(r/10*(1+Math.sin(p.t*9)*.12),r/10);g.beginPath();g.moveTo(0,9);g.bezierCurveTo(-18,-4,-7,-15,0,-5);g.bezierCurveTo(7,-15,18,-4,0,9);g.fill();break;
      case'stern':{const z=r*(1-q*.6);g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R=i%2?z*.35:z;g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}g.fill();break}
      case'blatt':g.scale(1,.45+.4*Math.sin(p.t*7+p.s));g.beginPath();g.ellipse(0,0,r*1.4,r*.8,0,0,7);g.fill();break;
      case'feder':g.rotate(Math.sin(p.t*4+p.s)*.7);g.beginPath();g.ellipse(0,0,r*1.8,r*.5,0,0,7);g.fill();g.fillStyle='#0002';g.fillRect(-r*1.8,-.5,r*3.6,1);break;
      case'note':g.beginPath();g.ellipse(0,0,r*.7,r*.5,-.3,0,7);g.fill();g.fillRect(r*.45,-r*2,r*.22,r*2);g.fillRect(r*.45,-r*2,r*.9,r*.35);break;
      case'text':{const z=back(Math.min(1,p.t/.25));g.rotate(-p.a);g.scale(z,z);g.font=`700 ${r}px Fredoka,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#fff';g.strokeText(p.s,0,0);g.fillText(p.s,0,0);break}
      default:g.beginPath();g.arc(0,0,r*(1-q*.5),0,7);g.fill()}
    g.restore();return true});
  if(FX.P.length)requestAnimationFrame(fxLoop);else{FX.run=false;g.clearRect(0,0,w,h)}}
// kind, cols, n, sp(eed), up, g(ravity), l(ife), r(adius), wide(Streuung), delay
function boom(x,y,o={}){if(RUHE)return;const n=o.n??12,cols=[].concat(o.cols||['#ffd02e','#e4432f','#fff']);if(FX.P.length>420)return;
  for(let i=0;i<n;i++){const a=rnd(0,Math.PI*2),sp=(o.sp??160)*rnd(.35,1);FX.P.push({k:o.kind||'dot',c:cols[i%cols.length],x:x+rnd(-1,1)*(o.wide||0),y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up??60),g:o.g??420,l:(o.l??.8)*rnd(.7,1.15),t:-(o.delay||0)*Math.random(),r:(o.r??5)*(o.kind=='text'||o.kind=='ring'?1:rnd(.6,1.2)),a:o.kind=='text'||o.kind=='herz'||o.kind=='note'?0:rnd(0,6),va:/text|herz|note|ring/.test(o.kind)?0:rnd(-6,6),dr:o.dr??1.2,s:o.text??rnd(0,6)})}
  if(!FX.run){FX.run=true;FX.last=performance.now();requestAnimationFrame(fxLoop)}}
const RAUCH={kind:'rauch',cols:['#fff'],sp:35,up:25,g:-20,l:.9,r:7,n:6};
const mitte=el=>{const a=el.getBoundingClientRect(),b=$('#screen').getBoundingClientRect();return[a.x-b.x+a.width/2,a.y-b.y+a.height/2]};
const boomEl=(el,o)=>boom(...mitte(el),o);
const konfetti=()=>{const w=$('#screen').clientWidth;boom(w/2,-10,{kind:'conf',n:90,cols:['#ffd02e','#e4432f','#1f7ae0','#5fb25c','#ff8fc7'],sp:120,up:-60,g:220,l:2.6,r:6,wide:w/2,delay:.7,dr:.7})};
// Easing und Feder
const back=t=>{t=clamp(t,0,1)-1;return 1+2.7*t*t*t+1.7*t*t};
const mix=(a,b,t)=>a+(b-a)*t, nah=(a,b,dt,k=12)=>mix(a,b,1-Math.exp(-k*dt));
const fed=(x=0)=>({x,v:0}), feder=(o,z,dt,k=170,d=11)=>{o.v+=((z-o.x)*k-o.v*d)*dt;o.x+=o.v*dt;return o.x};
const lid=(t,s=0)=>(t+s*1.37)%3.7<.14?.12:1;
const anim=(el,kf,ms,o={})=>{if(!el||RUHE)return{finished:Promise.resolve(),cancel(){}};const a=el.animate(kf,{duration:ms,easing:'ease-out',...o});a.finished.catch(()=>{});return a};
const wackel=(p=6,ms=380)=>anim($('#app'),Array.from({length:9},(_,i)=>({transform:i==8?'none':`translate(${rnd(-p,p)*(1-i/8)}px,${rnd(-p,p)*(1-i/8)}px) rotate(${rnd(-p,p)*.1*(1-i/8)}deg)`})),ms,{easing:'linear'});
const plopp=(el,ms=420)=>anim(el,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.55},{transform:'scale(.96)',offset:.78},{transform:'none'}],ms);
const nein=el=>anim(el,[0,-9,9,-7,7,-3,0].map(x=>({transform:`translateX(${x}px) rotate(${x}deg)`})),480);
const quetsch=(el,ms=420)=>anim(el,['none','scale(1.18,.78)','scale(.88,1.16)','scale(1.05,.95)','none'].map(transform=>({transform})),ms);
const eye=(g,x,y,r,px,py,t,s=0,pr=.45)=>{const l=lid(t,s);ell(g,x,y,r,r*l,'#fff');if(l>.5)circ(g,x+px,y+py,r*pr,'#1b1030');else line(g,[[x-r,y],[x+r,y]],'#1b1030',2)};
const blase=(g,x,y,r)=>{g.strokeStyle='#ffffffaa';g.lineWidth=1.4;g.beginPath();g.arc(x,y,r,0,7);g.stroke();circ(g,x-r*.35,y-r*.35,r*.25,'#ffffffcc')};
const wolke=(g,x,y,s,f='#ffffffd0')=>{for(const[a,b,r]of[[-22,3,13],[-6,-6,17],[13,-2,15],[27,5,10],[3,6,14]])circ(g,x+a*s,y+b*s,r*s,f)};
