const KEY='puntoEncuentro';
let db={p:[],v:[]},edit=null,ok=true;
try{const s=localStorage.getItem(KEY);if(s)db=JSON.parse(s)}catch(e){ok=false;alert('No se pudieron leer los datos guardados. No se guardará nada para no borrarlos.')}
const $=id=>document.getElementById(id);
const money=n=>'Bs '+n.toLocaleString('es-BO',{maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CORTE=6;
const day=d=>{const x=new Date(+d-CORTE*3600000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const table=(head,rows,vacio)=>'<tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+(rows.join('')||'<tr><td colspan="'+head.length+'">'+vacio+'</td></tr>');
const row=c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const btn=(a,id,t)=>'<button data-a="'+a+'" data-id="'+esc(id)+'">'+t+'</button>';
function save(){if(ok)try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('No se pudo guardar. Haz un respaldo ahora.')}render()}

