$('gan').insertAdjacentHTML('beforeend','<h2>Cierre de caja por día</h2><div class="scroll"><table id="td"></table></div><h2>Resumen por mes</h2><div class="scroll"><table id="tm"></table></div>');

const fecha=d=>d.split('-').reverse().join('/');
function resumen(lista){
  return {
    ef:sum(lista.filter(v=>v.pay!=='QR'),v=>v.q*v.price),
    qr:sum(lista.filter(v=>v.pay==='QR'),v=>v.q*v.price),
    total:sum(lista,v=>v.q*v.price),
    gan:sum(lista,v=>v.q*(v.price-v.cost))
  };
}
function agrupar(largo){
  const g={};
  db.v.forEach(v=>{const k=day(v.d).slice(0,largo);(g[k]=g[k]||[]).push(v)});
  return Object.keys(g).sort().reverse().map(k=>[k,resumen(g[k])]);
}
function estadoCaja(d,efectivo){
  const c=(db.c||{})[d];
  if(!c)return 'Sin cerrar';
  const dif=Math.round((c.contado-efectivo)*100)/100;
  if(!dif)return 'Cuadra';
  return '<span class="low">'+(dif>0?'Sobra ':'Falta ')+money(Math.abs(dif))+'</span>';
}
function pintarGanancias(){
  const r=db.v.filter(v=>day(v.d)>=$('d1').value&&day(v.d)<=$('d2').value),t=resumen(r);
  $('st').innerHTML=[['Vendido',t.total],['Efectivo',t.ef],['QR',t.qr],['Ganancia',t.gan],['Inventario (a costo)',sum(db.p,p=>p.stock*p.cost)]].map(x=>'<div>'+x[0]+'<b>'+money(x[1])+'</b></div>').join('');
  $('tg').innerHTML=table(['Fecha','Producto','Cant.','Pago','Vendido','Ganancia'],r.slice().reverse().map(v=>row([fecha(day(v.d)),esc(v.n),+v.q,esc(v.pay),money(v.q*v.price),money(v.q*(v.price-v.cost))])),'No hay ventas en estas fechas.');
  $('td').innerHTML=table(['Día','Efectivo','QR','Total','Ganancia','Caja',''],agrupar(10).map(([d,x])=>row([fecha(d),money(x.ef),money(x.qr),money(x.total),money(x.gan),estadoCaja(d,x.ef),btn('ver',d,'Ver')+' '+btn('cerrar',d,'Cerrar caja')])),'Aún no hay ventas.');
  $('tm').innerHTML=table(['Mes','Efectivo','QR','Total','Ganancia',''],agrupar(7).map(([m,x])=>row([fecha(m),money(x.ef),money(x.qr),money(x.total),money(x.gan),btn('vermes',m,'Ver')])),'Aún no hay ventas.');
}
$('gan').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {a,id}=b.dataset;
  if(a==='ver'||a==='vermes'){
    $('d1').value=a==='ver'?id:id+'-01';
    $('d2').value=a==='ver'?id:day(new Date(+id.slice(0,4),+id.slice(5),0));
    render();$('st').scrollIntoView();
  }
  if(a==='cerrar'){
    const esperado=resumen(db.v.filter(v=>day(v.d)===id)).ef;
    const texto=prompt('Cierre del '+fecha(id)+'\nEfectivo según ventas: '+money(esperado)+'\n¿Cuánto efectivo contaste? (sin el cambio inicial)');
    if(texto===null||!texto.trim())return;
    const contado=Number(texto.replace(',','.'));
    if(!(contado>=0))return alert('Escribe solo un número.');
    db.c=db.c||{};db.c[id]={contado};save();
  }
});
