// Zwielicht: Spielregeln ohne Grafik. Läuft auch in Node (Tests, Löser).
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,wdiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const TEMPO=4.3,LATERNE=2.7,SCHIRM=1.75,STRAHL=.46,GNADE=1.1;
/* Kartenzeichen: # Wand, G Glas (Licht geht durch), O Säule, Leerzeichen Abgrund, . Boden
   h Lichtschacht, d Baldachin (immer dunkel), S/N Start, s/n Ausgang, K Kiste, L Laterne (nur Nox), U Schirm (nur Sol)
   > < ^ v Strahler, / \ Spiegel, i Irrlicht, e Schemen, * Stern. Alles andere steht in „l“.
   Ziele „z“: Buchstaben, die geschaltet werden. „!“ heißt: Das Siegel muss leuchten, bevor der Ausgang aufgeht. */
const kette=(...T)=>T[0].map((_,i)=>T.map(t=>t[i]).join(''));
const RAEUME=[
{n:'Zwei Wege',t:'Sol läuft nur im Licht, Nox nur im Schatten. Bodenplatten öffnen dem anderen die Tür.',k:[
'##################',
'#ShhhhhAhhhahhhhs#',
'#hhhhhh#hhhhhh*hh#',
'########GGGG######',
'#......#.........#',
'#N...b.B........n#',
'##################'],l:{A:{t:'tuer'},B:{t:'tuer'},a:{t:'platte',f:'s',z:'B'},b:{t:'platte',f:'n',z:'A'}}},
{n:'Lichtschalter',t:'Hebel und Platten schalten das Licht. Schau, was sie beim anderen bewirken.',k:[
'####################',
'#ShhhAAAAhpCCCChhqs#',
'#hhhhAAAAhhCCCChhhh#',
'#GGGGGGG####GGGGGGG#',
'#N..a.BBBB..c.DDD.n#',
'#.....BBBB.*..DDD..#',
'####################'],l:{A:{t:'schacht'},C:{t:'schacht'},B:{t:'schacht',an:1},D:{t:'schacht',an:1},a:{t:'hebel',z:'A'},c:{t:'hebel',z:'C'},p:{t:'platte',f:'s',z:'B'},q:{t:'platte',f:'s',z:'D'}}},
{n:'Schattenspender',t:'Kisten lassen sich schieben. Und sie werfen Schatten.',k:[
'##################',
'#S.........AAAAAs#',
'#...K......AAAAA.#',
'#................#',
'#Q..............n#',
'#..............x.#',
'#*......N........#',
'##################'],l:{Q:{t:'lampe',r:10.4,an:1},A:{t:'schacht'},x:{t:'hebel',z:'A'}}},
{n:'Geleitschutz',t:'Nur Nox kann die Mondlaterne tragen. Sie blendet Nox nicht. Sol, bleib dicht dran!',k:[
'####################',
'#Shh...#......#..hs#',
'#hhh...#..*...#..hh#',
'#......A..  ..B....#',
'###.####..  ..####.#',
'#N....L#......#...n#',
'#..a...#...b..#....#',
'####################'],l:{A:{t:'tuer'},B:{t:'tuer'},a:{t:'siegel',f:'s',z:'A'},b:{t:'siegel',f:'s',z:'B'}}},
{n:'Sonnenschirm',t:'Jetzt andersherum: Sol trägt den Schirm, Nox bleibt in seinem Schatten.',k:[
'####################',
'#hhhhha#hhh*hh#hhhs#',
'#hUhhhh#hhhhhh#hhhh#',
'#hhhhhhAhh  hhBhhhh#',
'#hhhhhh#hh  hh#hhhh#',
'#Shddhh#hhhbhh#hhdn#',
'#hhdNhh#hhhhhh#hhdd#',
'####################'],l:{A:{t:'tuer'},B:{t:'tuer'},a:{t:'siegel',f:'n',z:'A'},b:{t:'siegel',f:'n',z:'B'}}},
{n:'Spiegelgasse',t:'Dreht die Spiegel! Der Strahl ist Sols Brücke und Nox’ Mauer.',k:[
'####################',
'#........O.........#',
'>Shh../......../hhs#',
'#..........O.......#',
'#....O....*........#',
'#...........O......#',
'#...../......../..n#',
'#N.................#',
'####################'],l:{},sp:'/\\/\\'},
{n:'Im Takt',t:'Das Licht atmet. Einer geht bei Ein, einer bei Aus. Beide Siegel öffnen das Tor.',k:[
'####################',
'#ShhAAAAhhpChBBBhhs#',
'#hhhAAAAhhh#hBBB*hh#',
'####GGGG###G#GGG####',
'#dddAAAAddd#dBBBddd#',
'#NddAAAAddqCdBBBddn#',
'####################'],l:{A:{t:'schacht',an:1,takt:3.4},B:{t:'schacht',an:1,takt:2.6},C:{t:'tuer',alle:1},p:{t:'siegel',f:'s',z:'C'},q:{t:'siegel',f:'n',z:'C'}}},
{n:'Lockvögel',t:'Irrlichter jagen Sol und sterben im Dunkeln. Schemen jagen Nox und sterben im Licht. Helft euch!',k:[
'####################',
'#Shhhh#hhBBBhhhhhhs#',
'#hhxhhhhhBBBhhihhhh#',
'#hhhhh#hhBBBhhhhhhh#',
'####GG##GGGGG#######',
'#dd...#..AAA.......#',
'#Nd.w....AAA..e...n#',
'#dd...#..AAA....*..#',
'####################'],l:{A:{t:'schacht'},B:{t:'schacht',an:1},x:{t:'hebel',z:'A'},w:{t:'hebel',z:'B'}}},
{n:'Der Leuchtturm',t:'Sol geht mit dem Licht, Nox versteckt sich davor. Weckt beide Siegel, dann öffnen sich die Ausgänge.',k:[
'###################',
'#........a........#',
'#...O.........O...#',
'#hh.............hh#',
'#Sh......T......hs#',
'#dd.............dd#',
'#Nd.O.........O.dn#',
'#...*....b........#',
'###################'],l:{T:{t:'lampe',r:9.5,an:1,weite:1.15,dreh:.42},a:{t:'siegel',f:'s',z:'!'},b:{t:'siegel',f:'n',z:'!'}}},
{n:'Tausch',t:'Laterne und Schirm sind auch Waffen: Schemen verbrennen, Irrlichter verlöschen.',k:[
'####################',
'#N.......#hhhhhhhhs#',
'#......O.#hhhhhhhih#',
'#ShL.....AhhUhhhhhh#',
'#hh...  .#hhhh  hhh#',
'#*....  e#hhbh  hhn#',
'#..a.....#hhhhhhhhd#',
'####################'],l:{A:{t:'tuer'},a:{t:'siegel',f:'s',z:'A'},b:{t:'siegel',f:'n',z:'!'}}},
{n:'Spiegelsaal',t:'Ein Strahl, zwei Kristalle. Lenkt ihn im richtigen Moment.',k:[
'##########v#########',
'#N.................#',
'#....O....K.O..e...#',
'#...............####',
'#2......../..../####',
'#..*............B.n#',
'####GG#####GG##3####',
'#hhhhhhAhhhhhhDhhhh#',
'#ShhhhhAhhhhhhDhhps#',
'####################'],l:{A:{t:'tuer'},B:{t:'tuer'},D:{t:'tuer'},2:{t:'kristall',z:'A'},3:{t:'kristall',z:'D'},p:{t:'platte',f:'s',z:'B'}},sp:'//'},
{n:'Das Zwielicht',t:'Steht gleichzeitig auf Sonnen- und Mondsiegel! Dunkle Kugeln zerstört Sol, helle zerstört Nox.',boss:1,k:[
'#####################',
'#...................#',
'#...O...........O...#',
'#hh...............hh#',
'#Sh...............hh#',
'#hh......BBB........#',
'#........BTB........#',
'#dd......BBB......dd#',
'#Nd...............dd#',
'#dd...............dd#',
'#...O...........O...#',
'#...................#',
'#####################'],l:{B:{t:'leib'},T:{t:'lampe',r:12,an:1,weite:1.25,dreh:.4}},
 phasen:[{s:[10,2],n:[10,10],dreh:.4,weite:1.3},{s:[16,6],n:[4,6],dreh:-.46,weite:1.2},{s:[5,9],n:[15,3],dreh:.52,weite:1.15},{s:[14,10],n:[6,2],dreh:-.58,weite:1.15}]},
// Zweiter Akt: Sol und Nox können verschmelzen („kraft“). X sind rissige Wände.
{n:'Verschmelzung',t:'Stellt euch zusammen und drückt beide die Aktion: Als Finsternis brecht ihr durch rissige Wände. Lauft in dieselbe Richtung!',kraft:1,k:[
'####################',
'#ShhhhhXhhXddddhhhs#',
'#hhhhhhXhhXddddhhhh#',
'#......XhhXdddd....#',
'#ddddddXh*Xdddddddd#',
'#NdddddXhhXdddddddn#',
'####################'],l:{X:{t:'riss',offen:0}}},
{n:'Die Flut',t:'Rennt! Hinter euch stürzt alles ein. Eure Siegel öffnen dem anderen den Weg.',kraft:1,flut:{v:2.2,ab:-5},k:kette(
['######','#Shhhh','#hhhhh','######','#Ndddd','#ddddd','######'],
['######','hahhhh','hhhhhh','######','dddDdd','dddDdd','######'],
['########','hhhAhhhh','hhhAhhhh','########','dddddddd','dbdddddd','########'],
['##########','hchhBBBBhh','hhhhBBBBhh','##########','dddEEEEddd','dfdEEEEddd','##########'],
['##########','hhhhhXXhhh','hhhhhXXhhh','#....XX###','dddddXXddd','dddddXXddd','##########'],
['##########','hhhhhFFhhh','hghhhFFh*h','##########','ddddddHddd','dmddddHddd','##########'],
['###########','hoCCCChJhhh','hhCCCChJhhh','###########','dddIIIIdddd','dpdIIIIdrdd','###########'],
['##########','hhhhhXXhhh','hhhhhXXhhh','#....XX###','dddddXXddd','dddddXXddd','##########'],
['######','hhhhs#','hhhhh#','######','ddddn#','ddddd#','######']),
 l:{X:{t:'riss',offen:0},A:{t:'tuer'},D:{t:'tuer'},H:{t:'tuer'},J:{t:'tuer'},B:{t:'schacht'},E:{t:'schacht',an:1},F:{t:'schacht'},C:{t:'schacht'},I:{t:'schacht',an:1},
  a:{t:'siegel',f:'s',z:'D'},b:{t:'siegel',f:'n',z:'A'},c:{t:'siegel',f:'s',z:'E'},f:{t:'siegel',f:'n',z:'B'},g:{t:'siegel',f:'s',z:'H'},m:{t:'siegel',f:'n',z:'F'},o:{t:'siegel',f:'s',z:'I'},p:{t:'siegel',f:'n',z:'C'},r:{t:'siegel',f:'n',z:'J'}}},
{n:'Brandung',t:'Vier Wellen! Verschmolzen zerschmettert ihr alles. Bis die Kraft wieder voll ist, helfen die Hebel.',kraft:1,k:[
'#######################',
'#hhhhhhhhhh.dddddddddd#',
'#hhhhhhAAAh.dBBBdddddd#',
'#hhOhhhAAAh.dBBBdddOdd#',
'#hhhhhhAAAh.dBBBdddddd#',
'#hhhhhhhhhh.dddddddddd#',
'#shhhhSxhhh*dddyNddddn#',
'#hhhhhhhhhh.dddddddddd#',
'#hhhhhhCCCh.dDDDdddddd#',
'#hhOhhhCCCh.dDDDdddOdd#',
'#hhhhhhCCCh.dDDDdddddd#',
'#hhhhhhhhhh.dddddddddd#',
'#######################'],l:{A:{t:'schacht',an:1},C:{t:'schacht',an:1},B:{t:'schacht'},D:{t:'schacht'},x:{t:'hebel',z:'BD'},y:{t:'hebel',z:'AC'}},
 wellen:[[['i',1,1],['e',21,1]],[['i',1,11],['i',9,1],['e',21,11],['e',13,1]],[['i',1,1],['i',1,11],['i',9,11],['e',21,1],['e',21,11],['e',13,11]],[['i',1,1],['i',1,11],['i',9,1],['i',9,11],['e',21,1],['e',21,11],['e',13,1],['e',13,11]]]},
{n:'Finsterschlange',t:'Weicht der Schlange aus, verschmelzt und rammt ihren Kopf! Nach jedem Treffer tauschen Licht und Schatten.',kraft:1,wurm:5,k:[
'#######################',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAOAAAAAAABBBBBBOBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AASAAAAAAAABBBBBBBNBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAOAAAAAAABBBBBBOBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#AAAAAAAAAAABBBBBBBBBB#',
'#######################'],l:{A:{t:'schacht',an:1},B:{t:'schacht'}}},
// Dritter Akt. „tausch“: Beide Aktion = Plätze tauschen. „li“-Platten sind für den Falschen tödlich und wechseln, sobald der Richtige draufsteht.
{n:'Platztausch',t:'Stellt euch auf das Zeichen des anderen und drückt beide die Aktion: Ihr tauscht die Plätze!',tausch:1,k:[
'####################',
'#hhhhhddd##hhhddddd#',
'#ShhhhMdn##shTddddN#',
'#hhhhhddd##hhhddddd#',
'####################'],l:{M:{t:'platte',f:'n',li:1},T:{t:'platte',f:'s',li:1}}},
{n:'Über Kreuz',t:'Nach dem Tausch steht jeder dort, wo der andere nicht hinkommt. Weckt eure Siegel, dann geht es unten weiter.',tausch:1,k:[
'#####################',
'#hhhhhddd###hhhddddd#',
'#ShhhhMbd###ahTdddNd#',
'#hhhhhddd###hhhddddd#',
'#######B#####A#######',
'#hhhhhddd###hhhddddd#',
'#shhhhTdd###hhhMdddn#',
'#hhhhhddd###hhhdddd*#',
'#####################'],l:{M:{t:'platte',f:'n',li:1},T:{t:'platte',f:'s',li:1},A:{t:'tuer'},B:{t:'tuer'},a:{t:'siegel',f:'s',z:'B'},b:{t:'siegel',f:'n',z:'A'}}},
{n:'Doppelgänger',t:'Eure Doppelgänger laufen gespiegelt mit, auch wenn ihr selbst an der Wand steht. Lenkt sie auf die roten Siegel. Berührt sie nicht!',doppel:1,k:[
'#####################',
'#hhhhhhhhh#hhOhhhhhh#',
'#ShhhOhhhhChhhpOhhhs#',
'#hhhhhhhhh#hOhhhOhhh#',
'#####################',
'#dddddOddd#dOddddddd#',
'#NddddddddDddddOdddn#',
'#dddOddddd#ddqOddddd#',
'#####################'],l:{C:{t:'tuer'},D:{t:'tuer'},p:{t:'siegel',f:'ks',z:'D'},q:{t:'siegel',f:'kn',z:'C'}}},
{n:'Nachtzug',t:'Die Fenster werfen wandernde Lichtstreifen. Sol fährt mit dem Licht, Nox in den Lücken. Das Tor braucht beide Siegel.',zug:1,band:{v:2.1,l:8,b:4},k:[
'##########################',
'#hhwwwOwwwwwhh#wwwwwwwwhh#',
'#Shwwwwwwawwhh#wwwOwwwwhs#',
'#wwwwwwwwwwwwwAwwwwwwOwww#',
'#wwwOwwwOwwwwwAwwwwwwwwww#',
'#Ndwwwwbwwwwdd#wwOwwwwwdn#',
'#ddwwwwwwwOwdd#wwww*wwwdd#',
'##########################'],l:{A:{t:'tuer',alle:1},a:{t:'siegel',f:'s',z:'A'},b:{t:'siegel',f:'n',z:'A'}}},
{n:'Gewitter',t:'Nach dem Donner kommt der Blitz: Nox muss hinter eine Säule! Sol darf dann rennen und braucht danach wieder die Laterne.',sturm:1,k:[
'##########Q##########',
'#...................#',
'#hh..O....O....O..hh#',
'#Sh...............hs#',
'#......O..a..O......#',
'#.L.................#',
'#dd..O....O....O..dd#',
'#Nd...............dn#',
'#dd....*..b.......dd#',
'##########P##########'],l:{Q:{t:'lampe',r:26,blitz:1,takt:8,wann:[.3,.49]},P:{t:'lampe',r:26,blitz:1,takt:8,wann:[.8,.99]},a:{t:'siegel',f:'s',z:'!'},b:{t:'siegel',f:'n',z:'!'}}}
];

class Raum{
  constructor(nr){const R=this.def=RAEUME[nr];this.nr=nr;this.h=R.k.length;this.w=R.k[0].length;this.t=0;this.ev=[];this.b=[];this.e=[];this.f=[];this.kugeln=[];this.fertig=0;this.stern=0;this.tode=0;this.p={};let sp=0;
    R.k.forEach((z,y)=>{if(z.length!=this.w)throw Error(R.n+' Zeile '+y);const r=[];[...z].forEach((c,x)=>{if(R.wurm&&(c=='S'||c=='N'))this.p[c.toLowerCase()]=this.figur(c.toLowerCase(),x,y),c=c=='S'?'A':'B';let b='.',d=R.l[c];const neu=o=>{this.e.push({c,x,y,...o});return o};
      if(d){neu({an:0,grund:d.an||0,...d,x,y,an:d.an||0});if(d.t=='kristall')b='#'}
      else if('#GO hdw'.includes(c))b=c;else if(c=='S'||c=='s')b='h';else if(c=='N'||c=='n')b='d';
      else if('><^v'.includes(c)){b='#';neu({t:'strahler',w:'>v<^'.indexOf(c)})}else if(c=='/'||c=='\\')neu({t:'spiegel',o:(R.sp?R.sp[sp++]:c)=='/'?0:1});
      else if(c=='K')neu({t:'kiste',zx:x,zy:y});else if(c=='L')neu({t:'laterne',bei:''});else if(c=='U')neu({t:'schirm',bei:''});else if(c=='*')neu({t:'stern',da:1});
      else if(c=='e'||c=='i')this.f.push({t:c=='e'?'schemen':'irr',x:x+.5,y:y+.5,sx:x,sy:y,lebt:1,w:2.5});
      if(c=='S')this.p.s=this.figur('s',x,y);if(c=='N')this.p.n=this.figur('n',x,y);if(c=='s')this.as=[x,y];if(c=='n')this.an=[x,y];r.push(b)});this.b.push(r)});
    for(const o of this.e)if('laterne schirm kiste stern'.includes(o.t)||o.t=='siegel'||o.t=='platte'||o.t=='hebel'||o.t=='spiegel'||o.t=='tuer'){ // was auf Licht steht, steht auf Licht
      const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>this.b[o.y+b]?.[o.x+a]);const h=n.filter(q=>q=='h').length,d=n.filter(q=>q=='d').length;if(this.b[o.y][o.x]=='.'&&n.filter(q=>q=='w').length>=2)this.b[o.y][o.x]='w';else if(this.b[o.y][o.x]=='.'&&h>=2&&h>d)this.b[o.y][o.x]='h'}
    for(const f of this.f)if(f.t=='irr')this.b[f.sy][f.sx]='h';
    this.lat=this.e.find(o=>o.t=='laterne');this.sch=this.e.find(o=>o.t=='schirm');this.kis=this.e.filter(o=>o.t=='kiste');this.lam=this.e.filter(o=>o.t=='lampe');this.str=this.e.filter(o=>o.t=='strahler');this.sha=new Map(this.e.filter(o=>o.t=='schacht').map(o=>[o.x+o.y*99,o]));this.fest=new Map(this.e.filter(o=>['tuer','riss','leib','lampe'].includes(o.t)).map(o=>[o.x+o.y*99,o]));this.spi=new Map(this.e.filter(o=>o.t=='spiegel').map(o=>[o.x+o.y*99,o]));
    this.dop=R.doppel?['s','n'].map(i=>({...this.figur('k'+i,this.w-1-Math.floor(this.p[i].x),Math.floor(this.p[i].y)),frei:1,dir:Math.PI})):[];this.li=new Map(this.e.filter(o=>o.li).map(o=>[o.x+o.y*99,o]));this.fus={e:R.kraft||R.tausch?1:0,t:0,x:0,y:0,dir:0};this.fl=R.flut?R.flut.ab:null;if(R.wellen)this.welle={n:0,w:2.5};if(R.wurm)this.wurm={herz:R.wurm,x:11.5,y:-3,w:1.57,ruhe:3.5,schock:0,ende:0,ziel:'s',zt:0,cd:7,L:[]};if(R.boss)this.boss={herz:R.phasen.length,ph:0,halt:0,ruhe:2.5,cd:6,wut:0,w:-2.2};this.schalten()}
  figur(id,x,y){return{id,x:x+.5,y:y+.5,sx:x+.5,sy:y+.5,ix:0,iy:0,dir:0,tot:0,leid:0,geht:0,sprung:0,schub:0,kante:0}}
  kiste(x,y){return this.kis.find(k=>k.zx==x&&k.zy==y)}
  // Hält ein Feld das Licht auf? Hält es Figuren auf?
  dicht(x,y){const b=this.b[y]?.[x];if(b==null||b=='#'||b=='O')return true;const f=this.fest.get(x+y*99);return!!f&&(f.t=='leib'||(f.t=='tuer'||f.t=='riss')&&!f.offen)}
  zu(x,y){const b=this.b[y]?.[x];if(b==null||b=='#'||b=='O'||b=='G'||b==' ')return true;const f=this.fest.get(x+y*99);return!!f&&(f.t!='tuer'&&f.t!='riss'||!f.offen)}
  // freie Sicht zwischen zwei Punkten (Felder durchlaufen, Kisten als Kästen)
  frei(x0,y0,x1,y1){let x=Math.floor(x0),y=Math.floor(y0);const X=Math.floor(x1),Y=Math.floor(y1),dx=x1-x0,dy=y1-y0,sx=Math.sign(dx),sy=Math.sign(dy),tx=dx?Math.abs(1/dx):1e9,ty=dy?Math.abs(1/dy):1e9;let a=dx?(dx>0?x+1-x0:x0-x)*tx:1e9,b=dy?(dy>0?y+1-y0:y0-y)*ty:1e9;const x9=x,y9=y,l0=this.fest.get(x+y*99)?.t=='lampe';
    for(let i=0;i<60;i++){if((x!=x9||y!=y9)&&this.dicht(x,y)&&!(l0&&this.boss&&Math.abs(x-x9)<2&&Math.abs(y-y9)<2))return false;if(x==X&&y==Y)break;if(a<b){x+=sx;a+=tx}else{y+=sy;b+=ty}}
    for(const k of this.kis){const e=.04,l=k.x+e,r=k.x+1-e,o=k.y+e,u=k.y+1-e;let t0=0,t1=1;for(const[p,d,mi,ma]of[[x0,dx,l,r],[y0,dy,o,u]]){if(Math.abs(d)<1e-9){if(p<mi||p>ma){t0=2;break}}else{let q=(mi-p)/d,w=(ma-p)/d;if(q>w)[q,w]=[w,q];t0=Math.max(t0,q);t1=Math.min(t1,w)}}if(t0<=t1&&t1>0&&t0<1)return false}return true}
  lampeTrifft(l,x,y){if(!l.an)return false;const dx=x-l.x-.5,dy=y-l.y-.5;if(dx*dx+dy*dy>l.r*l.r)return false;if(l.weite&&Math.abs(wdiff(l.w||0,Math.atan2(dy,dx)))>l.weite/2)return false;return this.frei(l.x+.5,l.y+.5,x,y)}
  ort(o){if(o.bei){const p=this.p[o.bei];return[p.x,p.y]}return[o.x+.5,o.y+.5]}
  // Ist es hier hell? für: 's' beachtet den Schirm nicht, 'n' beachtet die Laterne nicht
  hell(x,y,fuer=''){if(this.sch&&fuer!='s'){const[a,b]=this.ort(this.sch);if(hyp(a-x,b-y)<SCHIRM)return false}
    if(this.lat&&fuer!='n'){const[a,b]=this.ort(this.lat);if(hyp(a-x,b-y)<LATERNE&&this.frei(a,b,x,y))return true}
    for(const s of this.strahlen||[])if(s[0]==s[2]?Math.abs(x-s[0])<STRAHL&&y>Math.min(s[1],s[3])-STRAHL&&y<Math.max(s[1],s[3])+STRAHL:Math.abs(y-s[1])<STRAHL&&x>Math.min(s[0],s[2])-STRAHL&&x<Math.max(s[0],s[2])+STRAHL)return true;
    const X=Math.floor(x),Y=Math.floor(y),b=this.b[Y]?.[X],pl=this.li.get(X+Y*99);if(pl)return(pl.f=='s')==!!pl.an;if(b=='w')return this.fenster(x);if(b=='d')return false;if(b=='h')return true;if(this.sha.get(X+Y*99)?.an)return true;return this.lam.some(l=>this.lampeTrifft(l,x,y))}
  fenster(x){const B=this.def.band,q=(x-B.v*this.t)%B.l;return(q<0?q+B.l:q)<B.b}
  gut(p,x=p.x,y=p.y){return p.frei||this.hell(x,y,p.id)==(p.id=='s')}
  strahlenBau(){const S=this.strahlen=[];for(const o of this.e)if(o.t=='kristall')o.neu=0;for(const q of this.str){let x=q.x,y=q.y,w=q.w,ax=x+.5,ay=y+.5;const D=[[1,0],[0,1],[-1,0],[0,-1]];for(let i=0;i<70;i++){const nx=x+D[w][0],ny=y+D[w][1],kr=this.e.find(o=>o.t=='kristall'&&o.x==nx&&o.y==ny);if(kr)kr.neu=1;const k=this.kis.find(k=>Math.abs(k.x-nx)<.6&&Math.abs(k.y-ny)<.6);if(this.dicht(nx,ny)||k){const l=k?.05:.5;S.push([ax,ay,nx+.5-D[w][0]*.5+D[w][0]*(kr?.3:0),ny+.5-D[w][1]*.5+D[w][1]*(kr?.3:0),w]);break}x=nx;y=ny;const s=this.spi.get(x+y*99);if(s){S.push([ax,ay,x+.5,y+.5,w]);ax=x+.5;ay=y+.5;w=s.o==0?[3,2,1,0][w]:[1,0,3,2][w]}}}
    for(const o of this.e)if(o.t=='kristall'&&o.an!=o.neu){o.an=o.neu;this.ev.push({t:o.an?'kristall':'aus',x:o.x,y:o.y})}}
  schalten(){this.strahlenBau();const P=[...Object.values(this.p),...this.dop];for(const o of this.e){if(o.t!='platte'&&o.t!='siegel')continue;const d=P.some(p=>!p.tot&&(!o.f||o.f==p.id)&&Math.abs(p.x-o.x-.5)<.6&&Math.abs(p.y-o.y-.5)<.6)||!o.f&&!!this.kiste(o.x,o.y),n=o.t=='siegel'?o.an||d?1:0:d?1:0;if(n!=o.an){o.an=n;this.ev.push({t:o.t=='siegel'?'siegel':n?'platte':'aus',x:o.x,y:o.y,f:o.f})}}
    for(const o of this.e){if(!['tuer','schacht','lampe'].includes(o.t))continue;const Q=this.e.filter(q=>q.z?.includes(o.c));const an=Q.filter(q=>q.an).length;if(o.t=='tuer'){let off=Q.length>0&&(o.alle?an==Q.length:an>0);if(!off&&o.offen&&(P.some(p=>Math.abs(p.x-o.x-.5)<.85&&Math.abs(p.y-o.y-.5)<.85)||this.kiste(o.x,o.y)))off=true;if(off!=!!o.offen){o.offen=off?1:0;this.ev.push({t:off?'auf':'zu',x:o.x,y:o.y})}}else{let n=(o.grund+an)%2;if(o.wann){const q=(this.t/o.takt)%1;n=q>=o.wann[0]&&q<o.wann[1]?1:0}else if(o.takt)n=(this.t/o.takt)%1<.5?n:1-n;if(n!=o.an){o.an=n;this.ev.push({t:'licht',x:o.x,y:o.y,an:n,takt:o.takt?1:0,blitz:o.blitz})}}}
    this.offen=this.e.every(o=>o.t!='siegel'||!o.z.includes('!')||o.an)&&!this.boss&&!this.wurm&&!this.welle}
  // Bewegung: Aus dem sicheren Bereich kommt man nicht hinaus. Verschwindet er, bleibt kurz Zeit zur Flucht.
  passt(x,y,r=.29){for(const a of[-r,r])for(const b of[-r,r]){const X=Math.floor(x+a),Y=Math.floor(y+b);if(this.zu(X,Y))return false}for(const k of this.kis)if(x+r>k.x+.03&&x-r<k.x+.97&&y+r>k.y+.03&&y-r<k.y+.97)return false;return true}
  bewegen(p,dt){p.geht=0;p.kante=Math.max(0,p.kante-dt);let l=hyp(p.ix,p.iy);if(p.tot||this.fertig||l<.12||this.fus.t>0)return;const ux=p.ix/l,uy=p.iy/l;l=Math.min(1,l);p.dir=Math.atan2(uy,ux);const ok=this.gut(p),v=TEMPO*l*(ok?1:.66)*dt,geh=(dx,dy)=>{let x=p.x,y=p.y;if(this.passt(x+dx,y))x+=dx;if(this.passt(x,y+dy))y+=dy;if(hyp(x-p.x,y-p.y)<v*.12)return 0;if(ok&&!this.gut(p,x,y))return-1;p.x=x;p.y=y;p.geht=1;return 1};
    let r=geh(ux*v,uy*v);if(r==1)return;for(const w of[.5,-.5,1,-1,1.35,-1.35]){const c=Math.cos(w),s=Math.sin(w),q=Math.cos(w);if(r==-1&&geh((ux*c-uy*s)*v*q,(ux*s+uy*c)*v*q)==1){p.kante=.18;return}}
    if(r==-1)p.kante=.25;else{ // an Ecken vorbeirutschen
      const m=.46;if(Math.abs(ux)>.8){const z=Math.floor(p.y)+.5;if(Math.abs(z-p.y)>.03&&this.passt(p.x+Math.sign(ux)*.3,z))geh(0,Math.sign(z-p.y)*Math.min(v*.7,Math.abs(z-p.y)))}else if(Math.abs(uy)>.8){const z=Math.floor(p.x)+.5;if(Math.abs(z-p.x)>.03&&this.passt(z,p.y+Math.sign(uy)*.3))geh(Math.sign(z-p.x)*Math.min(v*.7,Math.abs(z-p.x)),0)}}}
  schieben(p,dt){const l=hyp(p.ix,p.iy);if(p.tot||l<.4||this.fus.t>0){p.schub=0;return}const ho=Math.abs(p.ix)>Math.abs(p.iy),dx=ho?Math.sign(p.ix):0,dy=ho?0:Math.sign(p.iy),k=this.kis.find(k=>k.x==k.zx&&k.y==k.zy&&(ho?Math.abs(p.y-k.y-.5)<.55&&Math.abs((k.x+.5-p.x)*dx-.8)<.09:Math.abs(p.x-k.x-.5)<.55&&Math.abs((k.y+.5-p.y)*dy-.8)<.09));if(!k){p.schub=0;return}if((p.schub+=dt)<.2)return;p.schub=0;this.kisteWeg(k,dx,dy)}
  kisteFrei(x,y){const b=this.b[y]?.[x];return!this.zu(x,y)&&!this.kiste(x,y)&&!(this.as[0]==x&&this.as[1]==y)&&!(this.an[0]==x&&this.an[1]==y)&&!this.spi.has(x+y*99)&&!this.e.some(o=>o.t=='hebel'&&o.x==x&&o.y==y)&&!Object.values(this.p).some(p=>!p.tot&&Math.abs(p.x-x-.5)<.75&&Math.abs(p.y-y-.5)<.75)}
  kisteWeg(k,dx,dy){if(!this.kisteFrei(k.zx+dx,k.zy+dy))return false;k.zx+=dx;k.zy+=dy;this.ev.push({t:'kiste',x:k.zx,y:k.zy});return true}
  // Womit kann diese Figur hier etwas tun?
  greif(p){if(p.tot||this.fus.t>0)return null;let b=null,bd=9;const tr=this.e.find(o=>o.bei==p.id);for(const o of this.e){let d=hyp(o.x+.5-p.x,o.y+.5-p.y);if(o.t=='hebel'||o.t=='spiegel'){if(d>1.6)continue}else if(!tr&&(o.t=='laterne'&&p.id=='n'||o.t=='schirm'&&p.id=='s')&&!o.bei){if(d>1.3)continue;d-=.2}else continue;if(d<bd){bd=d;b=o}}return b||tr||null}
  tu(p){const o=this.greif(p);if(this.kannV()&&!this.fertig){p.ruf=1.2;this.ev.push({t:'bereit',id:p.id,x:p.x,y:p.y});return}if(!o||this.fertig)return;if(o.t=='hebel'){o.an=o.an?0:1;this.ev.push({t:'hebel',x:o.x,y:o.y})}else if(o.t=='spiegel'){o.o=1-o.o;this.ev.push({t:'spiegel',x:o.x,y:o.y})}else if(o.bei){o.x=Math.floor(p.x);o.y=Math.floor(p.y);o.bei='';this.ev.push({t:'ablegen',x:o.x,y:o.y})}else{o.bei=p.id;this.ev.push({t:'nehmen',x:o.x,y:o.y})}}
  stirb(p,warum){if(p.tot||this.fertig||this.wurm?.ende||this.boss?.ende)return;p.tot=1.7;p.leid=0;this.tode++;const o=this.e.find(o=>o.bei==p.id);if(o){o.bei='';o.x=Math.floor(p.x);o.y=Math.floor(p.y)}this.ev.push({t:'tot',id:p.id,x:p.x,y:p.y,warum})}
  // Verschmelzen: nah beieinander, Kraft voll, beide drücken kurz nacheinander
  kannV(){const{s,n}=this.p;if(this.def.tausch)return this.fus.e>=1&&!s.tot&&!n.tot;return!!this.def.kraft&&this.fus.e>=1&&!(this.fus.t>0)&&!s.tot&&!n.tot&&hyp(s.x-n.x,s.y-n.y)<2.4}
  sicherNah(p,x,y){let b=null,bd=99;for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++){const X=x+a*.5,Y=y+c*.5,d=hyp(a,c)*.5;if(d<bd&&this.passt(X,Y)&&this.gut(p,X,Y)&&this.gut(p,X+.2,Y)&&this.gut(p,X-.2,Y)&&!(this.fl!=null&&X<this.fl+1)){bd=d;b=[X,Y]}}return b}
  trennen(){const f=this.fus;f.t=0;f.e=0;this.ev.push({t:'trennen',x:f.x,y:f.y});for(const p of Object.values(this.p)){const q=this.sicherNah(p,f.x,f.y);p.sprung++;p.leid=0;p.ruf=0;if(q){p.x=q[0];p.y=q[1]}p.schutz=1}}
  fusTakt(dt){const f=this.fus,{s,n}=this.p;if(this.def.tausch){for(const p of[s,n])p.ruf=Math.max(0,(p.ruf||0)-dt);f.e=Math.min(1,f.e+dt/1.2);if(s.ruf>0&&n.ruf>0&&this.kannV()){this.ev.push({t:'tausch',x:s.x,y:s.y,u:n.x,v:n.y});[s.x,s.y,n.x,n.y]=[n.x,n.y,s.x,s.y];for(const p of[s,n]){p.ruf=0;p.sprung++;p.leid=0}f.e=0}return}if(!this.def.kraft)return;for(const p of[s,n]){p.ruf=Math.max(0,(p.ruf||0)-dt);p.schutz=Math.max(0,(p.schutz||0)-dt)}if(!(f.t>0)){f.e=Math.min(1,f.e+dt/6);if(s.ruf>0&&n.ruf>0&&this.kannV()){f.t=4.2;f.x=(s.x+n.x)/2;f.y=(s.y+n.y)/2;if(!this.passt(f.x,f.y,.3)){f.x=n.x;f.y=n.y}s.sprung++;n.sprung++;for(const o of this.e)if(o.bei){o.x=Math.floor(f.x);o.y=Math.floor(f.y);o.bei=''}this.ev.push({t:'eins',x:f.x,y:f.y})}else return}
    f.t-=dt;let vx=(s.ix+n.ix)/2,vy=(s.iy+n.iy)/2;const l=hyp(vx,vy);if(l>.05){f.dir=Math.atan2(vy,vx);const v=6.6*dt;const br=(x,y)=>{for(const o of this.e)if(o.t=='riss'&&!o.offen&&hyp(o.x+.5-x,o.y+.5-y)<1.25){o.offen=1;this.ev.push({t:'bruch',x:o.x,y:o.y})}};br(f.x+vx/l*.3,f.y+vy/l*.3);if(this.passt(f.x+vx*v,f.y,.34))f.x+=vx*v;if(this.passt(f.x,f.y+vy*v,.34))f.y+=vy*v}
    for(const p of[s,n]){p.x=f.x;p.y=f.y;p.leid=0;p.dir=f.dir;p.geht=l>.05?1:0}for(const q of this.f)if(q.lebt&&hyp(q.x-f.x,q.y-f.y)<1.05){q.lebt=0;this.ev.push({t:'puff',x:q.x,y:q.y,a:q.t})}this.kugeln=this.kugeln.filter(k=>hyp(k.x-f.x,k.y-f.y)>1||(this.ev.push({t:'puff',x:k.x,y:k.y,a:'kugel'}),false));if(f.t<=0)this.trennen()}
  // Die Flut: Der Boden stürzt von links her ein
  flutTakt(dt){if(this.fertig)return;const F=this.def.flut;this.fl+=F.v*dt;for(const p of Object.values(this.p))if(!p.tot&&p.x<this.fl){if(this.fus.t>0)this.fus.t=0;this.stirb(p,'flut')}}
  wellenTakt(dt){const W=this.welle;if(this.f.some(f=>f.lebt))return;if((W.w-=dt)>0)return;const L=this.def.wellen[W.n];if(!L){this.welle=null;this.ev.push({t:'siegel',x:11,y:6,f:'s'});return}W.n++;W.w=2.2;this.f=L.map(([c,x,y])=>({t:c=='e'?'schemen':'irr',x:x+.5,y:y+.5,sx:x,sy:y,lebt:1,w:1.1}));this.ev.push({t:'welle',n:W.n,x:11,y:6})}
  wurmLeib(){const W=this.wurm,L=W.L;if(!L.length||hyp(L[0][0]-W.x,L[0][1]-W.y)>.12)L.unshift([W.x,W.y]);W.g=[];let d=0,z=.85;const n=Math.round(3+W.herz*1.4);for(let i=0;i<L.length-1&&W.g.length<n;i++){const s=hyp(L[i][0]-L[i+1][0],L[i][1]-L[i+1][1]);while(d+s>=z&&W.g.length<n){const k=(z-d)/s;W.g.push([mix(L[i][0],L[i+1][0],k),mix(L[i][1],L[i+1][1],k)]);z+=.72}d+=s}if(L.length>240)L.length=240}
  wurmTakt(dt){const W=this.wurm;if(W.ende){W.ende+=dt;if(W.ende>3.6&&!this.fertig){this.fertig=.001;this.ev.push({t:'geschafft'})}return}W.ruhe=Math.max(0,W.ruhe-dt);const hit=this.def.wurm-W.herz;if(W.schock>0){W.schock-=dt}else{if((W.zt-=dt)<=0){W.zt=3+W.herz*.3;W.ziel=W.ziel=='s'?'n':'s'}let z=this.p[W.ziel];if(z.tot||z.schutz>0)z=this.p[W.ziel=='s'?'n':'s'];let zx=z.x,zy=z.y;if(z.tot){zx=11.5+Math.cos(this.t)*7;zy=6.5+Math.sin(this.t)*4}const d=wdiff(W.w,Math.atan2(zy-W.y,zx-W.x)),r=(1.15+hit*.13)*dt;W.w+=clamp(d,-r,r);const v=(2.7+hit*.3)*dt;W.x+=Math.cos(W.w)*v;W.y+=Math.sin(W.w)*v}this.wurmLeib();
    const F=this.fus;if(F.t>0){if(!W.ruhe&&hyp(F.x-W.x,F.y-W.y)<1.25){W.herz--;W.schock=1.5;W.ruhe=2.6;this.kugeln=[];this.ev.push({t:'wurmtreffer',x:W.x,y:W.y,herz:W.herz});if(W.herz>0)for(const o of this.e)if(o.t=='schacht')o.grund=1-o.grund;if(W.herz<=0){W.ende=.01;this.ev.push({t:'wurmtot',x:W.x,y:W.y});F.t=.01;return}F.t=Math.min(F.t,1)}}
    else if(!W.schock||W.schock<=0)for(const p of Object.values(this.p))if(!p.tot&&!p.schutz&&(hyp(p.x-W.x,p.y-W.y)<.85||W.g.some(g=>hyp(p.x-g[0],p.y-g[1])<.62)))this.stirb(p,'wurm');
    if((W.cd-=dt)<=0&&W.herz<5&&!(W.schock>0)){W.cd=6.5-hit*.6;const a=W.art=W.art=='s'?'n':'s';if(this.kugeln.length<3&&!this.p[a].tot){this.kugeln.push({f:a,x:W.x,y:W.y,l:7});this.ev.push({t:'kugel',x:W.x,y:W.y,f:a})}}this.kugelTakt(dt,1.7+hit*.12)}
  schritt(dt){this.t+=dt;const P=Object.values(this.p);for(const k of this.kis){k.x+=clamp(k.zx-k.x,-dt*4.6,dt*4.6);k.y+=clamp(k.zy-k.y,-dt*4.6,dt*4.6)}
    for(const l of this.lam)if(l.dreh)l.w=this.boss?this.boss.w:(l.w||0)+l.dreh*dt;for(const p of P)this.schieben(p,dt);this.fusTakt(dt);for(const q of this.dop){const p=this.p[q.id[1]];if(q.tot>0){q.tot=Math.max(0,q.tot-dt);if(!q.tot){q.x=q.sx;q.y=q.sy}continue}q.ix=p.tot?0:-p.ix;q.iy=p.tot?0:p.iy;this.bewegen(q,dt);for(const z of P)if(!z.tot&&!(z.schutz>0)&&hyp(z.x-q.x,z.y-q.y)<.6){this.stirb(z,'doppel');q.tot=1.7}}this.schalten();if(this.fl!=null)this.flutTakt(dt);if(this.welle)this.wellenTakt(dt);if(this.wurm)this.wurmTakt(dt);
    for(const p of P){if(p.tot){p.tot-=dt;if(p.tot<=0){p.tot=0;if(P.every(q=>q.tot||q==p)&&P.length>1&&P.some(q=>q!=p&&q.tot)){this.ev.push({t:'neu'});this.neustart=1}p.x=p.sx;p.y=p.sy;p.schutz=1.2;if(this.def.flut&&!this.neustart){this.neustart=1;this.ev.push({t:'neu'})}if(this.wurm){const q=this.sicherNah(p,p.x,p.y)||this.sicherNah(p,23-p.x,p.y);if(q){p.x=q[0];p.y=q[1]}}p.leid=0;p.sprung++;this.ev.push({t:'da',id:p.id,x:p.x,y:p.y})}continue}
      if(this.gut(p)||this.fus.t>0||p.schutz>0)p.leid=Math.max(0,p.leid-dt*2);else if((p.leid+=dt/GNADE)>=1)this.stirb(p,p.id=='s'?'dunkel':'licht');
      for(const o of this.e)if(o.t=='stern'&&o.da&&hyp(o.x+.5-p.x,o.y+.5-p.y)<.7){o.da=0;this.stern=1;this.ev.push({t:'stern',x:o.x,y:o.y})}}
    this.feinde(dt);if(this.boss)this.bossTakt(dt);
    const s=this.p.s,n=this.p.n,da=(p,a)=>!p.tot&&Math.abs(p.x-a[0]-.5)<.5&&Math.abs(p.y-a[1]-.5)<.5;if(this.as&&this.offen&&!this.fertig&&da(s,this.as)&&da(n,this.an)){this.fertig=.001;this.ev.push({t:'geschafft'})}if(this.fertig)this.fertig+=dt}
  feinde(dt){for(const f of this.f){if(!f.lebt)continue;const z=this.p[f.t=='irr'?'s':'n'],mag=(x,y)=>!this.zu(x,y)&&!this.kiste(x,y)&&this.hell(x+.5,y+.5)==(f.t=='irr');if(this.hell(f.x,f.y)!=(f.t=='irr')){if((f.leid=(f.leid||0)+dt)>.14){f.lebt=0;this.ev.push({t:'puff',x:f.x,y:f.y,a:f.t})}continue}f.leid=0;
      if((f.w-=dt)<=0){f.w=.22;f.weg=null;if(!z.tot){const zx=Math.floor(z.x),zy=Math.floor(z.y),v=new Map([[Math.floor(f.x)+Math.floor(f.y)*99,null]]),Q=[[Math.floor(f.x),Math.floor(f.y)]];while(Q.length){const[x,y]=Q.shift();if(x==zx&&y==zy){let k=x+y*99,l=k;while(v.get(k)!=null){l=k;k=v.get(k)}f.weg=[l%99+.5,(l/99|0)+.5];if(l==Math.floor(f.x)+Math.floor(f.y)*99)f.weg=[z.x,z.y];break}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=x+a+(y+b)*99;if(!v.has(k)&&mag(x+a,y+b)){v.set(k,x+y*99);Q.push([x+a,y+b])}}}}}
      const w=f.weg;if(w){const d=hyp(w[0]-f.x,w[1]-f.y);if(d>.02){const q=Math.min(d,dt*2.25)/d;f.x+=(w[0]-f.x)*q;f.y+=(w[1]-f.y)*q}}if(!z.tot&&!(this.fus.t>0)&&!(z.schutz>0)&&hyp(z.x-f.x,z.y-f.y)<.55){this.stirb(z,f.t);f.x=f.sx+.5;f.y=f.sy+.5;f.w=1.2;f.weg=null}}}
  bossTakt(dt){const B=this.boss,F=this.def.phasen[B.ph],s=this.p.s,n=this.p.n;if(B.ende){B.ende+=dt;if(B.ende>3.2&&!this.fertig){this.fertig=.001;this.ev.push({t:'geschafft'})}return}
    const l=this.lam[0];l.weite=F.weite;B.wut=Math.max(0,B.wut-dt);if(B.ruhe>0){B.ruhe-=dt;B.w+=F.dreh*dt*.4}else B.w+=F.dreh*dt;const auf=(p,q)=>!p.tot&&hyp(p.x-q[0]-.5,p.y-q[1]-.5)<.75;B.s=auf(s,F.s)?1:0;B.n=auf(n,F.n)?1:0;
    if(B.s&&B.n){B.halt+=dt;if(B.halt>.9){B.halt=0;B.herz--;B.wut=1.6;B.ruhe=2;this.kugeln=[];this.ev.push({t:'bosstreffer',herz:B.herz});if(B.herz<=0){B.ende=.01;this.ev.push({t:'bosstot'})}else B.ph++}}else B.halt=Math.max(0,B.halt-dt*2);
    if((B.cd-=dt)<=0&&!B.wut){B.cd=5.2-B.ph*.7;const a=B.art=B.art=='s'?'n':'s',z=this.p[a],w=Math.atan2(z.y-6.5,z.x-10.5);if(!z.tot&&this.kugeln.length<4){this.kugeln.push({f:a,x:10.5+Math.cos(w)*2.2,y:6.5+Math.sin(w)*2.2,l:8});this.ev.push({t:'kugel',x:10.5,y:6.5,f:a})}}
    this.kugelTakt(dt,1.7+B.ph*.18)}
  kugelTakt(dt,vk){this.kugeln=this.kugeln.filter(k=>{const z=this.p[k.f],h=this.p[k.f=='s'?'n':'s'];k.l-=dt;if(k.l<=0)return false;if(!z.tot){const d=hyp(z.x-k.x,z.y-k.y)||1,v=vk*dt;k.x+=(z.x-k.x)/d*v;k.y+=(z.y-k.y)/d*v;if(d<.5&&!(this.fus.t>0)&&!(z.schutz>0)){this.stirb(z,'kugel');return false}}if(!h.tot&&hyp(h.x-k.x,h.y-k.y)<.75){this.ev.push({t:'puff',x:k.x,y:k.y,a:'kugel'});return false}return true})}
  // Für das Netz: alles, was sich ändert
  pack(){const r=v=>Math.round(v*100)/100;return{t:'z',n:this.nr,z:r(this.t),p:['s','n'].map(i=>{const p=this.p[i];return[r(p.x),r(p.y),r(p.dir),r(p.tot),r(p.leid),p.geht,p.sprung,r(p.ix),r(p.iy)]}),e:this.e.map(o=>[o.an||0,o.zx??o.x,o.zy??o.y,o.o??o.offen??o.da??0,o.bei||'',r(o.w||0)]),dp:this.dop.map(q=>[r(q.x),r(q.y),r(q.dir),q.geht,r(q.tot)]),f:this.f.map(f=>[r(f.x),r(f.y),f.lebt,f.t=='irr'?1:0]),u:[r(this.fus.e),r(this.fus.t),r(this.fus.x),r(this.fus.y),r(this.fus.dir)],fl:this.fl==null?null:r(this.fl),we:this.welle?1:0,wu:this.wurm&&['herz','x','y','w','ruhe','schock','ende'].map(k=>r(this.wurm[k])),k:this.kugeln.map(k=>[k.f,r(k.x),r(k.y)]),b:this.boss&&['herz','ph','halt','ruhe','wut','w','s','n','ende'].map(k=>r(this.boss[k]||0)),i:this.tode,s:this.stern,x:r(this.fertig)}}
  setze(m,ich){if(m.n!=this.nr)return;const N=Number.isFinite;if(Math.abs(this.t-m.z)>.25)this.t=m.z;['s','n'].forEach((i,q)=>{const p=this.p[i],d=m.p?.[q];if(!d||!d.every(N))return;const neu=d[6]!=p.sprung;if(i!=ich||m.u?.[1]>0){p.nx=d[0];p.ny=d[1];p.dir=d[2];p.geht=d[5];p.ix=d[7];p.iy=d[8];if(neu){p.x=d[0];p.y=d[1]}}else if(neu||d[3]>0&&!p.tot){p.x=d[0];p.y=d[1]}p.sprung=d[6];p.tot=d[3];p.leid=d[4]});
    m.e?.forEach((d,q)=>{const o=this.e[q];if(!o||!N(d[1])||!N(d[2]))return;o.an=d[0];if(o.t=='kiste'){o.zx=d[1];o.zy=d[2]}else{o.x=d[1];o.y=d[2]}if(o.t=='spiegel')o.o=d[3]?1:0;if(o.t=='tuer'||o.t=='riss')o.offen=d[3]?1:0;if(o.t=='stern')o.da=d[3]?1:0;if(o.t=='laterne'||o.t=='schirm')o.bei=d[4]=='s'||d[4]=='n'?d[4]:'';if(o.t=='lampe'&&Math.abs(wdiff(o.w||0,d[5]))>.06)o.w=d[5]});if(Array.isArray(m.dp))m.dp.forEach((d,q)=>{const k=this.dop[q];if(k&&d.every(N)){k.nx=d[0];k.ny=d[1];k.dir=d[2];k.geht=d[3];k.tot=d[4];if(hyp(k.x-k.nx,k.y-k.ny)>2){k.x=k.nx;k.y=k.ny}}});if(Array.isArray(m.u)&&m.u.every(N)){const f=this.fus;if(!(f.t>0)||hyp(f.x-m.u[2],f.y-m.u[3])>3){f.x=m.u[2];f.y=m.u[3]}f.e=m.u[0];f.t=m.u[1];f.nx=m.u[2];f.ny=m.u[3];f.dir=m.u[4]}if(this.fl!=null&&N(m.fl)&&Math.abs(this.fl-m.fl)>.2)this.fl=m.fl;if(this.welle&&!m.we)this.welle=null;if(this.wurm&&Array.isArray(m.wu)&&m.wu.every(N)){const W=this.wurm,u=m.wu;W.herz=clamp(u[0]|0,0,9);W.nx=u[1];W.ny=u[2];if(hyp(W.x-u[1],W.y-u[2])>2){W.x=u[1];W.y=u[2];W.L=[]}W.w=u[3];W.ruhe=u[4];W.schock=u[5];W.ende=u[6]}m.f?.slice(0,12).forEach((d,q)=>{if(this.def.wellen&&N(d[0])&&N(d[1])){const t=d[3]?'irr':'schemen',a=this.f[q];if(!a||a.t!=t||!a.lebt&&d[2])this.f[q]={t,x:d[0],y:d[1],sx:q,sy:q,lebt:1,w:0}}const f=this.f[q];if(f&&N(d[0])&&N(d[1])){f.nx=d[0];f.ny=d[1];f.lebt=d[2]}});this.kugeln=(m.k||[]).filter(k=>N(k[1])&&N(k[2])).slice(0,8).map(k=>{const a=this.kugeln.find(q=>q.f==k[0]&&hyp(q.x-k[1],q.y-k[2])<1.5);return{f:k[0]=='s'?'s':'n',x:a?.x??k[1],y:a?.y??k[2],nx:k[1],ny:k[2]}});if(this.boss&&m.b){const w=this.boss.w;['herz','ph','halt','ruhe','wut','w','s','n','ende'].forEach((k,q)=>{if(N(m.b[q]))this.boss[k]=m.b[q]});this.boss.ph=clamp(this.boss.ph|0,0,this.def.phasen.length-1);if(Math.abs(wdiff(w,this.boss.w))<.06)this.boss.w=w}this.tode=m.i|0;this.stern=m.s?1:0;this.fertig=m.x||0}
  // Mitspieler: eigene Figur sofort bewegen, Rest sanft nachführen
  folgen(ich,dt){this.t+=dt;const f=1-Math.exp(-dt*14);const u=this.fus;if(u.nx!=null&&u.t>0){u.t=Math.max(.01,u.t-dt);u.x=mix(u.x,u.nx,f);u.y=mix(u.y,u.ny,f)}if(this.fl!=null&&!this.fertig)this.fl+=this.def.flut.v*dt;if(this.wurm&&this.wurm.nx!=null){const W=this.wurm;W.x=mix(W.x,W.nx,f);W.y=mix(W.y,W.ny,f);this.wurmLeib()}for(const i of['s','n']){const p=this.p[i];if(i==ich&&!(u.t>0))this.bewegen(p,dt);else if(p.nx!=null){p.x=mix(p.x,p.nx,f);p.y=mix(p.y,p.ny,f)}}for(const k of this.kis){k.x+=clamp(k.zx-k.x,-dt*4.6,dt*4.6);k.y+=clamp(k.zy-k.y,-dt*4.6,dt*4.6)}for(const q of[...this.f,...this.kugeln,...this.dop])if(q.nx!=null){q.x=mix(q.x,q.nx,f);q.y=mix(q.y,q.ny,f)}if(this.boss){const F=this.def.phasen[this.boss.ph];if(!this.boss.ende)this.boss.w+=F.dreh*dt*(this.boss.ruhe>0?.4:1);this.lam[0].weite=F.weite}for(const l of this.lam)if(l.dreh)l.w=this.boss?this.boss.w:(l.w||0)+l.dreh*dt;const e=this.ev;this.ev=[];this.strahlenBau();this.offen=this.e.every(o=>o.t!='siegel'||!o.z.includes('!')||o.an)&&!this.boss&&!this.wurm&&!this.welle;this.ev=e}
}
if(typeof module!='undefined')module.exports={Raum,RAEUME,hyp,wdiff};
