'use strict';
const sucursalBase={id:'del-valle',nombre:'Roldan Del Valle',direccion:'Av. Jardín Rosa 124, Col. Del Valle, CDMX',zona:'Colonia Del Valle, Ciudad de México',horario:'Martes a sábado · 10:00 a 19:00',telefono:'+52 55 0100 0100'};
const sucursalesDemo=()=>leerLocal('sucursales')??[sucursalBase];
const mapaSucursal=(s,embed=false)=>'https://'+(embed?'maps.google.com/maps?q=':'www.google.com/maps/search/?api=1&query=')+encodeURIComponent(s.zona||s.direccion)+(embed?'&output=embed':'');
const telefonoSucursal=s=>'tel:'+s.telefono.replace(/[^+0-9]/g,'');
function tarjetaSucursal(s){
  return `<article class="card sede"><div class="sede-mapa"><span aria-hidden="true">◎</span><strong>Mapa de referencia · ${escapar(s.zona||s.direccion)}</strong><button type="button" class="secondary" data-mapa="${escapar(s.id)}">Mostrar mapa de Google</button></div><div class="sede-datos stack"><h3>${escapar(s.nombre)}</h3><p><strong>⌖ Dirección:</strong> ${escapar(s.direccion)}</p><p><strong>◷ Horario:</strong> ${escapar(s.horario)}</p><div class="actions"><a class="button" href="${escapar(mapaSucursal(s))}" target="_blank" rel="noopener noreferrer">Ver en Google Maps ↗</a><a class="button secondary" href="${telefonoSucursal(s)}">Llamar</a></div></div></article>`;
}
function ubicacionContenido(){
  return '<p class="note">Ubicaciones y teléfonos ficticios. El mapa señala la zona de referencia, no un local verificado.</p><div class="cards">'+sucursalesDemo().map(tarjetaSucursal).join('')+'</div>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-mapa]');if(!b)return;
  const s=sucursalesDemo().find(s=>s.id===b.dataset.mapa);if(!s)return;
  const f=document.createElement('iframe');f.title='Mapa de referencia: '+s.nombre;f.referrerPolicy='no-referrer';f.src=mapaSucursal(s,true);
  b.parentElement.replaceChildren(f);
});
