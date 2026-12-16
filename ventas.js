function preview(){
  const p=db.p.find(x=>x.id===$('vp').value);
  $('total').textContent=p?'Total: '+money(p.price*$('vq').value)+' (quedan '+p.stock+')':(db.p.length?'':'Primero agrega productos en Inventario.');
}
function pintarVentas(){
  if(!db.p.some(p=>p.id===$('vp').value))$('vp').value='';
  preview();
  const hoy=db.v.filter(v=>day(v.d)===day(Date.now())).reverse();
  $('tv').innerHTML=table(['Hora','Producto','Cant.','Total','Pago',''],hoy.map(v=>row([new Date(v.d).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'}),esc(v.n),+v.q,money(v.q*v.price),esc(v.pay),btn('anular',v.id,'Anular')])),'Aún no hay ventas hoy.');
}
$('fv').onsubmit=e=>{
  e.preventDefault();
  const p=db.p.find(x=>x.id===$('vp').value),q=+$('vq').value;
  if(!p)return alert('Elige un producto de la lista.');
  if(q>p.stock)return alert('Solo quedan '+p.stock+' de '+p.n);
  p.stock-=q;
  db.v.push({id:uid(),d:Date.now(),pid:p.id,n:p.n,q,price:p.price,cost:p.cost,pay:$('vm').value});
  $('vq').value=1;$('vp').value=$('vb').value='';save();
};
function buscarProducto(){
  const q=$('vb').value.trim().toLowerCase();
  return db.p.filter(p=>p.n.toLowerCase().includes(q));
}
function sugerir(){
  $('sug').innerHTML=buscarProducto().map(p=>'<button type="button" data-a="elegir" data-id="'+esc(p.id)+'">'+esc(p.n)+' - '+money(p.price)+' ('+(+p.stock)+')</button>').join('')||'No se encontró el producto.';
}
function elegir(id){
  const p=db.p.find(x=>x.id===id);if(!p)return;
  $('vp').value=id;$('vb').value=p.n;$('sug').innerHTML='';preview();
}
function accionVentas(a,id){
  if(a==='elegir')elegir(id);
  if(a==='anular'&&confirm('¿Anular esta venta?')){
    const v=db.v.find(x=>x.id===id),p=db.p.find(x=>x.id===v.pid);
    if(p)p.stock+=v.q;db.v=db.v.filter(x=>x!==v);save();
  }
}
