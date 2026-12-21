let edit=null,partes=[];
function pintarAjustes(){
  $('tpr').innerHTML=table(['N°','Producto','Precio',''],db.p.filter(p=>!p.off).map((p,i)=>row([i+1,esc(p.n)+(esCombo(p)?' <small>(combo: '+esc(comboTexto(p))+')</small>':''),money(p.price),btn('editar',p.id,'Editar')+' '+btn('quitar',p.id,'Quitar')])),'Aún no hay productos.');
  pintarPartes();
}
function pintarPartes(){
  const sel=$('pcs').value;
  $('pcl').innerHTML=partes.map((x,i)=>'<div>'+x.q+' × '+esc((prod(x.pid)||{n:'?'}).n)+' '+btn('qparte',i,'Quitar')+'</div>').join('');
  $('pcs').innerHTML=db.p.filter(p=>!p.off&&!esCombo(p)&&p.id!==edit).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.n)+'</option>').join('');
  if(db.p.some(p=>p.id===sel))$('pcs').value=sel;
}
function limpiarProducto(){
  edit=null;partes=[];$('fp').reset();
  $('pcx').hidden=true;$('pcb').disabled=false;$('lph').hidden=false;
  $('bp').textContent='Agregar producto';pintarPartes();
}
function restaurar(txt){
  try{
    const n=JSON.parse(txt);
    if(!Array.isArray(n.p)||!Array.isArray(n.v))throw 0;
    if(confirm('Esto reemplaza los datos de este equipo. ¿Continuar?')){db=n;ok=true;save();alert('Datos restaurados')}
  }catch(e){alert('El respaldo no es válido. Pégalo o elige el archivo completo.')}
}
function ligarAjustes(){
  $('bnp').onclick=()=>{
    if(!$('bx').hidden&&!edit){$('bx').hidden=true;return}
    limpiarProducto();$('bx').hidden=false;$('pn').focus();
  };
  $('bpc').onclick=()=>{limpiarProducto();$('bx').hidden=true};
  $('pcb').onchange=()=>{
    $('pcx').hidden=!$('pcb').checked;$('lph').hidden=$('pcb').checked;
    $('bp').textContent=$('pcb').checked?'Guardar combo':'Agregar producto';
  };
  $('pcq').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('pca').click()}};
  $('pca').onclick=()=>{
    const pid=$('pcs').value,q=+$('pcq').value;
    if(!pid||!(q>=1))return alert('Elige un producto y una cantidad.');
    const x=partes.find(y=>y.pid===pid);
    if(x)x.q+=q;else partes.push({pid,q});
    $('pcq').value=1;pintarPartes();
  };
  $('fp').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a="qparte"]');if(!b)return;
    partes.splice(+b.dataset.id,1);pintarPartes();
  });
  $('fp').onsubmit=e=>{
    e.preventDefault();
    const n=$('pn').value.trim(),price=+$('pp').value,combo=$('pcb').checked;
    if(combo&&!partes.length)return alert('Primero agrega los productos del combo con el botón + Agregar al combo.');
    if(combo&&partes.length===1&&!confirm('Este combo tiene solo 1 producto ('+(prod(partes[0].pid)||{n:'?'}).n+'). ¿Guardarlo así? Toca Cancelar si falta agregar otro.'))return;
    if(edit){
      const p=prod(edit);p.n=n;p.price=price;
      if(combo)p.combo=partes.map(x=>({pid:x.pid,q:x.q}));
    }else{
      const id=uid(),h=$('ph').value===''?0:+$('ph').value;
      if(combo)db.p.push({id,n,cost:0,price,stock:0,min:0,combo:partes.map(x=>({pid:x.pid,q:x.q}))});
      else{
        db.p.push({id,n,cost:0,price,stock:h,min:0});
        if(h)lista('e').push({id:uid(),d:fechaReg(diaAnt(day(Date.now()))),pid:id,q:h,a:1});
      }
    }
    limpiarProducto();$('bx').hidden=true;save();
  };
  $('aj').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a]');if(!b)return;
    const p=prod(b.dataset.id);if(!p)return;
    if(b.dataset.a==='editar'){
      limpiarProducto();edit=p.id;
      showTab('pl');$('bx').hidden=false;
      $('pn').value=p.n;$('pp').value=p.price;$('lph').hidden=true;
      $('pcb').checked=esCombo(p);$('pcb').disabled=true;$('pcx').hidden=!esCombo(p);
      partes=esCombo(p)?p.combo.map(x=>({pid:x.pid,q:x.q})):[];
      $('bp').textContent=esCombo(p)?'Guardar combo':'Guardar cambios';pintarPartes();
      $('fp').scrollIntoView();
    }
    if(b.dataset.a==='quitar'&&confirm('¿Quitar '+p.n+'? Su historial se conserva.')){
      p.off=true;if(edit===p.id){limpiarProducto();$('bx').hidden=true}save();
    }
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
