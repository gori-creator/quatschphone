{
let cur=null;
const zu=()=>{cur&&cur.done();cur=null;S.open=null;$('#app').hidden=true;$('#home').hidden=false;$('#body').innerHTML=''};
const auf=id=>{const a=APPS.find(x=>x.id==id);if(!a)return zu();cur&&cur.done();S.open=id;$('#home').hidden=true;$('#app').hidden=false;$('#app').style.setProperty('--a',a.col);$('#aname').textContent=a.name;$('#body').innerHTML='';cur=makeCtx($('#body'));a.mount(cur)};
$('#grid').innerHTML=APPS.map(a=>`<button data-id="${a.id}"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${a.col}"/>${a.icon}</svg>${a.name}</button>`).join('');
$('#grid').onclick=e=>{const b=e.target.closest('button');if(b){tone(520,.07);auf(b.dataset.id)}};
$('#back').onclick=zu;
const T=['18 Apps. Keine hilft.','Update verfügbar. Es macht nichts besser.','Du hast 0 neue Gründe.','Speicher voll mit Schafen.','Heute schon gelegen?'],U=['kurz nach vielleicht','viertel vor gleich','fast eben','halb irgendwas','Dienstag-ish'],B=['Akku: satt','Akku: 104 %','Akku: beleidigt','Akku: träumt'];
setInterval(()=>{$('#tipp').textContent=pick(T);$('#uhr').textContent=pick(U);$('#akku').textContent=pick(B)},9000);
setInterval(()=>{if(S.alarm==null)return;const d=new Date,m=d.getHours()*60+d.getMinutes();if(m==S.alarm){S.alarm=null;fluester(String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))}},4000);
// Zustand über ein Seiten-Update retten
const start=d=>{if(d&&d.S)Object.assign(S,d.S);zeigGans();if(S.open)auf(S.open)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
}
function zeigGans(){$('#hgans').innerHTML=GANS;$('#hgans').hidden=!S.gans}
