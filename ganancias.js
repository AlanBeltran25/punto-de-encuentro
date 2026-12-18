$('gan').insertAdjacentHTML('beforeend','<h2>Cierre de caja por día</h2><div class="scroll"><table id="td"></table></div><h2>Resumen por mes</h2><div class="scroll"><table id="tm"></table></div>');
document.querySelector('nav button[data-t="res"]').insertAdjacentHTML('beforebegin','<button data-t="resumen">Resumen</button><button data-t="gastos">Gastos</button>');
document.querySelector('main').insertAdjacentHTML('beforeend',
'<section id="resumen"><form><label>Día<input type="date" id="rd"></label><button type="button" class="go" id="rc">Copiar resumen</button></form><div class="scroll"><table id="tr"></table></div><div class="stats" id="rs"></div></section>'+
'<section id="gastos"><label>Día<input type="date" id="gd"></label>'+
'<h2>Gasto</h2><form id="fg"><label class="ancho">Concepto<input id="gc" placeholder="Sueldo, cena..." required></label><div class="ancho"><button type="button" data-a="chip" data-id="Sueldo">Sueldo</button> <button type="button" data-a="chip" data-id="Cena">Cena</button></div><label>Monto (Bs)<input id="gmo" type="number" min="0.01" step="any" required></label><label>Pagado con<select id="gp"><option>Efectivo</option><option>QR</option></select></label><button class="go">Guardar gasto</button></form><div class="scroll"><table id="tgs"></table></div>'+
'<h2>Merma (rota, vencida, regalo)</h2><form id="fm"><label class="ancho">Producto<select id="mp"></select></label><label>Cantidad<input id="mq" type="number" min="1" step="1" value="1" required></label><label>Motivo<input id="mt" value="Botella rota" required></label><button class="go">Guardar merma</button></form><div class="scroll"><table id="tms"></table></div>'+
'<h2>Notas del día</h2><form id="fn"><label class="ancho">Qué pasó<textarea id="nt" required></textarea></label><button class="go">Guardar nota</button></form><div class="scroll"><table id="tns"></table></div></section>');

const fecha=d=>d.split('-').reverse().join('/');
const hora=t=>new Date(t).toLocaleTimeString('es-BO',{hour:'2-digit',minute:'2-digit'});
const dEnt=()=>db.e||[],dGas=()=>db.g||[],dMer=()=>db.m||[],dNot=()=>db.n||[];
function ventasResumen(lista){
  return {
    ef:sum(lista.filter(v=>v.pay!=='QR'),v=>v.q*v.price),
    qr:sum(lista.filter(v=>v.pay==='QR'),v=>v.q*v.price),
    total:sum(lista,v=>v.q*v.price),
    gan:sum(lista,v=>v.q*(v.price-v.cost))
  };
}
function totales(f){
  const gs=dGas().filter(x=>f(day(x.d))),x=ventasResumen(db.v.filter(v=>f(day(v.d))));
  x.gt=sum(gs,g=>g.m);
  x.ge=sum(gs.filter(g=>g.pay==='Efectivo'),g=>g.m);
  x.mer=sum(dMer().filter(m=>f(day(m.d))),m=>m.q*m.costo);
  x.neta=x.gan-x.gt-x.mer;
  x.caja=x.ef-x.ge;
  return x;
}
function agrupar(largo){
  const k=new Set();
  [db.v,dGas(),dMer()].forEach(l=>l.forEach(x=>k.add(day(x.d).slice(0,largo))));
  return [...k].sort().reverse().map(c=>[c,totales(d=>d.slice(0,largo)===c)]);
}
function estadoCaja(d,caja){
  const c=(db.c||{})[d];
  if(!c)return 'Sin cerrar';
  const dif=Math.round((c.contado-caja)*100)/100;
  if(!dif)return 'Cuadra';
  return '<span class="low">'+(dif>0?'Sobra ':'Falta ')+money(Math.abs(dif))+'</span>';
}
const delBtn=(a,id)=>btn(a,id,'Borrar');
const fechaReg=d=>d===day(Date.now())?Date.now():new Date(d+'T12:00:00').getTime();

function pintarGanancias(){
  pintarResumen();pintarGastos();
  const f=d=>d>=$('d1').value&&d<=$('d2').value;
  const r=db.v.filter(v=>f(day(v.d))),t=totales(f);
  $('st').innerHTML=[['Vendido',t.total],['Efectivo',t.ef],['QR',t.qr],['Ganancia de ventas',t.gan],['Gastos',t.gt],['Mermas',t.mer],['Ganancia neta',t.neta],['Inventario (a costo)',sum(db.p,p=>p.stock*p.cost)]].map(x=>'<div>'+x[0]+'<b>'+money(x[1])+'</b></div>').join('');
  $('tg').innerHTML=table(['Fecha','Producto','Cant.','Pago','Vendido','Ganancia'],r.slice().reverse().map(v=>row([fecha(day(v.d)),esc(v.n),+v.q,esc(v.pay),money(v.q*v.price),money(v.q*(v.price-v.cost))])),'No hay ventas en estas fechas.');
  $('td').innerHTML=table(['Día','Vendido','Efectivo','QR','Gastos','Ganancia neta','Caja',''],agrupar(10).map(([d,x])=>row([fecha(d),money(x.total),money(x.ef),money(x.qr),money(x.gt),money(x.neta),estadoCaja(d,x.caja),btn('ver',d,'Ver')+' '+btn('cerrar',d,'Cerrar caja')])),'Aún no hay ventas.');
  $('tm').innerHTML=table(['Mes','Vendido','Efectivo','QR','Gastos','Ganancia neta',''],agrupar(7).map(([m,x])=>row([fecha(m),money(x.total),money(x.ef),money(x.qr),money(x.gt),money(x.neta),btn('vermes',m,'Ver')])),'Aún no hay ventas.');
}

function datosResumen(){
  const d=$('rd').value||day(Date.now());
  const filas=db.p.map(p=>{
    const mias=db.v.filter(v=>v.pid===p.id),ms=dMer().filter(m=>m.pid===p.id),es=dEnt().filter(x=>x.pid===p.id);
    const ven=sum(mias.filter(v=>day(v.d)===d),v=>+v.q),mer=sum(ms.filter(m=>day(m.d)===d),m=>+m.q),eh=sum(es.filter(x=>day(x.d)===d),x=>x.q);
    const ini=p.stock+sum(mias.filter(v=>day(v.d)>=d),v=>+v.q)+sum(ms.filter(m=>day(m.d)>=d),m=>+m.q)-sum(es.filter(x=>day(x.d)>=d),x=>x.q);
    return {n:p.n,ini,eh,price:p.price,ven,mer,saldo:ini+eh-ven-mer,tot:sum(mias.filter(v=>day(v.d)===d),v=>v.q*v.price)};
  });
  return {d,filas,t:totales(x=>x===d)};
}
function pintarResumen(){
  const {filas,t}=datosResumen();
  $('tr').innerHTML=table(['Producto','Día anterior','Hoy llegó','Precio','Ventas','Merma','Saldo','Total'],filas.map(f=>row([esc(f.n),f.ini,f.eh||'-',money(f.price),f.ven||'-',f.mer||'-','<span class="'+(f.saldo<0?'low':'')+'">'+f.saldo+'</span>',f.tot?money(f.tot):'-'])),'Agrega productos en Inventario.');
  $('rs').innerHTML=[['Total vendido',t.total],['Efectivo',t.ef],['QR',t.qr],['Gastos',t.gt],['Efectivo que debe haber',t.caja],['Ganancia neta',t.neta]].map(x=>'<div>'+x[0]+'<b>'+money(x[1])+'</b></div>').join('');
}

function pintarGastos(){
  const d=$('gd').value||day(Date.now()),sel=$('mp').value;
  $('mp').innerHTML=db.p.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.n)+' ('+(+p.stock)+')</option>').join('');
  if(db.p.some(p=>p.id===sel))$('mp').value=sel;
  const g=dGas().filter(x=>day(x.d)===d),m=dMer().filter(x=>day(x.d)===d),n=dNot().filter(x=>day(x.d)===d);
  $('tgs').innerHTML=table(['Hora','Concepto','Pago','Monto',''],g.map(x=>row([hora(x.d),esc(x.c),esc(x.pay),money(x.m),delBtn('delg',x.id)])),'Sin gastos este día.');
  $('tms').innerHTML=table(['Hora','Producto','Cant.','Motivo','Pérdida',''],m.map(x=>row([hora(x.d),esc(x.n),+x.q,esc(x.t),money(x.q*x.costo),delBtn('delm',x.id)])),'Sin mermas este día.');
  $('tns').innerHTML=table(['Hora','Nota',''],n.map(x=>'<tr><td>'+hora(x.d)+'</td><td style="white-space:normal">'+esc(x.t)+'</td><td>'+delBtn('deln',x.id)+'</td></tr>'),'Sin notas este día.');
}

$('rd').value=$('gd').value=day(Date.now());
$('rd').onchange=$('gd').onchange=()=>render();
$('fg').onsubmit=e=>{
  e.preventDefault();
  (db.g=db.g||[]).push({id:uid(),d:fechaReg($('gd').value),c:$('gc').value.trim(),m:+$('gmo').value,pay:$('gp').value});
  e.target.reset();save();
};
$('fm').onsubmit=e=>{
  e.preventDefault();
  const p=db.p.find(x=>x.id===$('mp').value),q=+$('mq').value;
  if(!p)return alert('Elige un producto.');
  if(q>p.stock)return alert('Solo quedan '+p.stock+' de '+p.n);
  p.stock-=q;
  (db.m=db.m||[]).push({id:uid(),d:fechaReg($('gd').value),pid:p.id,n:p.n,q,costo:p.cost,t:$('mt').value.trim()});
  $('mq').value=1;save();
};
$('fn').onsubmit=e=>{
  e.preventDefault();
  (db.n=db.n||[]).push({id:uid(),d:fechaReg($('gd').value),t:$('nt').value.trim()});
  e.target.reset();save();
};
$('gastos').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {a,id}=b.dataset;
  if(a==='chip'){$('gc').value=id;$('gmo').focus()}
  if(a==='delg'&&confirm('¿Borrar este gasto?')){db.g=db.g.filter(x=>x.id!==id);save()}
  if(a==='deln'&&confirm('¿Borrar esta nota?')){db.n=db.n.filter(x=>x.id!==id);save()}
  if(a==='delm'&&confirm('¿Borrar esta merma? Se devuelve al stock.')){
    const m=db.m.find(x=>x.id===id),p=db.p.find(x=>x.id===m.pid);
    if(p)p.stock+=m.q;db.m=db.m.filter(x=>x!==m);save();
  }
});
$('gan').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {a,id}=b.dataset;
  if(a==='ver'||a==='vermes'){
    $('d1').value=a==='ver'?id:id+'-01';
    $('d2').value=a==='ver'?id:day(new Date(+id.slice(0,4),+id.slice(5),0,12));
    render();$('st').scrollIntoView();
  }
  if(a==='cerrar'){
    const t=totales(d=>d===id);
    const texto=prompt('Cierre del '+fecha(id)+'\nEfectivo de ventas: '+money(t.ef)+'\nGastos pagados en efectivo: '+money(t.ge)+'\nDebe haber: '+money(t.caja)+'\n¿Cuánto efectivo contaste? (sin el cambio inicial)');
    if(texto===null||!texto.trim())return;
    const contado=Number(texto.replace(',','.'));
    if(!(contado>=0))return alert('Escribe solo un número.');
    db.c=db.c||{};db.c[id]={contado};save();
  }
});
$('rc').onclick=()=>{
  const {d,filas,t}=datosResumen();
  const gs=dGas().filter(x=>day(x.d)===d),ms=dMer().filter(x=>day(x.d)===d),ns=dNot().filter(x=>day(x.d)===d);
  const txt='RESUMEN DEL '+fecha(d)+'\n\n'+filas.map(f=>f.n+': había '+f.ini+(f.eh?', llegaron '+f.eh:'')+', vendidas '+f.ven+(f.mer?', merma '+f.mer:'')+', quedan '+f.saldo).join('\n')
    +'\n\nTotal vendido: '+money(t.total)+'\nEfectivo: '+money(t.ef)+'\nQR: '+money(t.qr)
    +'\nGastos: '+money(t.gt)+(gs.length?'\n'+gs.map(x=>'- '+x.c+': '+money(x.m)+' ('+x.pay+')').join('\n'):'')
    +'\nEfectivo que debe haber: '+money(t.caja)
    +(ms.length?'\n\nMermas:\n'+ms.map(x=>'- '+x.q+' '+x.n+': '+x.t).join('\n'):'')
    +(ns.length?'\n\nNotas:\n'+ns.map(x=>'- '+x.t).join('\n'):'');
  const fin=()=>alert('Resumen copiado. Pégalo en WhatsApp.');
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(fin,()=>alert('No se pudo copiar.'));
  else{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();fin()}
};
