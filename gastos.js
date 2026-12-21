function pintarGastos(){
  const D=dia();
  if(!db.p.some(p=>p.id===$('sx').value))$('sx').value='';
  $('tgs').innerHTML=table(['Hora','Tipo','Monto',''],arr('g').filter(x=>day(x.d)===D).map(x=>row([hora(x.d),esc(x.c),money(x.m),btn('delg',x.id,'Borrar')])),'Sin gastos este día.');
  $('tss').innerHTML=table(['Hora','Producto','Cant.','Quién lo sacó',''],sacados().filter(x=>day(x.d)===D).map(x=>row([hora(x.d),esc(x.n),+x.q,esc(x.w),btn('dels',x.id,'Borrar')])),'No se sacó nada este día.');
  $('tns').innerHTML=table(['Hora','Nota',''],arr('n').filter(x=>day(x.d)===D).map(x=>'<tr><td>'+hora(x.d)+'</td><td style="white-space:normal">'+esc(x.t)+'</td><td>'+btn('deln',x.id,'Borrar')+'</td></tr>'),'Sin notas este día.');
}
function buscarSacar(){
  const q=$('sb').value.trim().toLowerCase();
  return db.p.filter(p=>!p.off&&!esCombo(p)&&p.n.toLowerCase().includes(q));
}
function sugerirSacar(){
  $('sgs').innerHTML=buscarSacar().map(p=>'<button type="button" data-a="elegirs" data-id="'+esc(p.id)+'">'+esc(p.n)+' ('+(+p.stock)+')</button>').join('')||'No se encontró el producto.';
}
function elegirSacar(id){
  const p=prod(id);if(!p)return;
  $('sx').value=id;$('sb').value=p.n;$('sgs').innerHTML='';$('sq').select();
}
function ligarGastos(){
  $('sb').onfocus=sugerirSacar;
  $('sb').oninput=()=>{$('sx').value='';sugerirSacar()};
  $('sb').onkeydown=e=>{
    if(e.key!=='Enter'||$('sx').value)return;
    e.preventDefault();
    const p=buscarSacar()[0];if(p)elegirSacar(p.id);
  };
  $('fg').onsubmit=e=>{
    e.preventDefault();
    lista('g').push({id:uid(),d:fechaReg(dia()),c:$('gk').value,m:+$('gm').value,pay:'Efectivo'});
    e.target.reset();save();
  };
  $('fs').onsubmit=e=>{
    e.preventDefault();
    const p=db.p.find(x=>x.id===$('sx').value),q=+$('sq').value;
    if(!p)return alert('Elige un producto de la lista.');
    if(q>p.stock)return alert('Solo quedan '+p.stock+' de '+p.n);
    p.stock-=q;
    lista('s').push({id:uid(),d:fechaReg(dia()),pid:p.id,n:p.n,q,w:$('sw').value.trim()});
    $('sq').value=1;$('sw').value=$('sb').value=$('sx').value='';save();
  };
  $('fn').onsubmit=e=>{
    e.preventDefault();
    lista('n').push({id:uid(),d:fechaReg(dia()),t:$('nt').value.trim()});
    e.target.reset();save();
  };
  $('gs').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a]');if(!b)return;
    const {a,id}=b.dataset;
    if(a==='elegirs')elegirSacar(id);
    if(a==='delg'&&confirm('¿Borrar este gasto?')){db.g=arr('g').filter(x=>x.id!==id);save()}
    if(a==='deln'&&confirm('¿Borrar esta nota?')){db.n=arr('n').filter(x=>x.id!==id);save()}
    if(a==='dels'&&confirm('¿Borrar? Los productos vuelven al stock.')){
      const x=sacados().find(s=>s.id===id);if(!x)return;
      const p=db.p.find(q=>q.id===x.pid);if(p)p.stock+=+x.q;
      db.s=arr('s').filter(s=>s.id!==id);db.m=arr('m').filter(s=>s.id!==id);save();
    }
  });
}
