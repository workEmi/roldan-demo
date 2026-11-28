'use strict';

function mostrarBusquedaRapida(){
  const u=sesionAdmin();if(!u)return;
  const dialogo=document.querySelector('#busqueda-rapida');
  if(!dialogo.open)dialogo.showModal();
  const campo=dialogo.querySelector('input');campo.value='';campo.focus();
  resultadosRapidos('');
}
function resultadosRapidos(texto){
  const u=sesionAdmin();if(!u)return;
  const q=busqueda(texto);
  const clientela=puedeAbrir(u,'clientes')?clientas.map(c=>({titulo:c.nombre,detalle:'Clienta · '+c.telefono+' · '+c.email,ruta:'clientes/'+c.id})):[];
  const agenda=puedeAbrir(u,'citas')?muestraCitas().filter(c=>u.rol!=='estilista'||u.estilista===c.estilista).map(c=>({titulo:c.id+' · '+c.cliente,detalle:'Cita · '+nombreServicio(c.servicio),ruta:'citas/'+c.id})):[];
  const mercancia=puedeAbrir(u,'productos')?productos.map(p=>({titulo:p.nombre,detalle:'Producto · '+p.categoria,ruta:'productos/'+p.id})):[];
  const grupos=[...clientela,...agenda,...mercancia].filter(r=>busqueda(r.titulo+' '+r.detalle).includes(q)).slice(0,10);
  document.querySelector('#resultados-rapidos').innerHTML=grupos.length?grupos.map(r=>`<a href="#${r.ruta}"><strong>${r.titulo}</strong><small>${r.detalle}</small></a>`).join(''):'<p>Sin resultados en las secciones de tu rol.</p>';
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&sesionAdmin()){e.preventDefault();mostrarBusquedaRapida();}
});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-busqueda-rapida]'))mostrarBusquedaRapida();
  if(e.target.closest('#resultados-rapidos a'))document.querySelector('#busqueda-rapida').close();
});
document.addEventListener('input',e=>{if(e.target.id==='entrada-rapida')resultadosRapidos(e.target.value);});
