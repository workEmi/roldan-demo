'use strict';
const sucursalBase={id:'del-valle',nombre:'Roldan Del Valle',direccion:'Av. Jardín Rosa 124, Col. Del Valle, CDMX',zona:'Colonia Del Valle, Ciudad de México',horario:'Martes a sábado · 10:00 a 19:00',telefono:'+52 55 0100 0100'};
const sucursalesDemo=()=>leerLocal('sucursales')??[sucursalBase];
const mapaSucursal=(s,embed=false)=>'https://'+(embed?'maps.google.com/maps?q=':'www.google.com/maps/search/?api=1&query=')+encodeURIComponent(s.zona||s.direccion)+(embed?'&output=embed':'');
const telefonoSucursal=s=>'tel:'+s.telefono.replace(/[^+0-9]/g,'');
const iconoSede=tipo=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+({pin:'<path d="M12 22s7-6 7-13A7 7 0 1 0 5 9c0 7 7 13 7 13Z"/><circle cx="12" cy="9" r="2.5"/>',reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',tel:'<path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4c0 4-9 1-13-3S1 3 5 3Z"/>'}[tipo])+'</svg>';
function tarjetaSucursal(s){
  return `<article class="card sede"><div class="sede-mapa"><iframe title="Mapa de referencia: ${escapar(s.nombre)}" src="${escapar(mapaSucursal(s,true))}" loading="lazy" referrerpolicy="no-referrer"></iframe></div><div class="sede-datos stack"><h3><a href="#ubicacion/${escapar(s.id)}">${escapar(s.nombre)}</a></h3><p>${iconoSede('pin')} <strong>Dirección:</strong> ${escapar(s.direccion)}</p><p>${iconoSede('reloj')} <strong>Horario:</strong> ${escapar(s.horario)}</p><p>${iconoSede('tel')} <strong>Teléfono:</strong> ${escapar(s.telefono)}</p><div class="actions"><a class="button" href="${escapar(mapaSucursal(s))}" target="_blank" rel="noopener noreferrer">Ver en Google Maps ↗</a><a class="button secondary" href="${telefonoSucursal(s)}">Llamar</a></div></div></article>`;
}
function ubicacionContenido(){
  return '<p class="note">Ubicaciones y teléfonos ficticios. El mapa señala la zona de referencia, no un local verificado.</p><div class="cards">'+sucursalesDemo().map(tarjetaSucursal).join('')+'</div>';
}
