function showTab(t){
  document.querySelectorAll('main > section,nav button').forEach(x=>x.classList.toggle('on',x.id===t||x.dataset.t===t));
  $('lfd').style.display=(t==='pl'||t==='gs')?'':'none';
}
function render(){
  memo={};
  pintarVentas();pintarPlanilla();pintarGastos();pintarAjustes();refrescar();
}
$('fd').value=day(Date.now());
$('fd').onchange=()=>render();
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)showTab(b.dataset.t)};
ligarVentas();ligarPlanilla();ligarGastos();ligarAjustes();
showTab('ventas');
render();
