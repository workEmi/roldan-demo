'use strict';

const campoPropina=()=>'<label>Propina opcional (MXN)<input type="number" name="propina" min="0" max="1000" step="0.01" value="0" inputmode="decimal"></label>';
const consejosRoldan=[
  ['cuidado-color','Cómo preparar tu cita de color','Lleva una foto de referencia y comenta cuándo aplicaste tinte, henna o alisado. Pide al salón que valore si conviene una prueba de mechón.'],
  ['cuidado-unas','Cómo elegir un servicio de uñas','Cuenta si llevas material previo y qué largo te resulta cómodo para tu rutina. No arranques el gel: el salón te orienta sobre el retiro.'],
  ['visita-salon','Antes de visitar el salón','Confirma la sucursal y la duración estimada. Si tienes alergias o notas molestias, avisa antes de que se aplique un producto.']
];
function vistaConsejos(id){
  const nota=consejosRoldan.find(n=>n[0]===id);
  return pagina(nota?encabezado('CONSEJOS ROLDAN',nota[1])+ '<article class="card stack"><p>'+nota[2]+'</p><a href="#consejos">Ver todos los consejos ↗</a></article>':
    encabezado('DIARIO ROLDAN','Consejos del salón','Ideas sencillas para preparar tu próxima visita.')+'<div class="cards">'+consejosRoldan.map(([i,t])=>'<article class="card stack"><h2>'+t+'</h2><a href="#consejos/'+i+'">Leer consejo ↗</a></article>').join('')+'</div>');
}
function vistaSucursal(id){
  const s=sucursalesDemo().find(x=>x.id===id);
  return pagina(s?encabezado('SUCURSAL DE MUESTRA',escapar(s.nombre),'Datos ficticios. El mapa señala una zona de referencia.')+tarjetaSucursal(s)+'<a href="#ubicacion">Ver todas las sucursales ↗</a>':encabezado('UBICACIÓN','Sucursal no disponible')+'<a href="#ubicacion">Ver sucursales ↗</a>');
}
const opinionesProducto=id=>(leerPestana('resenas-producto')??[]).filter(x=>x.id===id);
function resenasProductoVista(p){
  return '<section class="card stack"><h2>Reseñas de producto</h2><p>Opiniones ficticias de esta pestaña. No son compras verificadas.</p>'+
    (opinionesProducto(p.id).map(r=>'<figure><blockquote>'+escapar(r.texto)+'</blockquote><figcaption>'+r.estrellas+'/5 · Reseña de muestra</figcaption></figure>').join('')||'<p>Aún no hay opiniones de muestra.</p>')+
    '<form class="stack" data-form="resena-producto" data-id="'+p.id+'"><label>Calificación<select name="estrellas">'+[5,4,3,2,1].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Opinión ficticia<textarea name="texto" maxlength="220" required></textarea></label><button class="secondary">Simular publicación</button></form></section>';
}
function registrarResenaProducto(f){
  const id=f.dataset.id,d=new FormData(f),texto=d.get('texto').trim(),estrellas=Number(d.get('estrellas'));
  if(!productos.some(p=>p.id===id)||!texto||texto.length>220||![1,2,3,4,5].includes(estrellas))return;
  if(guardarPestana('resenas-producto',[...(leerPestana('resenas-producto')??[]),{id,estrellas,texto}].slice(-30))){render();aviso('Reseña ficticia guardada en esta pestaña.');}
}
function recomendadosServicio(tipo){
  const lista=productos.filter(p=>p.categoria===tipo);
  return lista.length?'<section class="card stack"><h2>Cuidados recomendados para tu servicio</h2><ul>'+lista.map(p=>'<li><a href="#tienda/'+p.id+'">'+p.nombre+'</a></li>').join('')+'</ul></section>':'';
}
function publicarSchema(ruta,id){
  const base='https://workemi.github.io/roldan-demo/';
  const datos=sucursalesDemo().filter(s=>ruta!=='ubicacion'||!id||s.id===id).map(s=>({'@type':'BeautySalon','@id':base+'#ubicacion/'+s.id,name:s.nombre+' (demo)',url:base+'#ubicacion/'+s.id,description:'Sucursal ficticia de la demo, no disponible para reservas.',address:{'@type':'PostalAddress',streetAddress:s.direccion,addressCountry:'MX'},telephone:s.telefono}));
  if(ruta==='testimonios')datos.push(...resenas.filter(r=>estadoResena(r)==='Publicada').map(r=>({'@type':'Review',name:'Reseña ficticia de demostración',reviewBody:r.texto,author:{'@type':'Person',name:'Perfil ficticio'},reviewRating:{'@type':'Rating',ratingValue:r.estrellas},itemReviewed:{'@type':'BeautySalon',name:'Roldan Salones (demo)'}})));
  let nodo=document.querySelector('#schema-demo');
  if(!nodo){nodo=document.createElement('script');nodo.id='schema-demo';nodo.type='application/ld+json';document.head.append(nodo);}
  nodo.textContent=JSON.stringify({'@context':'https://schema.org','@graph':datos});
}
