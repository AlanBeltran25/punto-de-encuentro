let edit=null;
function pintarAjustes(){
  $('tpr').innerHTML=table(['N°','Producto','Precio',''],db.p.filter(p=>!p.off).map((p,i)=>row([i+1,esc(p.n),money(p.price),btn('editar',p.id,'Editar')+' '+btn('quitar',p.id,'Quitar')])),'Aún no hay productos.');
}
function restaurar(txt){
  try{
    const n=JSON.parse(txt);
    if(!Array.isArray(n.p)||!Array.isArray(n.v))throw 0;
    if(confirm('Esto reemplaza los datos de este equipo. ¿Continuar?')){db=n;ok=true;save();alert('Datos restaurados')}
  }catch(e){alert('El respaldo no es válido. Pégalo o elige el archivo completo.')}
}
function ligarAjustes(){
  $('fp').onsubmit=e=>{
    e.preventDefault();
    const n=$('pn').value.trim(),price=+$('pp').value;
    if(edit){
      const p=db.p.find(x=>x.id===edit);p.n=n;p.price=price;edit=null;
    }else{
      const id=uid(),h=$('ph').value===''?0:+$('ph').value;
      db.p.push({id,n,cost:0,price,stock:h,min:0});
      if(h)lista('e').push({id:uid(),d:fechaReg(diaAnt(day(Date.now()))),pid:id,q:h,a:1});
    }
    e.target.reset();$('bp').textContent='Agregar producto';save();
  };
  $('aj').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a]');if(!b)return;
    const p=db.p.find(x=>x.id===b.dataset.id);if(!p)return;
    if(b.dataset.a==='editar'){edit=p.id;$('pn').value=p.n;$('pp').value=p.price;$('ph').value='';$('bp').textContent='Guardar cambios';scrollTo(0,0)}
    if(b.dataset.a==='quitar'&&confirm('¿Quitar '+p.n+'? Su historial se conserva.')){p.off=true;if(edit===p.id){edit=null;$('fp').reset();$('bp').textContent='Agregar producto'}save()}
  });
  $('copiar').onclick=()=>{$('bk').select();copiar($('bk').value,'Respaldo copiado')};
  $('restaurar').onclick=()=>restaurar($('bk').value);
  $('descargar').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
    a.download='respaldo-'+day(Date.now())+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('archivo').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    const t=await f.text();e.target.value='';restaurar(t);
  };
}
