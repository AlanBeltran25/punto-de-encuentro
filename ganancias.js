function pintarGanancias(){
  const r=db.v.filter(v=>day(v.d)>=$('d1').value&&day(v.d)<=$('d2').value);
  const ventas=sum(r,v=>v.q*v.price),costo=sum(r,v=>v.q*v.cost);
  $('st').innerHTML=[['Vendido',ventas],['Costo',costo],['Ganancia',ventas-costo],['Inventario (a costo)',sum(db.p,p=>p.stock*p.cost)]].map(x=>'<div>'+x[0]+'<b>'+money(x[1])+'</b></div>').join('');
  $('tg').innerHTML=table(['Fecha','Producto','Cant.','Vendido','Ganancia'],r.slice().reverse().map(v=>row([day(v.d),esc(v.n),+v.q,money(v.q*v.price),money(v.q*(v.price-v.cost))])),'No hay ventas en estas fechas.');
}
