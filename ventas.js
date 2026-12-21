function preview(){
  const p=db.p.find(x=>x.id===$('vp').value);
  $('total').textContent=p?'Total: '+money(p.price*$('vq').value)+(esCombo(p)?' (combo: '+comboTexto(p)+'. Alcanza para '+disponibles(p)+')':' (quedan '+p.stock+')'):(db.p.some(x=>!x.off)?'':'Primero agrega productos en Ajustes.');
}
function pintarVentas(){
  if(!db.p.some(p=>p.id===$('vp').value))$('vp').value='';
  preview();
  const hoy=db.v.filter(v=>day(v.d)===day(Date.now())).reverse();
  $('tv').innerHTML=table(['Hora','Producto','Cant.','Total','Pago',''],hoy.map(v=>row([hora(v.d),esc(v.n),+v.q,money(v.q*v.price),esc(v.pay),btn('anular',v.id,'Anular')])),'Aún no hay ventas hoy.');
}
function buscarProducto(){
  const q=$('vb').value.trim().toLowerCase();
  return db.p.filter(p=>!p.off&&p.n.toLowerCase().includes(q));
}
function sugerir(){
  $('sug').innerHTML=buscarProducto().map(p=>'<button type="button" data-a="elegir" data-id="'+esc(p.id)+'">'+esc(p.n)+' - '+money(p.price)+' ('+(esCombo(p)?'combo':+p.stock)+')</button>').join('')||'No se encontró el producto.';
}
function elegir(id){
  const p=db.p.find(x=>x.id===id);if(!p)return;
  $('vp').value=id;$('vb').value=p.n;$('sug').innerHTML='';preview();
}
function ligarVentas(){
  $('fv').onsubmit=e=>{
    e.preventDefault();
    const p=db.p.find(x=>x.id===$('vp').value),q=+$('vq').value;
    if(!p)return alert('Elige un producto de la lista.');
    const venta={id:uid(),d:Date.now(),pid:p.id,n:p.n,q,price:p.price,cost:p.cost||0,pay:$('vm').value};
    if(esCombo(p)){
      for(const x of p.combo){
        const r=prod(x.pid),falta=x.q*q;
        if(!r||(+r.stock||0)<falta)return alert('No alcanza para el combo. Falta '+(r?r.n:'un producto')+': quedan '+(r?r.stock:0)+' y se necesitan '+falta+'.');
      }
      p.combo.forEach(x=>{prod(x.pid).stock-=x.q*q});
      venta.parts=p.combo.map(x=>({pid:x.pid,q:x.q*q}));
    }else{
      if(q>p.stock)return alert('Solo quedan '+p.stock+' de '+p.n);
      p.stock-=q;
    }
    db.v.push(venta);
    $('vq').value=1;$('vp').value=$('vb').value='';save();
  };
  $('vq').oninput=preview;
  $('vb').onfocus=sugerir;
  $('vb').oninput=()=>{$('vp').value='';preview();sugerir()};
  $('vb').onkeydown=e=>{
    if(e.key!=='Enter'||$('vp').value)return;
    e.preventDefault();
    const p=buscarProducto()[0];
    if(p){elegir(p.id);$('vq').select()}
  };
  $('ventas').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a]');if(!b)return;
    const {a,id}=b.dataset;
    if(a==='elegir')elegir(id);
    if(a==='anular'&&confirm('¿Anular esta venta?')){
      const v=db.v.find(x=>x.id===id),p=prod(v.pid);
      if(v.parts)v.parts.forEach(x=>{const r=prod(x.pid);if(r)r.stock+=+x.q});
      else if(p)p.stock+=v.q;
      db.v=db.v.filter(x=>x!==v);save();
    }
  });
}
