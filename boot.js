{
let cur=null,weg=null;
const ic=id=>$(`#grid [data-id="${id}"] svg`);
const klein=id=>{const a=$('#app').getBoundingClientRect(),i=ic(id)?.getBoundingClientRect();if(!i||!a.width)return'scale(.2)';return`translate(${i.x-a.x}px,${i.y-a.y}px) scale(${i.width/a.width},${i.height/a.height})`};
const leer=()=>{weg?.cancel();weg=null;$('#app').classList.remove('zu');$('#app').hidden=true;$('#body').innerHTML=''};
const zu=()=>{const id=S.open;cur&&cur.done();cur=null;S.open=null;$('#home').hidden=false;if(RUHE||!id)return leer();const A=$('#app');A.classList.add('zu');const w=weg=anim(A,[{transform:'none',borderRadius:'0',opacity:1},{transform:klein(id),borderRadius:'90px',opacity:1,offset:.9},{transform:klein(id),borderRadius:'90px',opacity:0}],300,{easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});w.finished.then(()=>{if(weg==w){leer();quetsch(ic(id))}}).catch(()=>{})};
const auf=id=>{const a=APPS.find(x=>x.id==id);if(!a)return;leer();cur&&cur.done();S.open=id;$('#app').hidden=false;const von=klein(id);$('#home').hidden=true;$('#app').style.setProperty('--a',a.col);$('#aname').textContent=a.name;cur=makeCtx($('#body'));a.mount(cur);anim($('#app'),[{transform:von,borderRadius:'90px'},{transform:'none',borderRadius:'0'}],420,{easing:'cubic-bezier(.2,1.15,.35,1)'});anim($('#aname'),[{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}],500)};
// Icons leben: alle paar Sekunden zappelt eins
const ZAP=[['none','translateY(-13px) scale(.95,1.08)','translateY(0) scale(1.14,.84)','translateY(-5px)','none'],['none','rotate(-13deg)','rotate(12deg)','rotate(-7deg)','none'],['none','scale(1.16,.82)','scale(.87,1.17)','none'],['none','rotate(180deg) scale(.8)','rotate(360deg)']];
setInterval(()=>{if(!S.open)anim(pick([...document.querySelectorAll('#grid svg')]),pick(ZAP).map(transform=>({transform})),700,{easing:'ease-in-out'})},900);
// Jede neue Zeile oben im Text ploppt kurz auf
new MutationObserver(m=>{for(const r of m){const e=r.target.nodeType==1?r.target:r.target.parentElement;if(e?.classList.contains('say')&&!(performance.now()-e._z<350)){e._z=performance.now();anim(e.firstElementChild||e,[{transform:'translateY(7px)',opacity:.2},{transform:'none',opacity:1}],260)}}}).observe($('#body'),{childList:true,subtree:true,characterData:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(b&&!b.closest('#grid,.board,.files')&&b.id!='bin')anim(b,['none','scale(.9,.84)','scale(1.07,1.05)','none'].map(transform=>({transform})),320)});
$('#grid').innerHTML=APPS.map((a,i)=>`<button style="--i:${i}" data-id="${a.id}"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${a.col}"/>${a.icon}</svg>${a.name}</button>`).join('');
$('#grid').onclick=e=>{const b=e.target.closest('button');if(b){tone(520,.07);auf(b.dataset.id)}};
$('#back').onclick=zu;
const T=['18 Apps. Keine hilft.','Update verfügbar. Es macht nichts besser.','Du hast 0 neue Gründe.','Speicher voll mit Schafen.','Heute schon gelegen?'],U=['kurz nach vielleicht','viertel vor gleich','fast eben','halb irgendwas','Dienstag-ish'],B=['Akku: satt','Akku: 104 %','Akku: beleidigt','Akku: träumt'];
setInterval(()=>{$('#tipp').textContent=pick(T);$('#uhr').textContent=pick(U);if(!S.open)anim($('#tipp'),[{transform:'translateY(9px)',opacity:0},{transform:'none',opacity:1}],400);$('#akku').textContent=pick(B)},9000);
setInterval(()=>{if(S.alarm==null)return;const d=new Date,m=d.getHours()*60+d.getMinutes();if(m==S.alarm){S.alarm=null;fluester(String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))}},4000);
// Zustand über ein Seiten-Update retten
const start=d=>{if(d&&d.S)Object.assign(S,d.S);zeigGans();if(S.open)auf(S.open)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
}
function zeigGans(){$('#hgans').innerHTML=GANS;$('#hgans').hidden=!S.gans}
