function pintarPlanilla(){
  const D=dia();
  const inp=(pid,f,v)=>'<input class="n" type="number" inputmode="decimal" step="any" data-p="'+pid+'" data-f="'+f+'" value="'+v+'">';
  const act=p=>{const c=calc(p.id,D);return c.ven||c.sac||c.ing||c.aj||c.enc};
  const vis=db.p.filter(p=>(!p.off||act(p))&&!esCombo(p)).concat(db.p.filter(p=>(!p.off||act(p))&&esCombo(p)));
  const filas=vis.map((p,i)=>{
    const c=calc(p.id,D);
    if(esCombo(p))return '<tr data-p="'+p.id+'" class="combo"><td>'+(i+1)+'</td><td>'+esc(p.n)+' <small>(combo)</small></td><td>-</td><td>-</td><td>-</td><td class="pr"></td><td class="v"></td><td>-</td><td>-</td><td>-</td><td class="m"></td></tr>';
    return '<tr data-p="'+p.id+'"><td>'+(i+1)+'</td><td>'+esc(p.n)+'</td><td>'+inp(p.id,'ant',c.ant)+'</td><td>'+inp(p.id,'ing',c.ing||'')+'</td><td class="t"></td><td class="pr"></td><td class="v"></td><td class="ec"></td><td class="sc"></td><td class="s"></td><td class="m"></td></tr>';
  });
  $('tp').innerHTML=table(['N°','Producto','Día ant.','Ingreso','Total','Precio','Ventas','En combos','Sacados','Saldo','Total Bs'],filas,'Agrega productos con el botón + Producto.');
  $('ct').value=(db.c&&db.c[D])?db.c[D].contado:'';
}
function refrescar(){
  const D=dia(),foco=document.activeElement;
  db.p.forEach(p=>{
    const tr=document.querySelector('#tp tr[data-p="'+p.id+'"]');if(!tr)return;
    const c=calc(p.id,D),q=s=>tr.querySelector(s);
    q('.pr').textContent=money(c.price);
    q('.v').textContent=c.ven||'-';
    q('.m').textContent=c.ven?money(c.tot):'-';
    if(tr.classList.contains('combo'))return;
    q('.t').textContent=c.total;
    q('.ec').textContent=c.enc||'-';
    q('.sc').textContent=c.sac||'-';
    q('.s').innerHTML='<b class="'+(c.saldo<0?'low':'')+'">'+c.saldo+'</b>';
    const a=q('input[data-f=ant]'),g=q('input[data-f=ing]');
    if(a!==foco)a.value=c.ant;
    if(g!==foco)g.value=c.ing||'';
  });
  const t=totales(D);
  $('sp').innerHTML=[['Total vendido',t.vendido],['Efectivo',t.ef],['QR',t.qr],['Gastos',t.gt],['Efectivo que debe haber',t.caja],['Total menos gastos',t.menosg]].map(x=>'<div>'+x[0]+'<b>'+money(x[1])+'</b></div>').join('');
  $('ce').innerHTML=t.ct===undefined?'Caja sin cerrar. Debe haber '+money(t.caja)+' en efectivo.':'Caja: '+estado(t)+' (contado '+money(t.ct)+', debía haber '+money(t.caja)+').';
  pintarHistorial();
  $('bk').value=JSON.stringify(db);
}
function pintarHistorial(){
  const dias=diasActivos().map(d=>[d,totales(d)]);
  $('td').innerHTML=table(['Día','Vendido','Efectivo','QR','Gastos','Efectivo en caja','Caja',''],dias.map(([d,t])=>row([fecha(d),money(t.vendido),money(t.ef),money(t.qr),money(t.gt),money(t.caja),estado(t),btn('ver',d,'Ver')])),'Aún no hay ventas.');
  const m={};
  dias.forEach(([d,t])=>{const k=d.slice(0,7),x=m[k]=m[k]||{vendido:0,ef:0,qr:0,gt:0,caja:0};['vendido','ef','qr','gt','caja'].forEach(f=>x[f]+=t[f])});
  $('tm').innerHTML=table(['Mes','Vendido','Efectivo','QR','Gastos','Efectivo en caja'],Object.keys(m).sort().reverse().map(k=>{const x=m[k];return row([k.split('-').reverse().join('/'),money(x.vendido),money(x.ef),money(x.qr),money(x.gt),money(x.caja)])}),'Aún no hay ventas.');
}
function textoResumen(){
  const D=dia(),t=totales(D),g=arr('g').filter(x=>day(x.d)===D),s=sacados().filter(x=>day(x.d)===D),n=arr('n').filter(x=>day(x.d)===D);
  const lineas=db.p.map(p=>({p,c:calc(p.id,D)})).filter(x=>!x.p.off||x.c.ven||x.c.sac||x.c.ing||x.c.enc).map(({p,c})=>esCombo(p)?p.n+' (combo): vendidos '+c.ven:p.n+': había '+c.ant+(c.ing?', llegaron '+c.ing:'')+', vendidas '+c.ven+(c.enc?', en combos '+c.enc:'')+(c.sac?', sacadas '+c.sac:'')+', quedan '+c.saldo);
  return 'RESUMEN DEL '+fecha(D)+'\n\n'+lineas.join('\n')+'\n\nTotal vendido: '+money(t.vendido)+'\nEfectivo: '+money(t.ef)+'\nQR: '+money(t.qr)+'\nGastos: '+money(t.gt)+(g.length?'\n'+g.map(x=>'- '+x.c+': '+money(x.m)).join('\n'):'')+'\nEfectivo que debe haber: '+money(t.caja)+'\nTotal menos gastos: '+money(t.menosg)+(t.ct!==undefined?'\nEfectivo contado: '+money(t.ct):'')+(s.length?'\n\nProductos sacados:\n'+s.map(x=>'- '+x.q+' '+x.n+' ('+x.w+')').join('\n'):'')+(n.length?'\n\nNotas:\n'+n.map(x=>'- '+x.t).join('\n'):'');
}
function copiar(txt,msg){
  const fin=()=>alert(msg);
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(fin,()=>alert('No se pudo copiar.'));
  else{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();fin()}
}
function ligarPlanilla(){
  $('tp').addEventListener('change',e=>{
    const i=e.target,f=i.dataset.f;if(!f)return;
    const D=dia(),p=db.p.find(x=>x.id===i.dataset.p),c=calc(p.id,D);
    const n=i.value===''&&f==='ing'?0:Number(String(i.value).replace(',','.'));
    if(i.value===''&&f==='ant'||!isFinite(n)){alert('Escribe solo números');return refrescar()}
    if(f==='ing'&&n<0){alert('El ingreso no puede ser negativo');return refrescar()}
    const delta=n-(f==='ing'?c.ing:c.ant);
    if(!delta)return;
    lista('e').push(f==='ing'?{id:uid(),d:fechaReg(D),pid:p.id,q:delta}:{id:uid(),d:fechaReg(diaAnt(D)),pid:p.id,q:delta,a:1});
    p.stock+=delta;
    save(false);
  });
  $('bc').onclick=()=>{
    const D=dia(),v=$('ct').value.trim();
    db.c=db.c||{};
    if(v==='')delete db.c[D];
    else{const n=Number(v.replace(',','.'));if(!(n>=0))return alert('Escribe solo un número.');db.c[D]={contado:n}}
    save(false);
  };
  $('rc').onclick=()=>copiar(textoResumen(),'Resumen copiado. Pégalo en WhatsApp.');
  $('hi').addEventListener('click',e=>{
    const b=e.target.closest('button[data-a="ver"]');if(!b)return;
    $('fd').value=b.dataset.id;showTab('pl');render();scrollTo(0,0);
  });
}
