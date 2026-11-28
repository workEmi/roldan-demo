'use strict';

const variantesStock=[
  {producto:'serum',sku:'RC-SER-50',variante:'50 ml',stock:8},
  {producto:'serum',sku:'RC-SER-100',variante:'100 ml',stock:0},
  {producto:'mascarilla',sku:'RC-MAS-250',variante:'250 ml',stock:2},
  {producto:'cuticula',sku:'RN-CUT-15',variante:'15 ml · neutro',stock:3},
  {producto:'cuticula',sku:'RN-CUT-ROS',variante:'15 ml · rosa',stock:0}
].map(v=>({...v,...productos.find(p=>p.id===v.producto),stock:v.stock}));
const busqueda=s=>s.trim().normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es-MX');
const soloDigitos=s=>s.replace(/\D/g,'');
function resultadosClientas(consulta=''){
  const q=busqueda(consulta), digitos=/^[+0-9 ()-]+$/.test(q)&&soloDigitos(q);
  const coincidencias=clientas.filter(c=>busqueda(c.nombre+' '+c.email).includes(q)||(digitos&&soloDigitos(c.telefono).includes(digitos)));
  return `<p class="listado-total" role="status">Resultados: ${coincidencias.length}</p>`+
    (coincidencias.length?tabla(['Clienta','Teléfono','Correo','Lealtad','Acción'],coincidencias.map(c=>[c.nombre,c.telefono,c.email,c.puntos+' puntos',enlace('clientes/'+c.id,'Ver ficha ↗')])):'<p>No encontramos clientas con esa búsqueda.</p>');
}
function stockTotal(){
  return titulo('Inventario','Consulta el stock de todos los productos y variantes, incluidas las agotadas.',(puedeAbrir(sesionAdmin(),'productos')?'<a class="button secondary" href="#productos">Editar productos</a> ':'')+(puedeAbrir(sesionAdmin(),'compras')?'<a class="button" href="#compras">Compras y conteo</a>':''))+
    `<section class="card stack"><form id="filtros-stock" class="filters filtros-listado" role="search">
      <label>Buscar producto o SKU<input name="busqueda" type="search" placeholder="Nombre, variante o SKU"></label>
      ${selector('Categoría','categoria',[['','Todas'],['Cabello','Cabello'],['Uñas','Uñas']])}
      ${selector('Disponibilidad','disponibilidad',[['','Todas'],['bajo','Stock bajo (1–3)'],['agotado','Agotado'],['disponible','Disponible']])}
      ${selector('Ordenar por','orden',[['producto','Producto (A–Z)'],['stock-asc','Stock: menor a mayor'],['stock-desc','Stock: mayor a menor']],'producto')}
    </form><div id="resultados-stock">${resultadosStock()}</div></section>`;
}
function resultadosStock({busqueda:consulta='',categoria='',disponibilidad='',orden='producto'}={}){
  const q=busqueda(consulta), filas=stockOperativo().filter(v=>
    (!categoria||v.categoria===categoria)&&
    (disponibilidad==='bajo'?v.stock>0&&v.stock<=3:disponibilidad==='agotado'?v.stock===0:disponibilidad==='disponible'?v.stock>0:true)&&
    busqueda(v.nombre+' '+v.sku+' '+v.variante).includes(q)
  );
  filas.sort((a,b)=>(orden==='stock-asc'?a.stock-b.stock:orden==='stock-desc'?b.stock-a.stock:0)||a.nombre.localeCompare(b.nombre,'es-MX')||a.sku.localeCompare(b.sku));
  return `<p class="listado-total" role="status">Variantes: ${filas.length}</p>`+
    (filas.length?tabla(['Producto','Variante','SKU','Categoría','Stock','Estado','Acción'],filas.map(v=>[v.nombre,v.variante,v.sku,v.categoria,String(v.stock),estatus(v.stock===0?'Agotado':v.stock<=3?'Stock bajo':'Disponible'),enlace('productos/'+v.producto,'Editar')])):'<p>No hay variantes con esos filtros.</p>');
}
function filtrarListado(formulario){
  if(formulario?.id==='filtros-clientas')document.querySelector('#resultados-clientas').innerHTML=resultadosClientas(formulario.elements.busqueda.value);
  if(formulario?.id==='filtros-stock')document.querySelector('#resultados-stock').innerHTML=resultadosStock(Object.fromEntries(new FormData(formulario)));
}
