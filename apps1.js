// ---------- 1 Pizza ----------
app('pizza','Pizzawurf','#e4432f','<path d="M7 13q17-9 34 0L24 43z" fill="#ffd36b"/><path d="M5 14Q24 2 43 14l-3 4Q24 9 8 18z" fill="#a85a22"/><circle cx="20" cy="20" r="4" fill="#a01c14"/><circle cx="29" cy="22" r="4" fill="#a01c14"/><circle cx="24" cy="31" r="3.5" fill="#a01c14"/>',c=>{
  const T={Salami:'#b3261e',Pilz:'#cdb08a',Ananas:'#ffb800',Olive:'#3c4a2a',Basilikum:'#2f9e44'};
  const on=[];let miss=0;
  const pizza=(g,x,y,r=80)=>{ell(g,x,y+9,r+12,r*.36,'#0002');ell(g,x,y+5,r+4,r*.34,'#c77a35');ell(g,x,y,r+4,r*.33,'#e9a553');ell(g,x,y-1,r-6,r*.27,'#ffd97a');on.forEach(o=>{const k=r/80;ell(g,x+o.x*k,y+o.y*k,9*k,5*k,T[o.t]);ell(g,x+o.x*k-2,y+o.y*k-1,3*k,1.5*k,'#fff5')})};
  const wurf=c=>{let cur='Salami',fly=[],spl=[];
    const u=c.ui('Zieh am Katapult nach hinten und lass los. Mindestens 5 Beläge müssen landen.',Object.keys(T).map(t=>`<button id="t${t}">${t}</button>`).join('')+'<button id="ok" class="p" disabled>Bestellen</button>');
    const s=c.stage(u.play),mark=()=>Object.keys(T).forEach(t=>u.b('t'+t).classList.toggle('on',t==cur));mark();
    Object.keys(T).forEach(t=>c.click('t'+t,()=>{cur=t;mark()}));c.click('ok',()=>root.scene(zahlen));
    let pull=null;const org=()=>({x:92,y:s.H-112}),vec=()=>{const o=org();let dx=o.x-pull.x,dy=o.y-pull.y,l=Math.hypot(dx,dy),m=Math.min(l,95)/(l||1);return{x:dx*m,y:dy*m}};
    s.down=p=>{if(p.x<185)pull={x:p.x,y:p.y}};s.move=p=>{if(pull)pull={x:p.x,y:p.y}};
    s.up=()=>{if(!pull)return;const v=vec(),o=org();pull=null;if(Math.hypot(v.x,v.y)<12)return;fly.push({t:cur,x:o.x-v.x,y:o.y-v.y,vx:v.x*4.7,vy:v.y*4.7});tone(200,.2,'triangle',.08,700)};
    c.loop((dt,t)=>{const g=s.g,H=s.H,px=252+Math.sin(t*1.1)*22,py=H-70;s.begin('#ffe0b8');
      for(let y=0;y<H-120;y+=40)for(let x=(y/40%2)*30-30;x<360;x+=60)box(g,x+2,y+2,56,36,4,'#fff0d6');
      box(g,0,H-120,360,120,0,'#c4553f');box(g,0,H-120,360,8,0,'#8f3325');
      spl.forEach(q=>{ell(g,q.x,q.y,13,8,T[q.t]);circ(g,q.x+12,q.y+5,3,T[q.t]);circ(g,q.x-10,q.y+8,4,T[q.t])});
      pizza(g,px,py);
      const o=org(),v=pull?vec():{x:18,y:-18};
      line(g,[[52,H-34],[92,H-84],[132,H-34]],'#6b3f2e',12);line(g,[[44,H-34],[140,H-34]],'#8d5a3f',12);line(g,[[92,H-84],[o.x-v.x,o.y-v.y]],'#a9713f',9);circ(g,92,H-84,8,'#3b2a3f');ell(g,o.x-v.x,o.y-v.y+5,15,8,'#6b3f2e');circ(g,o.x-v.x,o.y-v.y-2,9,T[cur]);
      if(pull)for(let i=1;i<6;i++){const q=i*.07;circ(g,o.x-v.x+v.x*4.7*q,o.y-v.y+v.y*4.7*q+260*q*q,3,'#2b173688')}
      fly=fly.filter(f=>{const oy=f.y;f.vy+=520*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;circ(g,f.x,f.y,9,T[f.t]);
        if(f.vy>0&&oy<=py&&f.y>=py&&Math.abs(f.x-px)<76){on.push({t:f.t,x:f.x-px,y:rnd(-1,1)*18*Math.sqrt(Math.max(0,1-((f.x-px)/78)**2))});tone(140,.12,'square',.05);u.say(on.length+' gelandet, '+miss+' daneben. '+pick(['Der Koch weint leise.','Fast wie in Italien, nur schlimmer.','Das war Absicht, oder?','Volltreffer!']));u.b('ok').disabled=on.length<5;return}
        if(f.y>H-12||f.x>375||f.x<-20){miss++;spl.push({t:f.t,x:clamp(f.x,8,350),y:clamp(f.y,90,H-14)});spl.splice(0,spl.length-25);u.say(pick(['Daneben. Reinigung wird berechnet.','Das war Oma Ernas Fenster.','Der Boden sagt danke.','Die Fliese hatte keinen Hunger.']));return}
        return true})})};
  const zahlen=c=>{const price=320+on.length*50+miss*20,V=[[200,17,'#e8c14a','#cfd4da'],[100,16,'#cfd4da','#e8c14a'],[50,16,'#e8b93a','#e8b93a'],[20,14,'#e8b93a','#e8b93a'],[10,12,'#e8b93a','#e8b93a']];let sum=0,co=[],hold=null,won=false;
    const u=c.ui(`Macht ${euro(price)}, davon ${euro(miss*20)} Reinigung. Bitte passend in die Kasse ziehen.`,'<button id="leer">Kasse auskippen</button>'),s=c.stage(u.play);
    c.click('leer',()=>{sum=0;u.say('Alles wieder raus. Offen: '+euro(price))});
    const add=()=>{if(co.length<9){const v=pick(V);co.push({v,x:rnd(20,340),y:90+rnd(0,40),vx:0,vy:0,a:0})}};for(let i=0;i<7;i++)add();c.every(900,add);
    s.down=p=>{hold=co.filter(k=>Math.hypot(k.x-p.x,k.y-p.y)<30).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null};
    s.up=p=>{if(!hold||won)return hold=null;if(p.y<82){sum+=hold.v[0];co=co.filter(k=>k!=hold);tone(1200,.15,'sine',.06,1700);
        if(sum==price){won=true;u.say('Passend! Niemand ist überraschter als wir.');c.after(1400,()=>root.scene(liefern))}
        else if(sum>price){sum=0;u.say('Zu viel. Wir können nicht wechseln, also fangen wir von vorn an.')}else u.say('Noch '+euro(price-sum)+' offen.')}
      else hold.vx=hold.vy=0;hold=null};
    c.loop((dt,t)=>{const g=s.g,H=s.H,til=Math.sin(t*.7)*.2+Math.sin(t*1.9)*.06,ty=x=>H-90+(x-180)*Math.tan(til);s.begin('#ffd9c9');
      box(g,60,8,240,70,16,'#3b2a3f');box(g,72,42,216,24,6,'#160d22');txt(g,'Kasse: '+euro(sum),180,26,17,'#fff');
      line(g,[[180,H-80],[180,H]],'#6b3f2e',26);line(g,[[28,ty(28)+9],[332,ty(332)+9]],'#8d5a3f',18);line(g,[[28,ty(28)+3],[332,ty(332)+3]],'#c08552',6);
      co=co.filter(k=>{const r=k.v[1];if(k==hold){k.x=s.p.x;k.y=s.p.y}else{k.vy+=700*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;if(k.x>24&&k.x<336&&k.y>ty(k.x)-r&&k.y<ty(k.x)+22){k.y=ty(k.x)-r;k.vy=0;k.vx+=Math.sin(til)*300*dt;k.a+=k.vx*dt/r}}
        g.save();g.translate(k.x,k.y);g.rotate(k.a);circ(g,0,0,r,'#8a6a1c');circ(g,0,-1,r-1,k.v[2]);circ(g,0,-1,r*.68,k.v[3]);txt(g,k.v[0]>=100?k.v[0]/100+'€':k.v[0]+'',0,0,13);g.restore();return k.y<H+30})})};
  const liefern=c=>{let d=0,away=0,eyes=false,done=false;const title=document.title;
    const u=c.ui('Bote Bodo ist unterwegs, aber schüchtern. Er fährt nur, wenn du nicht hinschaust. Wechsle den Tab!','<button id="auge" class="p">Augen zuhalten (gedrückt halten)</button>'),s=c.stage(u.play);
    c.on(document,'visibilitychange',()=>{if(done)return;if(document.hidden){away=Date.now();document.title='Bodo fährt gerade'}else{document.title=title;if(away){d=Math.min(100,d+(Date.now()-away)/1000*4);away=0;u.say(pick(['Er hat dich gesehen und tut so, als wäre er ein Busch.','Du hast geguckt! Bodo wird rot.','Bodo pfeift unschuldig.']))}}});
    c.end(()=>document.title=title);c.hold(u.b('auge'),()=>eyes=true,()=>{eyes=false;if(!done)u.say('Ertappt. Bodo steht sofort still. '+Math.round(d)+' % geschafft.')});
    c.loop((dt,t)=>{const g=s.g,H=s.H;if(eyes)d=Math.min(100,d+dt*5);if(d>=100&&!done){done=true;eyes=false;document.title=title;u.row.innerHTML='<button id="neu" class="p">Noch eine Pizza</button>';c.click('neu',()=>{on.length=0;miss=0;root.scene(wurf)});u.say('Geliefert! Bodo hat geklingelt und ist weggerannt.');tone(660,.5,'sine',.08,520)}
      if(eyes){s.begin('#160d22');for(let i=0;i<4;i++)box(g,20+i*84,-30+Math.abs(i-1.5)*20,72,H*.75,36,'#d99a78');txt(g,'Leises Fahrradklingeln…',180,H-50,19,'#fff');return}
      s.begin('#a9dcf5');ell(g,60,H-90,190,80,'#8cc46e');ell(g,310,H-80,190,90,'#7ab861');box(g,0,H-95,360,95,0,'#59616e');for(let x=10;x<360;x+=60)box(g,x,H-50,34,6,3,'#fff');
      box(g,288,H-215,66,122,4,'#ffe9c2');g.fillStyle='#c4553f';g.beginPath();g.moveTo(278,H-213);g.lineTo(321,H-262);g.lineTo(364,H-213);g.fill();box(g,306,H-142,28,49,3,'#8d5a3f');txt(g,'Du',321,H-180,15);
      box(g,20,22,320,18,9,'#fff');if(d>1)box(g,20,22,3.2*d,18,9,'#e4432f');txt(g,'Noch '+Math.ceil((100-d)*30)+' m',180,58,17);
      if(done){pizza(g,165,H-60,95);bubble(g,'Guten Appetit. Bitte nicht anschauen.',165,H-150);return}
      const x=40+d*2.2,y=H-88;circ(g,x-17,y,13,'#2b1736');circ(g,x-17,y,8,'#a9dcf5');circ(g,x+19,y,13,'#2b1736');circ(g,x+19,y,8,'#a9dcf5');line(g,[[x-17,y],[x-4,y-22],[x+14,y-22],[x+19,y]],'#e4432f',4);line(g,[[x-4,y-26],[x,y-46],[x+13,y-28]],'#1f7ae0',9);circ(g,x+1,y-59,9,'#f1b48f');box(g,x-34,y-46,24,22,3,'#e4432f');
      for(const[a,b,r]of[[-22,-18,20],[2,-34,24],[24,-16,20],[0,-8,24]])circ(g,x+a,y+b+6,r,'#2f8a4a');circ(g,x-5,y-34,3.5,'#fff');circ(g,x+7,y-34,3.5,'#fff');circ(g,x-5+Math.sin(t),y-34,1.7,'#000');circ(g,x+7+Math.sin(t),y-34,1.7,'#000');bubble(g,'Ich bin ein Busch.',x+20,y-84)})};
  const root=c;c.scene(wurf)});

// ---------- 2 Suchmaschine ----------
app('suche','Angelsuche','#1679a8','<path d="M0 26q12-5 24 0t24 0v22H0z" fill="#0b4f73"/><path d="M12 6l22 6v16q0 6-6 5" fill="none" stroke="#fff" stroke-width="3"/><path d="M12 38q9-9 18 0l6-5v10l-6-5q-9 9-18 0z" fill="#ffb347"/>',c=>{
  let q='';
  const teich=c=>{const u=c.ui('','<button id="weg">Letzten zurückwerfen</button><button id="los" class="p">Suchen</button>'),s=c.stage(u.play);
    const show=t=>u.say((q?'Suche: '+q.replace(/ /g,'·'):'Tippe in den Teich, um die Angel auszuwerfen.')+(t?'  '+t:''));show();
    const mk=ch=>({ch,x:rnd(0,360),y:rnd(.12,.95),v:rnd(14,38)*pick([-1,1]),c:pick(['#ffb347','#ff7d6b','#ffe066','#9be3c1','#f7a8d0'])});
    const fish=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','Leer','Stiefel'].map(mk);let hook=null;
    s.down=p=>{if(!hook&&p.y>110)hook={x:p.x,y:70,to:p.y,up:false,f:null}};
    c.click('weg',()=>{q=q.slice(0,-1);show()});c.click('los',()=>q.trim()?root.scene(fragen):show('Ohne Köder keine Antwort.'));
    c.loop((dt,t)=>{const g=s.g,H=s.H,top=104,fy=f=>top+18+f.y*(H-top-30);s.begin('#bfe8f5');circ(g,310,38,22,'#fff3c4');ell(g,70,108,130,34,'#6fb35d');ell(g,300,110,140,28,'#8cc46e');box(g,0,top,360,H,0,'#1f8fc0');box(g,0,top+(H-top)*.5,360,H,0,'#17729c');for(let i=0;i<9;i++)ell(g,(i*47+t*8)%400-20,top+4,18,3,'#fff6');
      const hx=hook?hook.x:180;line(g,[[20,96],[hx,46]],'#6b3f2e',4);if(hook){if(!hook.up){hook.y+=260*dt;const hit=fish.find(f=>Math.abs(f.x-hook.x)<18&&Math.abs(fy(f)-hook.y)<14);if(hit){hook.f=hit;hook.up=true}else if(hook.y>=hook.to)hook.up=true}
        else{hook.y-=240*dt;if(hook.y<62){const f=hook.f;if(f){tone(500,.12,'sine',.06,900);if(f.ch=='Stiefel'){q=q.slice(0,-1);show('Ein Stiefel! Er hat einen Buchstaben gefressen.')}else{if(q.length<24)q+=f.ch=='Leer'?' ':f.ch;show()}Object.assign(f,mk(f.ch),{x:f.v>0?-20:380})}else show('Nichts dran.');hook=null}}
        if(hook){line(g,[[hx,46],[hook.x,hook.y]],'#fff',1.5);g.strokeStyle='#dfe3ea';g.lineWidth=3;g.beginPath();g.arc(hook.x-4,hook.y,5,0,3.4);g.stroke()}}
      fish.forEach(f=>{let y=fy(f);if(hook&&hook.f==f){f.x=hook.x;y=hook.y+10}else{f.x+=f.v*dt;if(f.x<-24)f.x=384;if(f.x>384)f.x=-24;y+=Math.sin(t*2+f.v)*3}
        if(f.ch=='Stiefel'){box(g,f.x-7,y-15,13,24,3,'#4a3226');box(g,f.x-7,y+2,26,10,5,'#4a3226');return}
        const d=Math.sign(f.v);g.fillStyle=f.c;g.beginPath();g.moveTo(f.x-d*12,y);g.lineTo(f.x-d*24,y-9);g.lineTo(f.x-d*24,y+9);g.fill();ell(g,f.x,y,f.ch=='Leer'?21:16,12,f.c);txt(g,f.ch,f.x,y+1,f.ch=='Leer'?13:17)})})};
  const fragen=c=>{const Q=[['Warum willst du das wissen?',['Nur so','Es ist dringend','Das geht dich nichts an']],['Weiß deine Mutter, dass du das suchst?',['Ja','Nein','Sie hat mich geschickt']],['Und was, wenn die Antwort „Dienstag“ wäre?',['Dann wäre ich fertig','Ich hasse Dienstage','Welcher Dienstag?']],['Hast du schon mal in der Küche nachgesehen?',['Ja, nichts','Ich habe keine Küche','Moment…']],['Glaubst du, die Frage möchte beantwortet werden?',['Sie wirkt offen dafür','Nein','Frag sie doch']]].sort(()=>Math.random()-.5);let i=0;
    const next=()=>{if(i==3)return root.scene(treffer);const[f,a]=Q[i++];c.el.innerHTML=`<div class="pad"><p>Du suchst: ${esc(q)}</p><h3>${f}</h3><div class="row" style="flex-direction:column">${a.map(x=>`<button>${x}</button>`).join('')}</div><p>Rückfrage ${i} von 3</p></div>`;c.el.querySelectorAll('button').forEach(b=>b.onclick=next)};next()};
  const treffer=c=>{const u=c.ui('Ungefähr 1 Ergebnis in viel zu langer Zeit. Fang es!','<button id="neu">Neu angeln</button>');c.click('neu',()=>{q='';root.scene(teich)});
    u.play.innerHTML=`<div class="pad">${['Meintest du: Warum fragst du nicht jemand anderen?','Zehn Gründe, die Frage noch mal zu überdenken','Forum: Hatte das gleiche Problem. Hat sich erledigt. (Keine weitere Erklärung)'].map(x=>`<p><b>${x}</b></p>`).join('')}</div><a class="link flee" id="erg" target="_blank" rel="noopener" href="https://de.wikipedia.org/w/index.php?search=${encodeURIComponent(q.trim().toLowerCase())}">Richtiges Ergebnis</a>`;
    const a=$('#erg',c.el);let n=0,x=100,y=190;const put=()=>{a.style.left=x+'px';a.style.top=y+'px'};put();
    const flee=()=>{if(n>=14)return;n++;const w=u.play.clientWidth-156,h=u.play.clientHeight-62,ox=x,oy=y;for(let i=0;i<20;i++){x=rnd(4,w);y=rnd(4,h);if(Math.hypot(x-ox,y-oy)>110)break}put();tone(700+n*30,.07,'square',.02);if(n==7)u.say('Es wird langsamer. Bleib dran!');if(n==14){a.textContent='Na gut. Klick mich.';u.say('Es ist erschöpft. Jetzt hast du es.')}};
    c.on(u.play,'pointermove',e=>{const r=a.getBoundingClientRect();if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-28)<92&&!a._w){a._w=1;c.after(230,()=>a._w=0);flee()}});
    c.on(a,'click',e=>{if(n<14){e.preventDefault();flee()}})};
  const root=c;c.scene(teich)});

// ---------- 3 Wetter ----------
app('wetter','Wettermacher','#d9730d','<circle cx="18" cy="18" r="10" fill="#ffe066"/><path d="M14 38h22c8 0 8-11 0-11-2-9-14-9-16-2-9-2-13 13-6 13z" fill="#fff"/><path d="M18 41l-2 5M27 41l-2 5M35 41l-2 5" stroke="#9fe0ff" stroke-width="3"/>',c=>{
  const Z=[['Grillfest bei Tante Gerda',90,0,0],['Beerdigung eines Regenwurms',20,75,90],['Perfektes Wetter für Sockensuche',50,50,30],['Norddeutscher Hochsommer',40,100,60],['Hochzeit zweier Schnecken',30,50,100],['Ein Tag, an dem man alles absagt',5,100,80]];
  let z=pick(Z);const u=c.ui('','<button id="fertig" class="p">Wetter abgeben</button>'),s=c.stage(u.play);
  let sun=10,rain=0,ca=0,la=null,cr=null,drops=[];const cl=[0,1,2,3].map(i=>({x:i%2?318-i*8:40+i*8,y:80+i*34,wet:1,sh:0,d:0}));
  const start=()=>{z=pick(Z);sun=10;rain=0;cl.forEach(k=>k.wet=1);$('.sheet',c.el)?.remove();u.say('Bestellt: „'+z[0]+'“. Kurbel die Sonne hoch, schieb Wolken, schüttel sie zum Auswringen.')};start();
  const K=()=>({x:304,y:s.H-62});
  s.down=p=>{const k=K();if(Math.hypot(p.x-k.x,p.y-k.y)<56){la=Math.atan2(p.y-k.y,p.x-k.x);return}cr=cl.find(k=>Math.abs(k.x-p.x)<48&&Math.abs(k.y-p.y)<32);if(cr)cr.ox=p.x-cr.x,cr.oy=p.y-cr.y};
  s.move=p=>{if(la!=null){const k=K(),a=Math.atan2(p.y-k.y,p.x-k.x);let d=a-la;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;la=a;ca+=d;sun=clamp(sun+d*2.6,0,100)}
    if(cr){const nx=p.x-cr.ox,d=nx-cr.x;if(d*cr.d<0&&Math.abs(d)>1)cr.sh=Math.min(1,cr.sh+.22);if(d)cr.d=d;cr.x=nx;cr.y=clamp(p.y-cr.oy,40,s.H-190)}};
  s.up=()=>{la=cr=null};
  const cover=()=>cl.filter(k=>Math.abs(k.x-170)<95).length*25;
  c.click('fertig',()=>{const e=[Math.abs(sun-z[1]),Math.abs(cover()-z[2]),Math.abs(rain-z[3])],f=Math.round((e[0]+e[1]+e[2])/3);
    c.sheet(`<h3>${f} % falsch</h3><p>Sonne ${Math.round(sun)} statt ${z[1]}, Wolken ${cover()} statt ${z[2]}, Regen ${Math.round(rain)} statt ${z[3]}.\n${f<8?'Unheimlich gut. Wir melden dich trotzdem dem Wetteramt.':f<25?'Fast. Ein Rentner hat sich nur leicht beschwert.':f<45?'Drei Gartenpartys sind deinetwegen geplatzt.':'Eine Kuh ist beleidigt ausgewandert.'}</p><div class="row"><button id="nz" class="p">Nächstes Wetter</button></div>`);c.click('nz',start)});
  c.loop((dt,t)=>{const g=s.g,H=s.H,gy=H-125;if(la==null)sun=Math.max(0,sun-dt*.7);const l=sun/100;s.begin(`rgb(${40+90*l|0},${50+150*l|0},${100+140*l|0})`);
    const sy=gy+20-l*(gy-60);circ(g,170,sy,46,'#ffe06655');circ(g,170,sy,34,'#ffe066');circ(g,160,sy-5,3,'#2b1736');circ(g,180,sy-5,3,'#2b1736');line(g,l>.6?[[160,sy+9],[170,sy+14],[180,sy+9]]:[[161,sy+12],[179,sy+12]],'#2b1736',3);
    box(g,0,gy,360,140,0,'#5fa653');[[70,40,'#ffe9c2'],[125,56,'#ffc9b0'],[185,44,'#d8ecff'],[232,60,'#ffe9c2']].forEach(([x,h,f])=>{box(g,x-22,gy+8-h,44,h,2,f);g.fillStyle='#a63d2d';g.beginPath();g.moveTo(x-28,gy+8-h);g.lineTo(x,gy-16-h);g.lineTo(x+28,gy+8-h);g.fill();box(g,x-6,gy-14,12,22,2,'#6b3f2e')});
    cl.forEach(k=>{k.sh=Math.max(0,k.sh-dt*.9);if(k.sh>.35&&k.wet>0){k.wet-=dt*.35;for(let i=0;i<2;i++)drops.push({x:k.x+rnd(-34,34),y:k.y+18})}else k.wet=Math.min(1,k.wet+dt*.08);const sq=1-k.sh*.35,f=k.wet>.6?'#b7c0d1':'#fff';for(const[a,b,r]of[[-26,4,17],[-8,-8,22],[14,-4,20],[30,6,14],[4,8,18]])circ(g,k.x+a*sq,k.y+b,r,f);circ(g,k.x-6,k.y,2.5,'#2b1736');circ(g,k.x+8,k.y,2.5,'#2b1736');k.sh>.3?ell(g,k.x+1,k.y+9,4,5,'#2b1736'):line(g,[[k.x-3,k.y+9],[k.x+5,k.y+9]],'#2b1736',2)});
    drops=drops.filter(d=>{d.y+=380*dt;line(g,[[d.x,d.y],[d.x-2,d.y+8]],'#d6f1ff',2.5);if(d.y>gy){if(Math.abs(d.x-170)<130)rain=Math.min(100,rain+.35);return}return true});rain=Math.max(0,rain-dt*.5);
    const k=K();circ(g,k.x,k.y,42,'#6b3f2e');circ(g,k.x,k.y,34,'#c08552');const hx=k.x+Math.cos(ca)*30,hy=k.y+Math.sin(ca)*30;line(g,[[k.x,k.y],[hx,hy]],'#3b2a3f',8);circ(g,hx,hy,11,'#e4432f');
    [['Sonne',sun],['Wolken',cover()],['Regen',rain]].forEach(([n,v],i)=>{const y=H-86+i*26;txt(g,n,14,y,14,'#fff','left');box(g,74,y-7,150,14,7,'#0004');if(v>1)box(g,74,y-7,Math.max(10,v*1.5),14,7,['#ffe066','#fff','#8fd8ff'][i])})})});

// ---------- 4 Bank ----------
app('bank','Wackelbank','#2d6a4f','<path d="M6 18L24 6l18 12z" fill="#fff"/><path d="M11 21v14M20 21v14M28 21v14M37 21v14" stroke="#fff" stroke-width="4"/><path d="M4 39q20 7 40-2" stroke="#ffd02e" stroke-width="5" fill="none"/>',c=>{
  const pass=c=>{const W=[['KÄ','SE','FUSS','SIEBEN'],['OMA','TANZT','HEUTE','ACHT'],['GUR','KEN','KÖNIG','ZWÖLF']],w=pick(W),M={KÄ:['Knie?','Tee?'],SE:['See?','Zeh?'],FUSS:['Bus?','Mus?'],SIEBEN:['Rüben?','Sieb?'],OMA:['Koma?','Roma?'],TANZT:['Gans?','Schwanz?'],HEUTE:['Beute?','Häute?'],ACHT:['Pracht?','Yacht?'],GUR:['Uhr?','Gurt?'],KEN:['Ken wer?','Zehn?'],KÖNIG:['Honig?','Wenig?'],ZWÖLF:['Wölfe?','Elf?']};
    let i=0,l=0,dir=0,lo=45,say='Guten Tag. Wer? Was? Wie bitte?',ear=0;
    const u=c.ui('Dein Passwort heute: '+w.join('-')+'. Bring es Herrn Dröge bei, Stück für Stück.','<button id="ruf" class="p">Rufen (halten, dann loslassen)</button>'),s=c.stage(u.play);
    const zone=()=>lo=rnd(25,72);zone();
    c.hold(u.b('ruf'),()=>{dir=1;l=0},()=>{dir=0;if(i>=w.length)return;const p=w[i];if(l>=lo&&l<=lo+18){i++;say='Ach, '+p+'! Sagen Sie das doch gleich.';tone(880,.15);zone();if(i==w.length){say='Alles notiert. Auf Ihre Stirn-Notiz.';u.say('Eingeloggt! Er hat es laut durch die Filiale wiederholt.');c.after(1900,()=>root.scene(brueck))}}
      else if(l>lo){say='Nicht so schreien! Jetzt pfeift das Gerät.';ear=1;tone(2400,.5,'sine',.03);if(i)i--}else say=pick(M[p])+' Haben wir nicht.'});
    c.loop((dt,t)=>{const g=s.g,H=s.H;if(dir)l=Math.min(100,l+dt*52);ear=Math.max(0,ear-dt);s.begin('#cfe3d3');box(g,24,16,312,H*.5,6,'#e8f2ea');const x=180+(ear?Math.sin(t*60)*4:0),y=H-190;
      box(g,x-58,y+34,116,120,30,'#4a5568');g.fillStyle='#fff';g.beginPath();g.moveTo(x-16,y+34);g.lineTo(x+16,y+34);g.lineTo(x,y+64);g.fill();line(g,[[x,y+44],[x,y+80]],'#b3261e',8);ell(g,x,y,40,47,'#f0bd97');ell(g,x-42,y+2,11,16,'#e3a57c');ell(g,x+42,y+2,11,16,'#e3a57c');line(g,[[x+46,y+2],[x+78,y-14]],'#c99b2e',9);g.fillStyle='#e3b94a';g.beginPath();g.moveTo(x+70,y-18);g.lineTo(x+104,y-48);g.lineTo(x+112,y-4);g.lineTo(x+78,y-6);g.fill();
      circ(g,x-15,y-4,11,'#fff');circ(g,x+15,y-4,11,'#fff');circ(g,x-15,y-3,3,'#000');circ(g,x+15,y-3,3,'#000');line(g,[[x-26,y-20],[x-6,y-17]],'#ddd',5);line(g,[[x+6,y-17],[x+26,y-20]],'#ddd',5);ell(g,x,y+14,18,6,'#e8e8e8');dir?0:ell(g,x,y+24,8,4,'#7c2f2f');
      box(g,0,H-66,360,66,0,'#7a4a30');box(g,0,H-70,360,9,0,'#a9713f');bubble(g,say,180,42,15);
      box(g,16,H-44,328,22,11,'#2b1736');box(g,16+lo*3.28,H-44,59,22,4,'#74c69d');if(l>1)box(g,16,H-40,Math.max(12,l*3.28),14,7,'#ffd02e');
      w.forEach((p,j)=>{box(g,18+j*82,70,78,32,8,j<i?'#2d6a4f':'#ffffff');txt(g,j<i?p:'???',57+j*82,87,14,j<i?'#fff':'#2b1736')})})};
  const brueck=c=>{let ok=0,lost=0,x=0,a=.05,v=0,inp=0,fall=0,fin=false;const need=5;
    const u=c.ui('Überweise 5,00 € an die Stadtwerke. Jede Münze muss zu Fuß rüber. Halte das Gleichgewicht!','<button id="li" class="p">Nach links lehnen</button><button id="re" class="p">Nach rechts lehnen</button>'),s=c.stage(u.play);
    c.hold(u.b('li'),()=>inp=-1,()=>inp=0);c.hold(u.b('re'),()=>inp=1,()=>inp=0);c.on(window,'keydown',e=>{if(e.key=='ArrowLeft')inp=-1;if(e.key=='ArrowRight')inp=1});c.on(window,'keyup',e=>{if(e.key.startsWith('Arrow'))inp=0});
    const reset=()=>{x=0;a=rnd(-.08,.08);v=0;fall=0};
    c.loop((dt,t)=>{const g=s.g,H=s.H,by=H*.52,bx=k=>78+k*204,yy=k=>by+Math.sin(k*Math.PI)*24+Math.sin(t*2.3+k*7)*5;
      if(!fin){if(fall){fall+=dt;if(fall>1.3)reset()}else{x+=dt*.19;v+=(a*2.7+inp*3.2+Math.sin(t*1.7)*.5+Math.sin(t*3.1)*.3)*dt;v*=1-dt*.6;a+=v*dt;if(Math.abs(a)>1.05){fall=.01;lost++;tone(500,.6,'sine',.06,90);u.say(pick(['Platsch. Das nennen wir Bearbeitungsgebühr.','Der Fluss dankt für Ihre Einlage.','Die Forelle ist jetzt vermögend.']))}
        if(x>=1){ok++;tone(1200,.2,'sine',.06,1800);reset();u.say(ok+' von 5 € sind drüben. '+(5-ok?'Nächste Münze!':''));if(ok==need){fin=true;u.say('Überweisung fertig. Gebühren im Fluss: '+lost+',00 €. Wertstellung in 3 bis 40 Werktagen.');u.row.innerHTML='<button id="neu" class="p">Noch eine Überweisung</button>';c.click('neu',()=>root.scene(brueck))}}}}
      s.begin('#bfe6f2');ell(g,180,by+20,220,60,'#a5d3a0');box(g,0,H*.76,360,H,0,'#2a8fbd');for(let i=0;i<8;i++)ell(g,(i*55+t*30)%420-30,H*.8+i%3*18,20,3,'#fff7');box(g,-20,by,100,H,14,'#7d5a44');box(g,-20,by,100,14,7,'#5fa653');box(g,280,by,100,H,14,'#7d5a44');box(g,280,by,100,14,7,'#5fa653');
      const P=[];for(let k=0;k<=1.001;k+=.05)P.push([bx(k),yy(k)]);line(g,P.map(([q,w])=>[q,w-30]),'#8d5a3f',3);P.forEach(([q,w])=>{line(g,[[q,w],[q,w-30]],'#8d5a3f',1.5);box(g,q-5,w-2,9,7,2,'#a9713f')});
      const pile=Math.max(0,24-ok-lost);for(let i=0;i<pile;i++){const r=Math.floor((Math.sqrt(8*i+1)-1)/2);circ(g,36+(i%7-3)*8+(i/7|0)*4,by-5-(i/7|0)*7,7,i%2?'#e8b93a':'#f4d06b')}for(let i=0;i<ok;i++)circ(g,300+i*11,by-6,7,'#e8b93a');box(g,300,by-60,48,40,4,'#fff');txt(g,'Strom',324,by-40,14);line(g,[[324,by-20],[324,by]],'#59616e',4);
      if(!fin){const X=bx(clamp(x,0,1)),Y=yy(clamp(x,0,1))+(fall?fall*fall*260:0);g.save();g.translate(X,Y);g.rotate(fall?a*(1+fall*3):a);const q=Math.sin(t*9)*5;line(g,[[0,-18],[q,0]],'#2b1736',5);line(g,[[0,-18],[-q,0]],'#2b1736',5);line(g,[[0,-18],[0,-38]],'#2d6a4f',11);circ(g,0,-50,9,'#f0bd97');line(g,[[-9,-56],[9,-56]],'#2b1736',5);line(g,[[-18,-42],[0,-34],[18,-42]],'#2d6a4f',5);circ(g,0,-72,11,'#b5891f');circ(g,0,-73,10,'#f4d06b');txt(g,'1€',0,-72,13);g.restore();box(g,110,18,140,12,6,'#fff');circ(g,180+clamp(a,-1,1)*64,24,10,Math.abs(a)>.6?'#e4432f':'#2d6a4f')}})};
  const root=c;c.scene(pass)});

// ---------- 5 Schafrechner ----------
app('rechner','Schafrechner','#4c7a34','<rect x="7" y="17" width="34" height="19" rx="9" fill="#fff"/><circle cx="14" cy="17" r="7" fill="#fff"/><circle cx="24" cy="14" r="8" fill="#fff"/><circle cx="34" cy="17" r="7" fill="#fff"/><path d="M15 35v8M33 35v8" stroke="#2b1736" stroke-width="4"/><path d="M24 19v12M18 25h12" stroke="#2b1736" stroke-width="4"/>',c=>{
  let A=null,O=null,B=null;
  const tasten=c=>{A=O=B=null;const K=['7','8','9','÷','4','5','6','×','1','2','3','−','0','C','=','+'];
    c.el.innerHTML=`<div class="disp" id="d">0</div><div class="pad" style="padding-bottom:0"><p style="margin:0" id="m">Einstellige Zahlen bitte. Mehr Schafe pro Seite passen nicht durchs Tor.</p></div><div class="keys">${K.map((k,i)=>`<button id="k${i}" class="${i%4==3||k=='='?'p':''}">${k}</button>`).join('')}</div>`;
    const d=()=>$('#d',c.el).textContent=[A??0,O,B].filter(x=>x!=null).join(' ');
    K.forEach((k,i)=>c.click('k'+i,()=>{if(k=='C')A=O=B=null;else if(k=='=')return A!=null&&O&&B!=null?root.scene(weide):($('#m',c.el).textContent='Der Bauer braucht zwei Zahlen und einen Grund.');else if(/\d/.test(k))O?B=+k:A=+k;else{A=A??0;O=k}d()}))};
  const weide=c=>{const minus=O=='−',n=O=='+'?A+B:O=='×'?A*B:A,need=minus?Math.min(A,B):n,div=O=='÷';
    const u=c.ui({'+':`Treib ${A} weiße und ${B} braune Schafe ins Gehege.`,'−':`Scheuch ${B} Schafe aus dem Gehege.`,'×':`${A} mal ${B}. Die Schafe haben sich da was überlegt. Alle ins Gehege!`,'÷':`${A} Schafe, geteilt durch ${B}. Sie haben die Schere gesehen und sind nervös.`}[O],'<button id="hund">Hund rufen</button><button id="zur">Andere Rechnung</button>'),s=c.stage(u.play);
    c.click('zur',()=>root.scene(tasten));let dog=0;c.click('hund',()=>{dog=3;tone(220,.12,'square',.07,120);u.say('Wuff! Hund Horst hilft genau drei Sekunden.')});
    const sc=n>40?.6:n>20?.75:.95,F=205,sh=Array.from({length:n},(_,i)=>({x:minus?rnd(F+30,340):rnd(20,F-40),y:rnd(50,s.H-40),vx:0,vy:0,in:minus,w:O=='+'&&i>=A?'#a9774f':'#fffaf0',d:1}));
    let cnt=-1,mode='drive',sleep=false,res;const inside=()=>sh.filter(q=>q.in).length;
    const erg=()=>{if(O=='+')return[A+B,''];if(O=='×')return[A*B,''];if(minus)return[A-B,A<B?`Du schuldest dem Bauern ${B-A} Schaf${B-A>1?'e':''}.`:''];
      if(!B)return['∞','Null Gehege. Die Schafe sind frei und haben eine Band gegründet.'];const r=A%B;return[String(+(A/B).toFixed(3)).replace('.',','),r?`Rest ${r}. Es wurde nur Wolle geschnitten, aber das Vertrauen ist weg.`:'Geht auf. Lautes Aufatmen in der Herde.']};
    const zahl=()=>{const tot=minus?A-need:n;if(cnt>=tot){mode='end';const[r,x]=erg();res=r;u.say(`${A} ${O} ${B} = ${r}. ${x}`);u.row.innerHTML='<button id="neu" class="p">Neue Rechnung</button>';c.click('neu',()=>root.scene(tasten));return}
      if(cnt>1&&Math.random()<.13){sleep=true;u.say('Der Bauer ist beim Zählen eingeschlafen.');u.row.innerHTML='<button id="weck" class="p">Bauer wecken</button>';c.click('weck',()=>{sleep=false;honk();u.row.innerHTML='';const b=Math.random()<.4;if(b)cnt=0;u.say(b?'Huch! Wo war ich? Ach, von vorn.':'Bin wach! Ich habe nur die Augen gezählt.');c.after(600,zahl)});return}
      cnt++;tone(300+cnt*12,.06);c.after(n>30?170:380,zahl)};
    const check=()=>{const done=minus?sh.filter(q=>!q.in).length>=need:inside()>=need;if(mode=='drive'&&done){mode='count';cnt=0;u.row.innerHTML='';u.say('Tor zu. Der Bauer zählt. Bitte nicht reden.');c.after(900,zahl)}};
    c.loop((dt,t)=>{const g=s.g,H=s.H,g1=H*.36,g2=H*.68;check();dog=Math.max(0,dog-dt);s.begin('#8cc46e');box(g,F,0,360,H,0,'#79b25d');for(let i=0;i<26;i++)line(g,[[(i*83)%355,(i*131)%H],[(i*83)%355+3,(i*131)%H-7]],'#5a9a47',2);
      sh.forEach((q,i)=>{if(mode=='drive'){const dx=q.x-s.p.x,dy=q.y-s.p.y,d=Math.hypot(dx,dy)||1,R=div?96:78;if(d<R){const f=(R-d)*(div?15:12);q.vx+=dx/d*f*dt;q.vy+=dy/d*f*dt}
          if(dog&&q.in==minus){const near=Math.abs(q.x-F)<45,tx=(near?(minus?F-80:F+80):F)-q.x,ty=(g1+g2)/2-q.y,l=Math.hypot(tx,ty)||1;q.vx+=tx/l*260*dt;q.vy+=ty/l*260*dt}
          q.vx+=rnd(-60,60)*dt;q.vy+=rnd(-60,60)*dt}
        q.vx*=1-2.2*dt;q.vy*=1-2.2*dt;const ox=q.x;q.x=clamp(q.x+q.vx*dt,14,346);q.y=clamp(q.y+q.vy*dt,44,H-20);
        if((ox<F)!=(q.x<F)){const ok=mode=='drive'&&q.y>g1&&q.y<g2&&q.in==minus;if(ok)q.in=!q.in;else{q.x=ox;q.vx*=-.5}}
        if(Math.abs(q.vx)>3)q.d=Math.sign(q.vx)});
      [...sh].sort((a,b)=>a.y-b.y).forEach(q=>{const sp=Math.hypot(q.vx,q.vy);drawSheep(g,q.x,q.y,sc,q.w,q.d,sp>12?t:0);if(div){line(g,[[q.x,q.y-15],[q.x,q.y+10]],'#e4432f',1.5);circ(g,q.x+18*q.d*sc,q.y-15*sc,2.5,'#8fd8ff')}});
      if(mode!='drive')sh.filter(q=>q.in).slice(0,cnt).forEach((q,i)=>{circ(g,q.x,q.y-18,10,'#ffd02e');txt(g,i+1,q.x,q.y-17,13)});
      const open=mode=='drive';for(let y=8;y<H;y+=24)if(!open||y<g1-6||y>g2){box(g,F-4,y,8,22,3,'#fff6df')}line(g,[[F,0],[F,open?g1-8:H]],'#d9c49a',4);if(open)line(g,[[F,g2],[F,H]],'#d9c49a',4);
      if(open){txt(g,'Tor',F,(g1+g2)/2,15,'#fff');if(dog)drawDog(g,s.p.x>0?s.p.x:60,s.p.y>0?s.p.y:H*.5,t)}
      const bx=F+34,by=30;line(g,[[bx,by+14],[bx,by+34]],'#1f5fa8',18);circ(g,bx,by,12,'#f0bd97');line(g,[[bx-19,by-7],[bx+19,by-7]],'#d9a431',6);box(g,bx-10,by-19,20,13,4,'#d9a431');sleep?txt(g,'Zzz',bx+34,by-6,18):mode=='count'?bubble(g,cnt+'…',bx+54,by):mode=='end'&&bubble(g,'Macht '+res,bx+66,by,18);
      txt(g,mode=='drive'?(minus?`${n-inside()} von ${need} draußen`:`${inside()} von ${need} drin`):'',12,20,15,'#1c3d14','left')})};
  const drawDog=(g,x,y,t)=>{ell(g,x,y+10,18,4,'#0003');line(g,[[x-9,y],[x-9+Math.sin(t*20)*4,y+10]],'#6b3f2e',4);line(g,[[x+9,y],[x+9-Math.sin(t*20)*4,y+10]],'#6b3f2e',4);ell(g,x,y-2,16,8,'#8d5a3f');circ(g,x+15,y-9,7,'#8d5a3f');circ(g,x+17,y-11,1.6,'#000');line(g,[[x-15,y-4],[x-23,y-14]],'#8d5a3f',4)};
  const root=c;c.scene(tasten)});

// ---------- 6 Toaster-Dating ----------
app('toast','Toastliebe','#d6336c','<path d="M8 23c0-12 32-12 32 0v18H8z" fill="#fff"/><path d="M14 18V9h20v9" fill="#e0a45c"/><path d="M24 38c-14-9-5-16 0-10 5-6 14 1 0 10z" fill="#d6336c"/>',c=>{
  const auge=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff"/><circle cx="${x+1}" cy="${y}" r="2.4"/>`,mund=(x,y)=>`<path d="M${x-7} ${y}q7 7 14 0" fill="none" stroke="#2b1736" stroke-width="2.5"/>`;
  const G=[['Wanda, Waschmaschine, 9','Dreht schnell durch. Sucht jemanden für den Kochwaschgang.','<rect x="18" y="12" width="64" height="76" rx="6" fill="#fff" stroke="#9aa5b5" stroke-width="3"/><circle cx="50" cy="58" r="22" fill="#5bb4e5" stroke="#9aa5b5" stroke-width="5"/>'+auge(42,54)+auge(56,54)+mund(50,64),45,66,'Ich schleudere gerade vor Glück.'],
  ['Frosty, Kühlschrank, 14','Wirkt kalt, hat aber innen Licht. Nur wenn man aufmacht.','<rect x="26" y="4" width="48" height="90" rx="8" fill="#8ed1c8"/><path d="M26 36h48" stroke="#2b1736" stroke-width="2"/><path d="M34 14v14M34 44v20" stroke="#fff" stroke-width="4"/>'+auge(46,52)+auge(60,52)+mund(53,64),28,46,'Bei dir taue ich ab. Das ist ein Garantiefall.'],
  ['Föhnja, Föhn, 4','Redet viel heiße Luft, meint es aber gut.','<path d="M14 24h52q20 0 20 18t-20 18H14z" fill="#ff8fab"/><path d="M52 58l8 36h16l-6-38z" fill="#c9184a"/><rect x="6" y="22" width="12" height="40" rx="3" fill="#2b1736"/>'+auge(44,36)+auge(60,36)+mund(52,47),58,76,'Du machst mir ganz warme Luft.'],
  ['Siggi, Staubsauger, 11','Zieht dich an. Und Socken. Und den Hamster fast.','<path d="M66 40C88 10 40 0 30 20" fill="none" stroke="#2b1736" stroke-width="7"/><ellipse cx="54" cy="62" rx="36" ry="25" fill="#e4432f"/><circle cx="34" cy="86" r="8" fill="#2b1736"/><circle cx="74" cy="86" r="8" fill="#2b1736"/>'+auge(48,56)+auge(64,56)+mund(56,68),40,60,'Zwischen uns ist kein Staubkorn mehr.'],
  ['Mikaela, Mikrowelle, 6','Kommt schnell zur Sache. Macht danach dreimal Pling.','<rect x="6" y="22" width="88" height="56" rx="6" fill="#4a5568"/><rect x="13" y="30" width="54" height="40" rx="4" fill="#ffd97a"/><circle cx="80" cy="40" r="6" fill="#fff"/><circle cx="80" cy="60" r="6" fill="#fff"/>'+auge(32,46)+auge(48,46)+mund(40,56),22,38,'Pling. Pling. Pling.'],
  ['Kalle, Wasserkocher, 3','Kocht über, wenn man ihn ignoriert. Leicht verkalkt.','<path d="M28 26h42l8 62H20z" fill="#1f7ae0"/><path d="M70 34q24 0 16 36" fill="none" stroke="#2b1736" stroke-width="7"/><rect x="38" y="16" width="22" height="10" rx="4" fill="#2b1736"/>'+auge(40,50)+auge(56,50)+mund(48,62),50,68,'Ich blubbere. Das ist ein gutes Zeichen.'],
  ['Birgit, Bügeleisen, 17','Glättet jeden Streit. Nicht zu lange liegen lassen.','<path d="M8 78q4-42 50-42h26l8 42z" fill="#7b2cbf"/><path d="M36 36q0-20 22-20h22v20" fill="none" stroke="#2b1736" stroke-width="8"/><path d="M6 78h88v8H6z" fill="#ced4da"/>'+auge(48,54)+auge(66,54)+mund(57,65),62,80,'Für dich lege ich mich in Falten.']];
  let i=0,l=0,on=false,ma=0,br=0,busy=false;
  const u=c.ui('Du bist ein Toaster. Halte den Hebel, bis das Profil goldbraun ist.','<button id="heb" class="p">Hebel drücken und halten</button>');u.play.style.background='#ffd6e2';
  u.play.innerHTML='<div style="padding-top:14px"><div class="card" id="k"></div></div><div class="toaster"></div><svg viewBox="0 0 100 40" style="position:absolute;left:50%;bottom:26px;width:130px;margin-left:-65px">'+auge(34,14)+auge(66,14)+mund(50,26)+'</svg>';
  const k=u.b('k'),col=v=>{const P=[[255,240,205],[226,160,80],[122,66,30],[30,20,18]],z=clamp(v,0,99.9)/33.4,j=z|0,f=z-j;return`rgb(${P[j].map((q,n)=>q+(P[j+1]?.[n]-q||0)*f|0)})`};
  const show=()=>{const p=G[i%G.length];l=0;busy=false;k.style.transform='none';k.style.background=col(0);k.style.color='#2b1736';k.innerHTML=`<svg viewBox="0 0 100 100">${p[2]}</svg><b>${p[0]}</b><p>${p[1]}</p>`;u.b('heb').disabled=false};show();
  const end=()=>{if(!on)return;on=false;busy=true;const p=G[i%G.length],n=p[0].split(',')[0];u.b('heb').disabled=true;k.style.transform='translateY(-6px) rotate(-3deg)';tone(900,.12,'triangle',.08,1300);
    if(l<p[3])u.say(`Zu hell. ${n} denkt, du hast kein Interesse.`);else if(l<=p[4]){ma++;u.say(`Goldbraun! ${n} schreibt: „${p[5]}“`);tone(700,.4,'sine',.07,1400)}else{br++;k.innerHTML=`<svg viewBox="0 0 100 100"><path d="M10 92q40-54 80 0z" fill="#111"/><path d="M36 50q-12-16 0-28t0-20M62 50q-12-16 0-28t0-20" stroke="#999" stroke-width="5" fill="none"/></svg><b>${n}</b><p>War mal ein Match.</p>`;u.say(`Verbrannt. Der Rauchmelder hat ${n} getröstet.`)}
    c.after(2600,()=>{i++;show();u.say(`Matches: ${ma}, verbrannt: ${br}. Jedes Gerät mag eine andere Bräune.`)})};
  c.hold(u.b('heb'),()=>{if(!busy){on=true;k.style.transform='translateY(46px)'}},end);
  c.loop(dt=>{if(on){l+=dt*30;k.style.background=col(l);k.style.color=l>62?'#fff':'#2b1736';if(l>100)end()}})});

// ---------- 7 Wecker ----------
app('wecker','Flüsterer','#3d3a8c','<circle cx="24" cy="26" r="15" fill="#fff"/><path d="M24 17v9l6 4" stroke="#3d3a8c" stroke-width="3" fill="none"/><path d="M9 14l7-6M39 14l-7-6" stroke="#ffd02e" stroke-width="5"/>',c=>{
  let a=Math.PI*1.5,v=0,drag=false,tage=0;const u=c.ui('Zieh die Sonne um die Erde, bis die Uhrzeit stimmt. Sie ist schwer.','<button id="st" class="p">Wecker stellen</button><button id="pr">Zeit vorspulen</button>'),s=c.stage(u.play);
  const min=()=>Math.round(((a/(2*Math.PI)*1440+720)%1440+1440)%1440)%1440,uhr=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  s.down=()=>drag=true;s.up=()=>drag=false;
  c.click('st',()=>{S.alarm=min();u.say(`Gestellt auf ${uhr(S.alarm)} Uhr, solange die Seite offen bleibt. Er hofft, dass das nicht zu früh ist.`)});c.click('pr',()=>{S.alarm=null;fluester(uhr(min()))});
  c.loop((dt,t)=>{const g=s.g,H=s.H,cx=180,cy=H*.56,R=Math.min(130,H*.32);if(drag&&s.p.x>-99){const w=Math.atan2(s.p.x-cx,cy-s.p.y);let d=w-a%(2*Math.PI);while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;v+=d*9*dt}v*=1-1.6*dt;a+=v*dt;
    const l=(Math.cos(a)+1)/2;s.begin(`rgb(${22+110*l|0},${18+160*l|0},${60+170*l|0})`);for(let i=0;i<40;i++)circ(g,(i*97)%360,(i*61)%H,i%3?1:1.8,`rgba(255,255,255,${1-l})`);
    g.setLineDash([3,9]);g.strokeStyle='#fff8';g.lineWidth=2;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.setLineDash([]);
    circ(g,cx,cy,62,'#2a8fbd');g.save();g.beginPath();g.arc(cx,cy,62,0,7);g.clip();ell(g,cx-24,cy-32,34,22,'#5fa653');ell(g,cx+34,cy+14,24,32,'#5fa653');ell(g,cx-34,cy+36,20,14,'#5fa653');g.translate(cx,cy);g.rotate(a);box(g,-80,0,160,80,0,'#0d0a2a88');g.restore();
    box(g,cx-24,cy-74,48,14,4,'#fff');box(g,cx-18,cy-80,38,12,6,'#e4432f');circ(g,cx-20,cy-80,7,'#f0bd97');if(l<.6)txt(g,'Zzz',cx-34,cy-96,14,'#fff');
    const x=cx+Math.sin(a)*R,y=cy-Math.cos(a)*R;for(let i=0;i<10;i++){const q=i*.628+t*.4;line(g,[[x+Math.cos(q)*30,y+Math.sin(q)*30],[x+Math.cos(q)*38,y+Math.sin(q)*38]],'#ffe066',4)}circ(g,x,y,25,'#ffe066');line(g,[[x-9,y-3],[x-3,y-3]],'#2b1736',3);line(g,[[x+3,y-3],[x+9,y-3]],'#2b1736',3);ell(g,x,y+9,drag?5:3,drag?6:2,'#2b1736');
    txt(g,uhr(min()),180,34,40,l>.5?'#2b1736':'#fff');const n=Math.floor((a-Math.PI)/(2*Math.PI));if(n!=tage){tage=n;if(n>0)u.say(n+' Tag'+(n>1?'e':'')+' weitergedreht. Morgen ist jetzt woanders.');if(n<0)u.say('Du drehst rückwärts. Es ist wieder gestern.')}})});
function fluester(z){const o=$('#over');let n=0;const L=['psst… es ist {z}. Entschuldige die Störung.','Oh je, du schläfst noch. Das tut mir jetzt wirklich leid.','Ich will nicht drängen. Vergiss, dass ich etwas gesagt habe.','Ich fühle mich schrecklich. Soll ich dir Frühstück beschreiben?','Weißt du was, ich sag einfach allen, du seist krank.'];
  const show=()=>{const s=L[Math.min(n,L.length-1)].replace('{z}',z);o.innerHTML='<p style="margin:0;max-width:16em"></p><div class="row"><button id="wach">Ich bin wach</button><button id="snz">Noch 5 Minuten</button></div>';o.firstChild.textContent=s;o.hidden=false;$('#wach').onclick=()=>{o.hidden=true;try{speechSynthesis.cancel()}catch{}notify('Wecker','Danke, dass du nicht böse bist.')};$('#snz').onclick=()=>{n++;show()};
    try{speechSynthesis.cancel();const w=new SpeechSynthesisUtterance(s);w.lang='de-DE';w.volume=.25;w.rate=.8;w.pitch=.6;speechSynthesis.speak(w)}catch{}};show()}
