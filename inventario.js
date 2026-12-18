function pintarInventario(){
  const q=$('buscar').value.toLowerCase();
  $('ti').innerHTML=table(['Producto','Compra','Venta','Stock',''],db.p.filter(p=>p.n.toLowerCase().includes(q)).map(p=>row([esc(p.n),money(p.cost),money(p.price),'<span class="'+(p.stock<=p.min?'low':'')+'">'+(+p.stock)+(p.stock<=p.min?' (poco)':'')+'</span>',btn('entrada',p.id,'+ Entrada')+' '+btn('editar',p.id,'Editar')+' '+btn('borrar',p.id,'Borrar')])),'No hay productos para mostrar.');
}
$('fp').onsubmit=e=>{
  e.preventDefault();
  const p={id:edit||uid(),n:$('pn').value.trim(),cost:+$('pc').value,price:+$('pv').value,stock:+$('ps').value,min:+$('pm').value};
  const i=db.p.findIndex(x=>x.id===p.id);
  const antes=i<0?0:db.p[i].stock;
  if(i<0)db.p.push(p);else db.p[i]=p;
  if(p.stock!==antes)(db.e=db.e||[]).push({d:Date.now(),pid:p.id,q:p.stock-antes});
  edit=null;e.target.reset();$('bp').textContent='Guardar producto';save();
};
function accionInventario(a,id){
  const p=db.p.find(x=>x.id===id);
  if(a==='entrada'){const n=Number(prompt('¿Cuántas unidades llegaron de '+p.n+'?'));if(Number.isInteger(n)&&n>0){p.stock+=n;(db.e=db.e||[]).push({d:Date.now(),pid:p.id,q:n});save()}}
  if(a==='editar'){edit=id;$('pn').value=p.n;$('pc').value=p.cost;$('pv').value=p.price;$('ps').value=p.stock;$('pm').value=p.min;$('bp').textContent='Guardar cambios';scrollTo(0,0)}
  if(a==='borrar'&&confirm('¿Borrar '+p.n+'?')){db.p=db.p.filter(x=>x!==p);if(edit===id){edit=null;$('fp').reset()}save()}
}
