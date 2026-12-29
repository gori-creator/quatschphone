// Spielregeln ohne Grafik: Daten, Welt, Physik, Kampf, Wirtschaft. Läuft auch in Node (Tests).
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, hyp=Math.hypot;
const wdiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

const KLASSEN=[
 {n:'Schaluppe',preis:0,hp:130,segel:70,tempo:122,wende:1.3,kan:2,crew:14,lade:20,len:46,b:15,m:1,t:'Klein, flink, billig.'},
 {n:'Brigg',preis:900,hp:200,segel:100,tempo:117,wende:1.1,kan:3,crew:26,lade:36,len:60,b:18,m:2,t:'Der Allrounder für junge Kapitäne.'},
 {n:'Fregatte',preis:2600,hp:300,segel:140,tempo:121,wende:.96,kan:5,crew:42,lade:46,len:76,b:21,m:3,t:'Schneller Jäger mit starker Breitseite.'},
 {n:'Galeone',preis:4800,hp:470,segel:170,tempo:98,wende:.74,kan:6,crew:60,lade:120,len:88,b:28,m:3,t:'Schwimmende Schatzkammer.'},
 {n:'Linienschiff',preis:9500,hp:660,segel:210,tempo:103,wende:.68,kan:8,crew:92,lade:80,len:104,b:30,m:3,t:'Die Königin der Meere.'}];
const UPS=[
 ['rumpf','Eichenrumpf','Rumpf',6,110,'+18 % Rumpfpunkte'],['panzer','Eisenplatten','Rumpf',6,140,'−7 % Schaden'],['pumpe','Zimmerleute','Rumpf',5,90,'+35 % Reparatur, Lecks schneller dicht'],['ramme','Rammsporn','Rumpf',5,120,'+45 % Rammschaden, weniger Eigenschaden'],['lade','Laderaum','Rumpf',6,80,'+30 % Fracht'],
 ['segel','Segelfläche','Takelage',6,110,'+6 % Tempo'],['tuch','Festes Tuch','Takelage',5,80,'+25 % Segelpunkte'],['ruder','Ruderanlage','Takelage',5,95,'+10 % Wendigkeit'],['kiel','Kupferkiel','Takelage',5,95,'Weniger Abdrift, besser gegen den Wind'],
 ['kanonen','Geschützpforten','Waffen',4,220,'+1 Kanone pro Seite'],['kaliber','Kaliber','Waffen',6,150,'+13 % Schaden'],['rohr','Lange Rohre','Waffen',5,110,'+10 % Reichweite'],['lader','Ladedrill','Waffen',6,130,'−8 % Ladezeit'],['visier','Zielrichter','Waffen',5,90,'−16 % Streuung'],['bug','Buggeschütz','Waffen',3,200,'+1 Kanone nach vorn'],['moerser','Mörser','Waffen',4,320,'Bombe auf weite Ferne'],['fass','Pulverfässer','Waffen',5,130,'+2 Fässer an Bord, mehr Wumms'],
 ['quartier','Mannschaftsdeck','Mannschaft',6,90,'+20 % Mannschaft'],['enter','Entertrupp','Mannschaft',5,110,'+25 % Stärke beim Entern'],['ausguck','Ausguck','Mannschaft',5,70,'+8 % Sicht, weitere Karte']
].map(([id,n,g,max,preis,t])=>({id,n,g,max,preis,t}));
const UP=Object.fromEntries(UPS.map(u=>[u.id,u]));
const TALENTE=[['scharf','Scharfschütze','Kanonier','+5 % Schaden'],['doppel','Doppelladung','Kanonier','+7 % Chance auf eine zweite Kugel'],['brand','Brandstifter','Kanonier','Brände dauern 25 % länger'],['wind','Windleser','Seefahrer','+5 % Tempo'],['zeug','Vollzeug-Meister','Seefahrer','Vollzeug lädt 15 % schneller'],['sturm','Sturmreiter','Seefahrer','Halb so viel Schaden durch Sturm und Riffe'],['feilsch','Feilscher','Händler','4 % bessere Preise'],['nase','Schatznase','Händler','+15 % Gold aus Kisten'],['raub','Plünderer','Händler','+15 % Beute aus Schiffen']].map(([id,n,g,t])=>({id,n,g,t,max:3}));
const WAREN=[['rum','Rum',22],['zucker','Zucker',34],['gewuerz','Gewürze',58],['seide','Seide',92],['waffen','Waffen',140]].map(([id,n,p])=>({id,n,p}));
const MUNI=[{id:'rund',n:'Rundkugel',t:'Zerschlägt den Rumpf',r:1,s:1,c:.25,reich:1},{id:'kette',n:'Kettenkugel',t:'Zerfetzt Segel',r:.35,s:3,c:.2,reich:.85,preis:6},{id:'kart',n:'Kartätsche',t:'Trifft die Mannschaft',r:.35,s:.4,c:2.4,reich:.6,preis:7},{id:'brand',n:'Brandkugel',t:'Setzt Schiffe in Brand',r:.6,s:1,c:.5,reich:.9,preis:11}];
const FOKUS=['Kampf','Segeln','Reparatur'];
const FARBEN=['#e8483b','#2f8fe0','#f2b632','#3fb27f','#9a62d8','#f07fb0','#f4efe2','#2b2f3a'];
const WAPPEN=['Totenkopf','Säbel','Krake','Anker','Krone'];
const ORTE='Port Rumba,Haifischbucht,Santa Papaya,Krummhafen,Tortilla,Knochenkai,Nebelstein,Goldzahn'.split(',');
const INSELN='Affeninsel,Schädelfels,Kokosnuss,Teufelszahn,Schildkrötensand,Papageienberg,Hakeninsel,Klabauterriff,Muschelbank,Einaugen-Insel,Schiffbruch,Mondsichel,Salzfass,Rostanker,Pulverkammer'.split(',');

// ---------- Welt ----------
function macheWelt(seed,modus){
  const R=zufall(seed),gross=modus=='gefecht'?1500:2900,W={seed,modus,gross,inseln:[]},nh=modus=='gefecht'?3:7,nf=modus=='gefecht'?1:4,ni=modus=='gefecht'?5:13;
  const platz=r=>{for(let i=0;i<900;i++){const a=R()*TAU,d=Math.sqrt(R())*(gross-r-160),x=Math.cos(a)*d,y=Math.sin(a)*d;if(W.inseln.every(q=>hyp(q.x-x,q.y-y)>q.r+r+210))return[x,y]}};
  const neu=(art,r,n)=>{const p=platz(r);if(!p)return;const h=[];const f=[R()*TAU,R()*TAU,R()*TAU];for(let i=0;i<28;i++){const a=i/28*TAU;h.push(r*(.86+.13*Math.sin(a*2+f[0])+.09*Math.sin(a*3+f[1])+.05*Math.sin(a*7+f[2])))}
    const o={id:W.inseln.length,art,x:p[0],y:p[1],r,h,n,s:R()*1e6|0};const a=Math.atan2(-o.y,-o.x)+(R()-.5)*.8;o.ka=a;const q=rand(o,a);o.kx=o.x+Math.cos(a)*(q+34);o.ky=o.y+Math.sin(a)*(q+34);W.inseln.push(o)};
  for(let i=0;i<nh;i++)neu('hafen',150+R()*40,ORTE[i]);for(let i=0;i<nf;i++)neu('fort',105+R()*20,'Fort '+['Eisen','Donner','Krähe','Knall'][i]);for(let i=0;i<ni;i++)neu(R()<.25?'riff':'insel',R()<.3?60+R()*30:90+R()*90,INSELN[i]);
  W.haefen=W.inseln.filter(i=>i.art=='hafen');W.forts=W.inseln.filter(i=>i.art=='fort');return W}
const rand=(o,a)=>{const n=o.h.length,f=((a%TAU+TAU)%TAU)/TAU*n,i=f|0;return mix(o.h[i%n],o.h[(i+1)%n],f-i)};
const preis=(W,h,w,t)=>{const g=WAREN[w],s=h.s*(w+3);return Math.max(4,Math.round(g.p*(1+.42*Math.sin(s*.013)+.16*Math.sin(t/47+s))))};
const wetter=(W,t)=>{const a=W.seed%7+t*.0065+Math.sin(t*.021+W.seed)*.6;const st=[0,1].map(i=>({x:Math.sin(t*.009+i*2.6+W.seed)*W.gross*.75,y:Math.cos(t*.0071+i*3.9+W.seed*2)*W.gross*.75,r:W.modus=='gefecht'?300:480}));return{a,s:.85+.15*Math.sin(t*.05),st,tag:(Math.sin(t/75-.9+Math.PI/2)+1)/2}};

// ---------- Schiff ----------
function neuesSchiff(id,name,farbe,gold=300){return{id,name,x:0,y:0,a:0,vx:0,vy:0,ruder:0,seg:1,k:0,up:{},tal:{},hp:130,sp:70,crew:14,gold,fracht:{},ammo:{kette:10,kart:6,brand:0},muni:0,holz:12,fokus:0,lad:[0,0,0,0],feuer:0,leck:0,fass:0,xp:0,lv:1,tp:0,ruhm:0,kills:0,tode:0,tot:0,schutz:4,zeug:0,zeugcd:0,entercd:0,hafen:-1,auftrag:[],erledigt:0,letzter:null,farbe,segelf:farbe,wappen:0,rumpff:0,schaden:0,graben:0,mark:0}}
const st=(s,k)=>s.up[k]||0, ta=(s,k)=>s.tal[k]||0;
function werte(s){const k=KLASSEN[s.k];return{hp:Math.round(k.hp*(1+.18*st(s,'rumpf'))),sp:Math.round(k.segel*(1+.25*st(s,'tuch'))),crew:Math.round(k.crew*(1+.2*st(s,'quartier'))),lade:Math.round(k.lade*(1+.3*st(s,'lade'))),tempo:k.tempo*(1+.06*st(s,'segel')+.05*ta(s,'wind')),wende:k.wende*(1+.1*st(s,'ruder')),kan:k.kan+st(s,'kanonen'),dmg:11*(1+.13*st(s,'kaliber'))*(1+.05*ta(s,'scharf')),reich:330*(1+.1*st(s,'rohr')),laden:4.2*(1-.08*st(s,'lader')),streu:.15*(1-.16*st(s,'visier')),bug:st(s,'bug'),moerser:st(s,'moerser'),fass:st(s,'fass')*2,ruest:1-.07*st(s,'panzer'),sicht:1+.08*st(s,'ausguck'),len:k.len,b:k.b,masse:k.hp/130}}
const ladung=s=>Object.values(s.fracht).reduce((a,b)=>a+b,0);
const upPreis=(s,id)=>Math.round(UP[id].preis*Math.pow(st(s,id)+1,1.55)*(1+s.k*.18)*(1-.04*ta(s,'feilsch'))/5)*5;
const schiffPreis=(s,k)=>Math.max(0,Math.round((KLASSEN[k].preis-KLASSEN[s.k].preis*.5)*(1-.04*ta(s,'feilsch'))));
const xpZiel=l=>60+l*55;
const windKraft=(d,k)=>{const c=Math.cos(d);return clamp(.62+.38*c+.16*(1-c*c),.24,1)*(1-0)+(c<-.2?k*.05:0)};

class Spiel{
  constructor(seed,modus='frei',host=true){this.W=macheWelt(seed,modus);this.modus=modus;this.host=host;this.t=0;this.s=new Map;this.eigen=new Set;this.kugeln=[];this.faesser=[];this.kisten=new Map;this.nr=1;this.ev=[];this.raus=[];this.kistT=0;this.sieger=null;this.wet=wetter(this.W,0);
    this.forts=this.W.forts.map((f,i)=>({i,x:f.x,y:f.y,r:46,hp:420,max:420,bes:null,cd:[0,0,0],tot:0,letzter:null}));this.krake=modus=='frei'?{x:0,y:0,hp:900,max:900,da:0,ruhe:60,ziel:null,cd:0,letzter:null}:null;this.zinsT=0;if(host)for(let i=0;i<(modus=='gefecht'?10:26);i++)this.streu()}
  neuId(){return(this.host?'h':'c')+(this.pre||'')+this.nr++}
  sende(m){this.raus.push(m)}
  frei(x,y,r){return this.W.inseln.every(i=>hyp(i.x-x,i.y-y)>i.r*1.15+r)}
  streu(){for(let i=0;i<40;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*this.W.gross*.95,x=Math.cos(a)*d,y=Math.sin(a)*d;if(this.frei(x,y,40)){this.kiste(x,y,{gold:Math.round(35+Math.random()*75),art:Math.random()<.2?1:0});return}}}
  kiste(x,y,b){const id=this.neuId();this.kisten.set(id,{id,x,y,...b,t:this.t});return id}
  dazu(s,eigen=true){this.s.set(s.id,s);if(eigen)this.eigen.add(s.id);return s}
  start(s,nr=-1){const n=this.W.haefen,frei=n.map(h=>({h,d:Math.min(9999,...[...this.s.values()].filter(o=>o!=s&&!o.tot).map(o=>hyp(o.x-h.kx,o.y-h.ky)))})).sort((a,b)=>b.d-a.d),h=nr>=0?n[nr%n.length]:s.tode?frei[Math.random()*Math.min(3,n.length)|0].h:frei[0].h;s.x=h.kx+Math.cos(h.ka)*50;s.y=h.ky+Math.sin(h.ka)*50;s.a=h.ka;s.vx=s.vy=0;s.seg=1;s.schutz=6;const w=werte(s);s.hp=w.hp;s.sp=w.sp;s.crew=w.crew;s.feuer=s.leck=0;s.tot=0;s.fass=w.fass;s.letzter=null;s.hafen=-1}
  gegner(s,max){let b=null,bd=max;for(const o of this.s.values())if(o!=s&&!o.tot&&o.hafen<0){const d=hyp(o.x-s.x,o.y-s.y);if(d<bd){bd=d;b=o}}for(const f of this.forts)if(f.bes!=s.id&&!f.tot){const d=hyp(f.x-s.x,f.y-s.y);if(d<bd){bd=d;b=f}}const k=this.krake;if(k?.da){const d=hyp(k.x-s.x,k.y-s.y);if(d<bd){bd=d;b=k}}return b}
  // ----- Schießen -----
  schuss(s,seite,ziel){ // 0 links, 1 rechts, 2 Bug, 3 Mörser
    const w=werte(s);if(s.tot||s.hafen>=0||s.lad[seite]>0)return false;let n=seite<2?w.kan:seite==2?w.bug:w.moerser?1:0;if(!n)return false;
    const M=MUNI[s.muni];if(seite<3&&s.muni){if((s.ammo[M.id]||0)<=0){s.muni=0;return this.schuss(s,seite,ziel)}s.ammo[M.id]--}
    s.schutz=0;const reich=w.reich*(seite<3?M.reich:1),nor=seite==2?s.a:s.a+(seite?1:-1)*Math.PI/2,L=[];let wi=nor;
    const v=460;if(!ziel){const o=this.gegner(s,reich*1.25+60);if(o){const tt=hyp(o.x-s.x,o.y-s.y)/v;ziel={x:o.x+((o.vx||0)-s.vx*.35)*tt,y:o.y+((o.vy||0)-s.vy*.35)*tt}}}
    if(seite==3){const d0=ziel?hyp(ziel.x-s.x,ziel.y-s.y):300,wm=ziel?Math.atan2(ziel.y-s.y,ziel.x-s.x):s.a,d=clamp(d0,90,430+90*w.moerser),tt=.9+d/420;L.push({x:s.x,y:s.y,vx:Math.cos(wm)*d/tt,vy:Math.sin(wm)*d/tt,l:tt,d:30+16*w.moerser,m:4});s.lad[3]=9-w.moerser}
    else{if(ziel)wi=nor+clamp(wdiff(nor,Math.atan2(ziel.y-s.y,ziel.x-s.x)),-.42,.42);const dop=Math.random()<.07*ta(s,'doppel')?2:1;for(let q=0;q<dop;q++)for(let i=0;i<n;i++){const u=seite==2?0:(i-(n-1)/2)/Math.max(1,n)*w.len*.78,a=wi+(Math.random()-.5)*2*w.streu,r=reich*(.93+Math.random()*.12),e=seite==2?w.len*.5:w.b*.5,vv=v*(.95+Math.random()*.1);
        L.push({x:s.x+Math.cos(s.a)*u+Math.cos(nor)*e,y:s.y+Math.sin(s.a)*u+Math.sin(nor)*e,vx:Math.cos(a)*vv+s.vx*.35,vy:Math.sin(a)*vv+s.vy*.35,l:r/vv,d:w.dmg*(seite==2?.8:1),m:s.muni,w:i*.05+q*.18})}s.lad[seite]=this.ladezeit(s,w)*(seite==2?.75:1)}
    const m={t:'schuss',o:s.id,L:L.map(k=>({...k,x:+k.x.toFixed(1),y:+k.y.toFixed(1),vx:+k.vx.toFixed(1),vy:+k.vy.toFixed(1)}))};this.kugelnDazu(m);this.sende(m);return true}
  ladezeit(s,w=werte(s)){return w.laden*(s.fokus==0?.8:1.08)/(.45+.55*clamp(s.crew/w.crew,0,1))}
  kugelnDazu(m){for(const k of m.L)this.kugeln.push({...k,w:k.w||0,o:m.o,t:0});this.ev.push({t:'schuss',L:m.L,o:m.o})}
  fassWerfen(s){if(s.fass<=0||s.tot||s.hafen>=0)return;s.fass--;const m={t:'fass',id:this.neuId(),o:s.id,x:s.x-Math.cos(s.a)*werte(s).len*.65,y:s.y-Math.sin(s.a)*werte(s).len*.65,d:45+14*st(s,'fass')};this.faesser.push({...m,z:0});this.sende(m)}
  vollzeug(s){if(s.zeugcd>0||s.tot||s.hafen>=0)return;s.zeug=4;s.zeugcd=20*(1-.15*ta(s,'zeug'));this.ev.push({t:'zeug',x:s.x,y:s.y,id:s.id})}
  // Schaden bekommt nur, wer hier zu Hause ist. Alle anderen erfahren es über den Zustand.
  treffer(s,d,M,von,x,y){if(s.schutz>0||s.hafen>=0||s.tot)return;const w=werte(s);d*=w.ruest;s.hp-=d*M.r;s.sp=Math.max(0,s.sp-d*M.s*.55);s.crew=Math.max(1,s.crew-d*M.c*.09);if(M.id=='brand'&&Math.random()<.45){const v=this.s.get(von);s.feuer=Math.max(s.feuer,6*(1+.25*(v?ta(v,'brand'):0)))}if(M.r>=1&&Math.random()<.16)s.leck=Math.min(3,s.leck+1);if(von&&von!=s.id)s.letzter=von;s.schaden=this.t;this.ev.push({t:'zahl',x,y,n:Math.round(d*Math.max(M.r,M.s*.4)),id:s.id});if(s.hp<=0)this.sinken(s)}
  sinken(s){if(s.tot)return;s.hp=0;s.tot=5;s.tode++;s.hafen=-1;const g=Math.round(s.gold*.22);s.gold-=g;const beute={gold:g,fr:{}};for(const k in s.fracht){const n=Math.ceil(s.fracht[k]*.6);beute.fr[k]=n;s.fracht[k]-=n}const m={t:'versenkt',id:s.id,von:s.letzter,x:s.x,y:s.y,beute,wert:80+KLASSEN[s.k].preis*.07+Object.values(s.up).reduce((a,b)=>a+b,0)*14};this.versenkt(m);this.sende(m)}
  versenkt(m){this.ev.push(m);if(this.host){const n=3+(m.beute.gold>200?2:0);for(let i=0;i<n;i++)this.kiste(m.x+(Math.random()-.5)*90,m.y+(Math.random()-.5)*90,{gold:Math.ceil(m.beute.gold/n)+12,art:0,fr:i==0?m.beute.fr:null})}
    const v=this.s.get(m.von);if(v&&this.eigen.has(v.id)){const g=Math.round(m.wert*(1+.15*ta(v,'raub')));v.gold+=g;v.kills++;v.ruhm+=50;this.erf(v,55);this.melde(v,`Versenkt! +${g} Gold`,'gut');this.quest(v,'jagd',1);if(this.modus=='gefecht'&&v.kills>=5)this.ende(v.id)}}
  ende(id){if(this.sieger)return;this.sieger=id;this.sende({t:'sieg',id});this.ev.push({t:'sieg',id})}
  melde(s,text,art=''){this.ev.push({t:'text',id:s.id,text,art})}
  erf(s,n){s.xp+=n;while(s.xp>=xpZiel(s.lv)){s.xp-=xpZiel(s.lv);s.lv++;s.tp++;this.melde(s,`Rang ${s.lv}! Ein Talentpunkt frei.`,'gut');this.ev.push({t:'rang',id:s.id})}}
  quest(s,art,n,wo){for(const q of[...s.auftrag])if(q.art==art&&(q.wo==null||q.wo==wo)){q.ist+=n;if(q.ist>=q.soll){s.auftrag.splice(s.auftrag.indexOf(q),1);s.gold+=q.lohn;s.ruhm+=20;s.erledigt++;this.erf(s,45);this.melde(s,`Auftrag erfüllt: +${q.lohn} Gold`,'gut');this.ev.push({t:'geld',id:s.id})}}}
  // ----- Hafen -----
  hafenNah(s){return this.W.haefen.find(h=>hyp(h.kx-s.x,h.ky-s.y)<120)}
  tu(s){ // Interagieren: anlegen, graben, entern
    if(s.tot)return;if(s.hafen>=0){s.hafen=-1;s.schutz=3;s.seg=1;return}const h=this.hafenNah(s),v=hyp(s.vx,s.vy);if(h){if(v>75)return this.melde(s,'Zu schnell zum Anlegen. Segel einholen!');s.hafen=h.id;s.vx=s.vy=0;s.seg=0;s.x=h.kx;s.y=h.ky;s.a=h.ka+Math.PI/2;for(const q of[...s.auftrag])if(q.art=='liefer'&&q.wo==h.id)this.quest(s,'liefer',1,h.id);s.hp=Math.max(s.hp,1);this.ev.push({t:'anlegen',id:s.id});return}
    const q=s.auftrag.find(q=>q.art=='schatz'&&hyp(q.x-s.x,q.y-s.y)<75);if(q){if(v>45)return this.melde(s,'Halte an, um zu graben.');s.graben=.01;return}
    const o=[...this.s.values()].find(o=>o!=s&&!o.tot&&o.hafen<0&&hyp(o.x-s.x,o.y-s.y)<(werte(s).len+werte(o).len)*.62+14);if(o){if(s.entercd>0)return this.melde(s,'Der Entertrupp sammelt sich noch.');if(o.hp>werte(o).hp*.5&&o.crew>s.crew*.6)return this.melde(s,'Noch zu stark. Schwäche Rumpf oder Mannschaft!');s.entercd=14;const m={t:'enter',von:s.id,an:o.id,kraft:s.crew*(1+.25*st(s,'enter'))*(.75+Math.random()*.5)};this.enter(m);this.sende(m)}}
  enter(m){const o=this.s.get(m.an);this.ev.push(m);if(!o||!this.eigen.has(o.id)||o.tot||o.schutz>0)return;const ab=o.crew*(1+.25*st(o,'enter'))*(.75+Math.random()*.5),sieg=m.kraft>ab,r={t:'enterd',von:m.von,an:m.an,sieg,gold:0,fr:{}};if(sieg){r.gold=Math.round(o.gold*.35)+60;o.gold=Math.max(0,o.gold-r.gold);for(const k in o.fracht){const n=Math.ceil(o.fracht[k]*.6);r.fr[k]=n;o.fracht[k]-=n}o.crew=Math.max(2,o.crew*.45);o.schutz=2.5;this.melde(o,`Geentert! ${r.gold} Gold geraubt.`,'schlecht')}else{o.crew=Math.max(2,o.crew*.85);this.melde(o,'Enterangriff abgewehrt!','gut')}this.enterd(r);this.sende(r)}
  enterd(r){const s=this.s.get(r.von);if(!s||!this.eigen.has(s.id))return;if(r.sieg){const g=Math.round(r.gold*(1+.15*ta(s,'raub')));s.gold+=g;s.crew=Math.max(2,s.crew*.9);s.ruhm+=35;this.erf(s,40);this.laden(s,r.fr);this.melde(s,`Geentert! +${g} Gold`,'gut')}else{s.crew=Math.max(2,s.crew*.6);this.melde(s,'Der Entertrupp wurde zurückgeschlagen.','schlecht')}}
  laden(s,fr){if(!fr)return;for(const k in fr){const n=Math.min(fr[k],werte(s).lade-ladung(s));if(n>0)s.fracht[k]=(s.fracht[k]||0)+n}}
  angebote(s){const h=this.W.inseln[s.hafen];if(!h)return[];const R=zufall(h.s+s.erledigt*77+(this.t/240|0)),L=[],hs=this.W.haefen.filter(q=>q!=h),z=hs[R()*hs.length|0],d=hyp(z.x-h.x,z.y-h.y);L.push({k:'l'+h.id+z.id,art:'liefer',wo:z.id,soll:1,ist:0,lohn:Math.round((90+d*.09)/5)*5,n:`Brief nach ${z.n} bringen`,x:z.kx,y:z.ky});
    const ins=this.W.inseln.filter(i=>i.art=='insel');if(ins.length){const i=ins[R()*ins.length|0],a=R()*TAU,q=rand(i,a)+30;L.push({k:'s'+i.id,art:'schatz',soll:1,ist:0,lohn:Math.round((170+R()*160)/5)*5,n:`Schatz bei „${i.n}“ ausgraben`,x:i.x+Math.cos(a)*q,y:i.y+Math.sin(a)*q})}
    L.push({k:'k',art:'kiste',soll:4,ist:0,lohn:130,n:'4 Kisten aus dem Meer fischen'},{k:'j',art:'jagd',soll:2,ist:0,lohn:320,n:'2 Schiffe versenken'});const f=this.forts.find(f=>f.bes!=s.id);if(f)L.push({k:'f',art:'fort',soll:1,ist:0,lohn:380,n:'Ein Fort erobern',x:f.x,y:f.y});return L.filter(q=>!s.auftrag.some(a=>a.k==q.k))}
  aktion(s,was,arg){const w=werte(s),h=this.W.inseln[s.hafen],zahl=n=>{if(s.gold<n)return false;s.gold-=n;return true},ok=e=>{if(e)this.ev.push({t:'kauf',id:s.id});return!!e};
    if(was=='talent'){const T=TALENTE.find(t=>t.id==arg);if(!T||s.tp<1||ta(s,arg)>=T.max)return ok(0);s.tp--;s.tal[arg]=ta(s,arg)+1;return ok(1)}
    if(!h)return false;
    switch(was){
      case'up':{const u=UP[arg];if(!u||st(s,arg)>=u.max||!zahl(upPreis(s,arg)))return false;const a=werte(s);s.up[arg]=st(s,arg)+1;const b=werte(s);s.hp+=b.hp-a.hp;s.sp+=b.sp-a.sp;s.crew+=b.crew-a.crew;s.fass+=b.fass-a.fass;return ok(1)}
      case'schiff':{const k=+arg;if(k<=s.k||!KLASSEN[k]||!zahl(schiffPreis(s,k)))return false;s.k=k;const b=werte(s);s.hp=b.hp;s.sp=b.sp;s.crew=b.crew;return ok(1)}
      case'kauf':{const[i,n]=arg.split(':'),W=WAREN[i],p=Math.round(preis(this.W,h,+i,this.t)*(1-.04*ta(s,'feilsch')));let c=Math.min(+n,w.lade-ladung(s),Math.floor(s.gold/p));if(c<=0)return false;s.gold-=c*p;s.fracht[W.id]=(s.fracht[W.id]||0)+c;s.ek=s.ek||{};s.ek[W.id]=p;return ok(1)}
      case'verkauf':{const[i,n]=arg.split(':'),W=WAREN[i],p=Math.round(preis(this.W,h,+i,this.t)*.94*(1+.04*ta(s,'feilsch'))),c=Math.min(+n,s.fracht[W.id]||0);if(c<=0)return false;s.fracht[W.id]-=c;s.gold+=c*p;const g=c*(p-(s.ek?.[W.id]||p));if(g>0){s.ruhm+=Math.round(g/18);this.erf(s,g/9)}return ok(1)}
      case'rep':{const f=w.hp-s.hp+(w.sp-s.sp)*.6,p=Math.ceil(f*.42);if(f<1)return false;if(s.gold>=p){s.gold-=p;s.hp=w.hp;s.sp=w.sp}else{const q=s.gold/p;s.hp+=(w.hp-s.hp)*q;s.sp+=(w.sp-s.sp)*q;s.gold=0}s.feuer=s.leck=0;return ok(1)}
      case'crew':{const n=Math.min(Math.ceil(w.crew-s.crew),Math.floor(s.gold/5));if(n<=0)return false;s.gold-=n*5;s.crew=Math.min(w.crew,s.crew+n);return ok(1)}
      case'muni':{const M=MUNI.find(m=>m.id==arg);if((s.ammo[arg]||0)>=60||!zahl(M.preis*5))return false;s.ammo[arg]=(s.ammo[arg]||0)+5;return ok(1)}
      case'holz':if(s.holz>=40||!zahl(25))return false;s.holz+=5;return ok(1);
      case'fass':if(s.fass>=w.fass||!zahl(20))return false;s.fass++;return ok(1);
      case'auftrag':{const q=this.angebote(s).find(q=>q.k==arg);if(!q||s.auftrag.length>=3)return false;s.auftrag.push(q);return ok(1)}
      case'farbe':s.segelf=arg;return ok(1);case'wappen':s.wappen=+arg;return ok(1);case'rumpff':s.rumpff=+arg;return ok(1)}
    return false}
  // ----- Takt -----
  schritt(dt,ein={}){this.t+=dt;this.wet=wetter(this.W,this.t);
    for(const s of this.s.values()){if(this.eigen.has(s.id))this.fahren(s,dt,ein[s.id]||{});else this.folgen(s,dt)}
    this.kugelnFlug(dt);this.fassTakt(dt);if(this.host)this.hostTakt(dt);this.sammeln()}
  folgen(s,dt){s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=(s.va||0)*dt;if(s.nx!=null){s.nx+=s.vx*dt;s.ny+=s.vy*dt;const f=1-Math.exp(-dt*9),d=hyp(s.nx-s.x,s.ny-s.y);if(d>180){s.x=s.nx;s.y=s.ny}else{s.x+=(s.nx-s.x)*f;s.y+=(s.ny-s.y)*f}s.a+=wdiff(s.a,s.na)*f}if(s.tot>0)s.tot=Math.max(.01,s.tot-dt)}
  fahren(s,dt,e){const w=werte(s);for(let i=0;i<4;i++)s.lad[i]=Math.max(0,s.lad[i]-dt);for(const k of['schutz','zeug','zeugcd','entercd'])s[k]=Math.max(0,s[k]-dt);
    if(s.tot>0){s.tot-=dt;s.vx*=1-dt;s.vy*=1-dt;if(s.tot<=0)this.start(s);return}if(s.hafen>=0){if(e.tu)return this.tu(s);s.vx=s.vy=0;s.crew=Math.min(w.crew,s.crew+dt*.4);return}
    if(e.segel){s.seg=clamp(s.seg+e.segel,0,3)}s.ruder=mix(s.ruder,clamp(e.ruder||0,-1,1),1-Math.exp(-dt*6));
    const W=this.wet,sturm=W.st.some(q=>hyp(q.x-s.x,q.y-s.y)<q.r),c=Math.cos(s.a),n=Math.sin(s.a);let vor=s.vx*c+s.vy*n,sei=-s.vx*n+s.vy*c;
    let ziel=w.tempo*s.seg/3*windKraft(wdiff(s.a,W.a),st(s,'kiel'))*W.s*(sturm?1.18:1)*(.35+.65*s.sp/w.sp)*(.55+.45*clamp(s.crew/w.crew,0,1))*(s.fokus==1?1.12:1)*(1-.12*ladung(s)/w.lade);if(s.zeug>0)ziel=Math.max(ziel,w.tempo*.8)*1.45;
    let flach=false;for(const i of this.W.inseln){const d=hyp(s.x-i.x,s.y-i.y);if(d>i.r*1.3+w.len)continue;const a=Math.atan2(s.y-i.y,s.x-i.x),r=rand(i,a),k=w.b*.7+4;if(i.art=='riff'){if(d<r){flach=true;if(vor>25){s.hp-=dt*vor*.16*(ta(s,'sturm')?.5:1);if(Math.random()<dt*3)this.ev.push({t:'splitter',x:s.x,y:s.y});if(s.hp<=0)this.sinken(s)}}continue}
      for(const u of[-.42,0,.42]){const px=s.x+c*w.len*u,py=s.y+n*w.len*u,pa=Math.atan2(py-i.y,px-i.x),pd=hyp(px-i.x,py-i.y),pr=rand(i,pa)+k;if(pd<pr){const nx=Math.cos(pa),ny=Math.sin(pa),q=pr-pd;s.x+=nx*q;s.y+=ny*q;const vn=s.vx*nx+s.vy*ny;if(vn<0){s.vx-=vn*nx*1.3;s.vy-=vn*ny*1.3;if(vn<-35){const D=-vn*.12;s.hp-=D;s.schaden=this.t;this.ev.push({t:'rumms',x:px,y:py,k:D});if(s.hp<=0)this.sinken(s)}s.a+=wdiff(s.a,Math.atan2(c*ny*0+Math.sin(pa+Math.PI/2)*Math.sign(-ny*c+nx*n||1),Math.cos(pa+Math.PI/2)*Math.sign(-ny*c+nx*n||1)))*dt*1.6*(u>0?1:0)}}}if(d<r+46)flach=true}
    vor=s.vx*c+s.vy*n;sei=-s.vx*n+s.vy*c;if(flach)ziel*=.72;vor+=(ziel-vor)*(1-Math.exp(-dt*(ziel>vor?.55:.38+(s.seg==0?.35:0))));sei*=Math.exp(-dt*(1.1+.35*st(s,'kiel')));sei+=Math.sin(wdiff(s.a,W.a))*W.s*(sturm?16:5)*dt*(1-.15*st(s,'kiel'));
    const va=w.wende*s.ruder*(.22+.78*clamp(vor/(w.tempo*.55),0,1))*(s.fokus==1?1.06:1);s.va=va;s.a+=va*dt;const c2=Math.cos(s.a),n2=Math.sin(s.a);s.vx=c2*vor-n2*sei;s.vy=n2*vor+c2*sei;s.x+=s.vx*dt;s.y+=s.vy*dt;
    const d=hyp(s.x,s.y);if(d>this.W.gross){const q=(d-this.W.gross)*1.5;s.vx-=s.x/d*q*dt;s.vy-=s.y/d*q*dt;if(!s.randt||this.t-s.randt>9){s.randt=this.t;this.melde(s,'Hier endet die Karte. Eine Strömung zieht dich zurück.')}}
    for(const o of this.s.values())if(o!=s&&!o.tot&&o.hafen<0){const D=hyp(o.x-s.x,o.y-s.y),wo=werte(o);if(D>(w.len+wo.len)*.55)continue;for(const u of[-.36,0,.36])for(const q of[-.36,0,.36]){const ax=s.x+Math.cos(s.a)*w.len*u,ay=s.y+Math.sin(s.a)*w.len*u,bx=o.x+Math.cos(o.a)*wo.len*q,by=o.y+Math.sin(o.a)*wo.len*q,dx=ax-bx,dy=ay-by,l=hyp(dx,dy)||1,m=(w.b+wo.b)*.52;if(l<m){const nx=dx/l,ny=dy/l,an=wo.masse/(w.masse+wo.masse);s.x+=nx*(m-l)*an;s.y+=ny*(m-l)*an;const rv=(s.vx-o.vx)*nx+(s.vy-o.vy)*ny;if(rv<0){s.vx-=rv*nx*an*1.2;s.vy-=rv*ny*an*1.2;if(rv<-30&&!(this.t-(s.ramt||-9)<1)){s.ramt=this.t;const sein=Math.max(0,o.vx*nx+o.vy*ny)*(q>0?1:.3),D=-rv*.12*wo.masse/(w.masse+.6)*(1-.12*st(s,'ramme'))+sein*.12*(1+.45*st(o,'ramme'))*(q>0?1:.4);this.treffer(s,D,{r:1,s:.1,c:.4},o.id,ax,ay);this.ev.push({t:'rumms',x:ax,y:ay,k:D})}}}}}
    // Feuer, Lecks, Flicken
    if(s.feuer>0){s.feuer-=dt*(s.fokus==2?2:1);s.hp-=dt*(2.2+w.hp*.007);s.sp=Math.max(0,s.sp-dt*3);if(s.hp<=0)this.sinken(s)}if(s.leck>0){s.hp-=dt*s.leck*.9;s.leck=Math.max(0,s.leck-dt*(.06+.05*st(s,'pumpe'))*(s.fokus==2?2.4:1));if(s.hp<=0)this.sinken(s)}
    if(sturm&&Math.random()<dt*.05){this.ev.push({t:'blitz',x:s.x+(Math.random()-.5)*160,y:s.y+(Math.random()-.5)*160});if(Math.random()<.3)this.treffer(s,14*(ta(s,'sturm')?.5:1),{r:1,s:1,c:.2},null,s.x,s.y)}
    if(s.fokus==2&&s.holz>0&&this.t-s.schaden>2.5&&(s.hp<w.hp||s.sp<w.sp)){const r=dt*(2.2+w.hp*.007)*(1+.35*st(s,'pumpe'));s.hp=Math.min(w.hp,s.hp+r);s.sp=Math.min(w.sp,s.sp+r*.8);s.holz=Math.max(0,s.holz-r*.05)}
    if(s.graben>0){const q=s.auftrag.find(q=>q.art=='schatz'&&hyp(q.x-s.x,q.y-s.y)<80);if(!q||hyp(s.vx,s.vy)>60)s.graben=0;else if((s.graben+=dt)>3.2){s.graben=0;this.ev.push({t:'schatz',x:q.x,y:q.y});this.quest(s,'schatz',1);}}
    if(e.links)this.schuss(s,0,e.ziel);if(e.rechts)this.schuss(s,1,e.ziel);if(e.bug){this.schuss(s,2,e.ziel);this.schuss(s,3,e.ziel)}if(e.fass)this.fassWerfen(s);if(e.zeug)this.vollzeug(s);if(e.tu)this.tu(s);if(e.muni){for(let i=1;i<5;i++){const m=(s.muni+i)%4;if(!m||s.ammo[MUNI[m].id]>0){s.muni=m;break}}}if(e.fokus)s.fokus=(s.fokus+1)%3}
  imSchiff(s,x,y,plus=4){const w=werte(s),dx=x-s.x,dy=y-s.y,c=Math.cos(s.a),n=Math.sin(s.a),u=(dx*c+dy*n)/(w.len*.52+plus),v=(-dx*n+dy*c)/(w.b*.55+plus);return u*u+v*v<1}
  kugelnFlug(dt){this.kugeln=this.kugeln.filter(k=>{if(k.w>0){k.w-=dt;return true}k.t+=dt;k.x+=k.vx*dt;k.y+=k.vy*dt;const mo=k.m==4;
      if(!mo){for(const s of this.s.values())if(s.id!=k.o&&!s.tot&&this.imSchiff(s,k.x,k.y)){if(this.eigen.has(s.id))this.treffer(s,k.d,MUNI[k.m],k.o,k.x,k.y);this.ev.push({t:'treffer',x:k.x,y:k.y,m:k.m});return false}
        for(const f of this.forts)if(!f.tot&&k.o!='f'+f.i&&f.bes!=k.o&&hyp(f.x-k.x,f.y-k.y)<f.r){if(this.host)this.fortTreffer(f,k.d*MUNI[k.m].r,k.o);this.ev.push({t:'treffer',x:k.x,y:k.y,m:k.m,stein:1});return false}
        const kr=this.krake;if(kr?.da&&k.o!='k'&&hyp(kr.x-k.x,kr.y-k.y)<48){if(this.host)this.krakeTreffer(k.d*MUNI[k.m].r,k.o);this.ev.push({t:'treffer',x:k.x,y:k.y,m:k.m,fleisch:1});return false}
        for(const i of this.W.inseln)if(i.art!='riff'&&i.art!='fort'&&k.t>.12){const d=hyp(k.x-i.x,k.y-i.y);if(d<i.r&&d<rand(i,Math.atan2(k.y-i.y,k.x-i.x))*.72){this.ev.push({t:'sand',x:k.x,y:k.y});return false}}}
      if(k.t>=k.l){if(mo)this.explosion(k.x,k.y,85,k.d,k.o);else this.ev.push({t:'platsch',x:k.x,y:k.y});return false}return true})}
  explosion(x,y,r,d,o){this.ev.push({t:'explosion',x,y,r});for(const s of this.s.values()){const q=hyp(s.x-x,s.y-y);if(!s.tot&&this.eigen.has(s.id)&&q<r+20)this.treffer(s,d*clamp(1.25-q/(r+20),.25,1),{r:1,s:.6,c:.4},o,s.x,s.y)}if(this.host){for(const f of this.forts)if(!f.tot&&f.bes!=o&&hyp(f.x-x,f.y-y)<r+f.r)this.fortTreffer(f,d*1.3,o);if(this.krake?.da&&hyp(this.krake.x-x,this.krake.y-y)<r+40)this.krakeTreffer(d,o)}}
  fassTakt(dt){this.faesser=this.faesser.filter(f=>{f.z+=dt;let hit=f.z>70;for(const s of this.s.values())if(!s.tot&&s.hafen<0&&(s.id!=f.o||f.z>4)&&hyp(s.x-f.x,s.y-f.y)<werte(s).len*.5+10)hit=true;for(const k of this.kugeln)if(k.w<=0&&k.m!=4&&hyp(k.x-f.x,k.y-f.y)<13&&f.z>.4)hit=true;if(hit&&f.z>1.1){this.explosion(f.x,f.y,72,f.d,f.o);return false}return true})}
  fortTreffer(f,d,o){f.hp-=d;f.letzter=o;if(f.hp<=0&&!f.tot){f.tot=8;f.bes=o;this.fortFiel({t:'fort',i:f.i,von:o});this.sende({t:'fort',i:f.i,von:o})}}
  fortFiel(m){const f=this.forts[m.i];f.bes=m.von;f.tot=f.tot||8;this.ev.push(m);const s=this.s.get(m.von);if(s&&this.eigen.has(s.id)){s.gold+=250;s.ruhm+=40;this.erf(s,70);this.melde(s,'Fort erobert! +250 Gold und laufender Tribut.','gut');this.quest(s,'fort',1)}}
  krakeTreffer(d,o){const k=this.krake;k.hp-=d;k.letzter=o;if(k.hp<=0&&k.da){k.da=0;k.ruhe=110;for(let i=0;i<7;i++)this.kiste(k.x+(Math.random()-.5)*150,k.y+(Math.random()-.5)*150,{gold:90,art:1});const m={t:'krake',von:o,x:k.x,y:k.y};this.krakeTot(m);this.sende(m)}}
  krakeTot(m){if(this.krake)this.krake.da=0;this.ev.push(m);const s=this.s.get(m.von);if(s&&this.eigen.has(s.id)){s.ruhm+=80;this.erf(s,120);this.melde(s,'Der Krake ist besiegt! Sammle die Schätze ein.','gut')}}
  hostTakt(dt){if((this.kistT+=dt)>3.5){this.kistT=0;if(this.kisten.size<(this.modus=='gefecht'?12:30))this.streu()}
    for(const f of this.forts){if(f.tot>0){f.tot-=dt;if(f.tot<=0){f.tot=0;f.hp=f.max}continue}f.hp=Math.min(f.max,f.hp+dt*3);for(let i=0;i<3;i++)f.cd[i]-=dt;let b=null,bd=430;for(const s of this.s.values())if(!s.tot&&s.id!=f.bes&&s.hafen<0&&s.schutz<=0){const d=hyp(s.x-f.x,s.y-f.y);if(d<bd){bd=d;b=s}}if(b){const i=f.cd.findIndex(c=>c<=0);if(i>=0&&!(f.pause>this.t)){f.cd[i]=3.6;f.pause=this.t+.5;const tt=bd/360,a=Math.atan2(b.y+b.vy*tt-f.y,b.x+b.vx*tt-f.x)+(Math.random()-.5)*.16,m={t:'schuss',o:'f'+f.i,L:[{x:f.x+Math.cos(a)*40,y:f.y+Math.sin(a)*40,vx:Math.cos(a)*360,vy:Math.sin(a)*360,l:1.25,d:12,m:0}]};this.kugelnDazu(m);this.sende(m)}}}
    if((this.zinsT+=dt)>5){this.zinsT=0;for(const f of this.forts)if(f.bes){const s=this.s.get(f.bes);if(s&&this.eigen.has(s.id))s.gold+=7;else if(s)this.sende({t:'gib',id:s.id,gold:7,still:1})}}
    const k=this.krake;if(k){if(!k.da){k.ruhe-=dt;if(k.ruhe<=0){const L=[...this.s.values()].filter(s=>!s.tot&&s.hafen<0),s=L[Math.random()*L.length|0];k.ruhe=8;if(s)for(let i=0;i<20;i++){const a=Math.random()*TAU,x=s.x+Math.cos(a)*420,y=s.y+Math.sin(a)*420;if(this.frei(x,y,110)&&hyp(x,y)<this.W.gross){Object.assign(k,{x,y,da:75,hp:900,cd:3});break}}}}
      else{k.da-=dt;k.cd-=dt;if(k.da<=0){k.da=0;k.ruhe=70}let b=null,bd=620;for(const s of this.s.values())if(!s.tot&&s.hafen<0){const d=hyp(s.x-k.x,s.y-k.y);if(d<bd){bd=d;b=s}}if(b){const a=Math.atan2(b.y-k.y,b.x-k.x);if(bd>90){const nx=k.x+Math.cos(a)*52*dt,ny=k.y+Math.sin(a)*52*dt;if(this.frei(nx,ny,50)){k.x=nx;k.y=ny}}if(k.cd<=0&&bd<190){k.cd=2.6;const m={t:'hieb',x:b.x+b.vx*.5,y:b.y+b.vy*.5};this.hiebe=this.hiebe||[];this.hieb(m);this.sende(m)}}}}}
  hieb(m){this.ev.push(m);(this.hiebe=this.hiebe||[]).push({...m,z:.75})}
  sammeln(){if(this.hiebe){this.hiebe=this.hiebe.filter(h=>{h.z-=1/60;if(h.z>0)return true;for(const s of this.s.values())if(this.eigen.has(s.id)&&!s.tot&&hyp(s.x-h.x,s.y-h.y)<62)this.treffer(s,24,{r:1,s:1,c:.8},null,s.x,s.y);this.ev.push({t:'klatsch',x:h.x,y:h.y});return false})}
    for(const k of this.kisten.values())for(const id of this.eigen){const s=this.s.get(id);if(!s||s.tot||s.hafen>=0||k.weg)continue;if(hyp(s.x-k.x,s.y-k.y)<werte(s).len*.5+16){k.weg=this.t;if(this.host){this.nimm(k.id,id)}else this.sende({t:'nimm',k:k.id,id});break}if(k.weg&&this.t-k.weg>3)k.weg=0}}
  nimm(kid,id){const k=this.kisten.get(kid);if(!k)return;this.kisten.delete(kid);const m={t:'gib',id,gold:k.gold,fr:k.fr,x:k.x,y:k.y,art:k.art};this.gib(m);this.sende(m)}
  gib(m){const s=this.s.get(m.id);if(m.x!=null)this.ev.push({t:'kiste',x:m.x,y:m.y,id:m.id});if(!s||!this.eigen.has(m.id))return;const g=Math.round(m.gold*(m.still?1:1+.15*ta(s,'nase')));s.gold+=g;if(m.still)return;this.laden(s,m.fr);if(m.art==1){s.holz=Math.min(40,s.holz+4);const a=['kette','kart','brand'][Math.random()*3|0];s.ammo[a]=(s.ammo[a]||0)+4}s.ruhm+=2;this.erf(s,8);this.quest(s,'kiste',1);this.ev.push({t:'plus',id:s.id,x:m.x,y:m.y,n:'+'+g})}
  // ----- Netz -----
  packen(s){const r=v=>Math.round(v*10)/10;return{t:'s',id:s.id,d:[r(s.x),r(s.y),Math.round(s.a*1e3)/1e3,r(s.vx),r(s.vy),Math.round((s.va||0)*100)/100,s.seg,Math.round(s.hp),Math.round(s.sp),Math.round(s.crew),s.tot>0?r(s.tot):0,r(s.schutz),r(s.feuer),r(s.zeug),s.hafen,s.fokus]}}
  profil(s){return{t:'p',id:s.id,name:s.name,farbe:s.farbe,segelf:s.segelf,wappen:s.wappen,rumpff:s.rumpff,k:s.k,up:s.up,tal:s.tal,lv:s.lv,ruhm:s.ruhm,kills:s.kills,tode:s.tode,gold:s.gold}}
  weltbild(){return{t:'w',z:+this.t.toFixed(2),f:this.forts.map(f=>[Math.round(f.hp),f.bes,f.tot>0?1:0]),kr:this.krake&&[Math.round(this.krake.x),Math.round(this.krake.y),Math.round(this.krake.hp),this.krake.da>0?1:0],ki:[...this.kisten.values()].map(k=>[k.id,Math.round(k.x),Math.round(k.y),k.art])}}
  empfang(m){switch(m.t){
      case's':{const s=this.s.get(m.id);if(!s||this.eigen.has(m.id))return;const d=m.d,war=s.tot>0;[s.nx,s.ny,s.na,s.vx,s.vy,s.va,s.seg,s.hp,s.sp,s.crew]=d;s.tot=d[10];s.schutz=d[11];s.feuer=d[12];s.zeug=d[13];s.hafen=d[14];s.fokus=d[15];if(!s.da||war&&!s.tot){s.da=1;s.x=s.nx;s.y=s.ny;s.a=s.na}break}
      case'p':{if(this.eigen.has(m.id))return;let s=this.s.get(m.id);if(!s){s=neuesSchiff(m.id,m.name,m.farbe);s.x=s.y=99999;this.dazu(s,false);this.ev.push({t:'info',text:`${m.name} ist an Bord.`})}const{t,...r}=m;Object.assign(s,r);break}
      case'w':if(this.host)return;if(Math.abs(this.t-m.z)>.4)this.t=m.z;m.f.forEach((d,i)=>{const f=this.forts[i];if(f){f.hp=d[0];f.bes=d[1];f.tot=d[2]?1:0}});if(this.krake&&m.kr){[this.krake.x,this.krake.y,this.krake.hp]=m.kr;this.krake.da=m.kr[3]}{const da=new Set;for(const[id,x,y,art]of m.ki){da.add(id);if(!this.kisten.has(id))this.kisten.set(id,{id,x,y,art,t:this.t})}for(const id of this.kisten.keys())if(!da.has(id))this.kisten.delete(id)}break;
      case'schuss':this.kugelnDazu(m);break;case'fass':this.faesser.push({...m,z:0});break;case'versenkt':this.versenkt(m);break;case'enter':this.enter(m);break;case'enterd':this.enterd(m);break;case'fort':this.fortFiel(m);break;case'krake':this.krakeTot(m);break;case'hieb':this.hieb(m);break;case'gib':this.gib(m);break;
      case'nimm':if(this.host)this.nimm(m.k,m.id);break;case'sieg':this.sieger=this.sieger||m.id;this.ev.push(m);break;
      case'weg':{const s=this.s.get(m.id);this.s.delete(m.id);if(s)this.ev.push({t:'info',text:`${s.name} hat das Meer verlassen.`});break}}}
}
// ---------- Steuermann für Übungsgegner ----------
function steuermann(G,s,stufe=1){const e={ruder:0},w=werte(s),h=s.ki||(s.ki={});h.t=(h.t||0)-1/60;if(s.tot||s.hafen>=0)return e;
  const o=G.gegner(s,s.hp<w.hp*.3?0:640*(stufe*.2+.8)),schiff=o&&o.name;let zx,zy;
  if(o&&(schiff?o.schutz<=0:stufe>1)){const d=hyp(o.x-s.x,o.y-s.y),a=Math.atan2(o.y-s.y,o.x-s.x),l=wdiff(s.a,a),soll=w.reich*.62;let z;if(d>w.reich*.95)z=a;else{const q=l>0?1:-1;z=a-q*(Math.PI/2+clamp((soll-d)/soll,-.7,.7))}e.ruder=clamp(wdiff(s.a,z)*2.2,-1,1);const sl=Math.abs(l)-Math.PI/2;if(d<w.reich*.95&&Math.abs(sl)<.36&&!(h.f>G.t)){h.f=G.t+rnd(.1,1.6-.4*stufe);const tt=d/460,f=(1.15-.3*stufe),ziel={x:o.x+(o.vx||0)*tt+rnd(-60,60)*f,y:o.y+(o.vy||0)*tt+rnd(-60,60)*f};e[l>0?'rechts':'links']=1;e.ziel=ziel}if(w.bug&&Math.abs(l)<.3&&d<w.reich)e.bug=1;s.seg=d<soll?2:3;s.fokus=0;if(d<150&&w.fass&&Math.abs(l)>2.4&&Math.random()<.01)e.fass=1}
  else{if(!h.z||h.t<=0||hyp(h.z.x-s.x,h.z.y-s.y)<90){h.t=45;let b=null,bd=900;for(const k of G.kisten.values()){const d=hyp(k.x-s.x,k.y-s.y);if(d<bd){bd=d;b=k}}const a=Math.random()*TAU,d=Math.random()*G.W.gross*.85;h.z=b&&Math.random()<.7?{x:b.x,y:b.y}:{x:Math.cos(a)*d,y:Math.sin(a)*d}}e.ruder=clamp(wdiff(s.a,Math.atan2(h.z.y-s.y,h.z.x-s.x))*2,-1,1);s.seg=3;s.fokus=s.hp<w.hp*.8?2:1;s.holz=Math.max(s.holz,5)}
  let aus=0;for(const i of G.W.inseln){const dx=i.x-s.x,dy=i.y-s.y,d=hyp(dx,dy),frei=i.r*1.12+w.len*.6;if(d>frei+150)continue;const q=wdiff(s.a,Math.atan2(dy,dx)),br=Math.asin(clamp(frei/Math.max(d,frei+1),0,1));if(Math.abs(q)<br+.12){aus=(q>0?-1:1);s.seg=Math.min(s.seg,2)}}if(aus)e.ruder=aus;return e}
const rnd=(a,b)=>a+Math.random()*(b-a);
function gegnerBauen(id,staerke){const s=neuesSchiff(id,pick(['Kapitän Blaubein','Rostige Rosa','Einaug-Egon','Hakenhand Heidi','Salziger Siggi','Madame Muskete','Glatzen-Gerd','Rum-Ruth','Der Bleiche Bo','Krabben-Käthe']),pick(FARBEN));s.bot=1;s.k=clamp(Math.floor(staerke*.55+Math.random()*1.1),0,4);const n=Math.round(staerke*3.2+Math.random()*2);for(let i=0;i<n;i++){const u=pick(UPS);if(st(s,u.id)<u.max)s.up[u.id]=st(s,u.id)+1}s.gold=Math.round(120+staerke*110+Math.random()*120);s.wappen=Math.random()*5|0;return s}
const pick=a=>a[Math.random()*a.length|0];
if(typeof module!='undefined')module.exports={Spiel,neuesSchiff,steuermann,gegnerBauen,werte,KLASSEN,UPS,WAREN,TALENTE,MUNI,macheWelt,preis,upPreis,rand,hyp};
