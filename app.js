function render(){
  pintarVentas();pintarInventario();pintarGanancias();
  $('bk').value=JSON.stringify(db);
}
document.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {t,a,id}=b.dataset;
  if(t){document.querySelectorAll('section,nav button').forEach(x=>x.classList.toggle('on',x.id===t||x===b));return}
  accionVentas(a,id);accionInventario(a,id);
};
$('copiar').onclick=()=>{$('bk').select();document.execCommand('copy');alert('Respaldo copiado')};
$('restaurar').onclick=()=>{
  try{const n=JSON.parse($('bk').value);if(!Array.isArray(n.p)||!Array.isArray(n.v))throw 0;
    if(confirm('Esto reemplaza los datos de este equipo. ¿Continuar?')){db=n;ok=true;save();alert('Datos restaurados')}
  }catch(e){alert('El respaldo no es válido. Pégalo completo.')}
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
$('buscar').oninput=$('d1').onchange=$('d2').onchange=render;
$('d1').value=$('d2').value=day(Date.now());
render();

$('descargar').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
  a.download='respaldo-'+day(Date.now())+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('archivo').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('bk').value=await f.text();
  e.target.value='';
  $('restaurar').click();
};
