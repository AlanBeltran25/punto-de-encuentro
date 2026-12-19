const KEY='puntoEncuentro',CORTE=6;
let db={p:[],v:[]},ok=true,memo={};
try{const s=localStorage.getItem(KEY);if(s)db=JSON.parse(s)}catch(e){ok=false;alert('No se pudieron leer los datos guardados. No se guardará nada para no borrarlos.')}
const $=id=>document.getElementById(id);
const money=n=>'Bs '+(Math.round(n*100)/100).toLocaleString('es-BO',{maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=d=>{const x=new Date(+d-CORTE*3600000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const row=c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const table=(head,rows,vacio)=>'<tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+(rows.join('')||'<tr><td colspan="'+head.length+'">'+vacio+'</td></tr>');
const btn=(a,id,t)=>'<button type="button" data-a="'+a+'" data-id="'+esc(id)+'">'+t+'</button>';
const fecha=d=>d.split('-').reverse().join('/');
const hora=t=>new Date(t).toLocaleTimeString('es-BO',{hour:'2-digit',minute:'2-digit'});
const dia=()=>$('fd').value||day(Date.now());
const fechaReg=d=>d===day(Date.now())?Date.now():new Date(d+'T12:00:00').getTime();
const diaAnt=d=>day(new Date(d+'T12:00:00').getTime()-86400000);
const arr=k=>db[k]||[];
const lista=k=>db[k]||(db[k]=[]);
const sacados=()=>arr('s').concat(arr('m').map(m=>({id:m.id,d:m.d,pid:m.pid,n:m.n,q:m.q,w:m.t||'Merma'})));

function save(completo){
  memo={};
  if(ok)try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('No se pudo guardar. Haz un respaldo ahora.')}
  if(completo===false)refrescar();else render();
}
/* Planilla de un producto en un día: todo se deriva de las ventas, los sacados,
   las entradas y el stock actual, así nunca se escribe lo mismo dos veces. */
function calc(pid,D){
  const k=pid+'|'+D;
  if(memo[k])return memo[k];
  const p=db.p.find(x=>x.id===pid)||{stock:0,price:0};
  let ven=0,tot=0,vd=0,sac=0,sd=0,ing=0,aj=0,ed=0;
  db.v.forEach(v=>{if(v.pid!==pid)return;const d=day(v.d);if(d>=D)vd+=+v.q;if(d===D){ven+=+v.q;tot+=v.q*v.price}});
  sacados().forEach(s=>{if(s.pid!==pid)return;const d=day(s.d);if(d>=D)sd+=+s.q;if(d===D)sac+=+s.q});
  arr('e').forEach(e=>{if(e.pid!==pid)return;const d=day(e.d);if(d>=D)ed+=+e.q;if(d===D){if(e.a)aj+=+e.q;else ing+=+e.q}});
  const ant=(+p.stock||0)+vd+sd-ed;
  return memo[k]={ant,ing,aj,total:ant+ing+aj,ven,sac,tot,saldo:ant+ing+aj-ven-sac,price:+p.price||0};
}
function totales(D){
  const vs=db.v.filter(v=>day(v.d)===D),gt=sum(arr('g').filter(g=>day(g.d)===D),g=>+g.m);
  const vendido=sum(vs,v=>v.q*v.price),qr=sum(vs.filter(v=>v.pay==='QR'),v=>v.q*v.price),ef=vendido-qr,c=(db.c||{})[D];
  return {vendido,ef,qr,gt,caja:ef-gt,menosg:vendido-gt,ct:c?+c.contado:undefined};
}
function diasActivos(){
  const k=new Set();
  db.v.forEach(x=>k.add(day(x.d)));
  arr('g').concat(arr('n'),sacados(),arr('e').filter(e=>!e.a)).forEach(x=>k.add(day(x.d)));
  Object.keys(db.c||{}).forEach(d=>k.add(d));
  return [...k].sort().reverse();
}
function estado(t){
  if(t.ct===undefined)return 'Sin cerrar';
  const dif=Math.round((t.ct-t.caja)*100)/100;
  if(!dif)return 'Cuadra';
  return '<span class="low">'+(dif>0?'Sobra ':'Falta ')+money(Math.abs(dif))+'</span>';
}
