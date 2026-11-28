'use strict';

const inventarioOperativo=()=>leerPestana('inventario-operativo')??{proveedores:[],ordenes:[],conteos:[],stock:{}};
function codigoStockDemo(i){
  const base='75010000000'+i;
  const suma=[...base].reduce((total,n,pos)=>total+Number(n)*(pos%2?3:1),0);
  return base+(10-suma%10)%10;
}
const stockOperativo=()=>variantesStock.map((v,i)=>({...v,barcode:codigoStockDemo(i),stock:inventarioOperativo().stock[v.sku]??v.stock}));
const variantesOpciones=()=>stockOperativo().map(v=>[v.sku,v.nombre+' · '+v.variante+' · '+v.sku]);
const panelProveedor=(p={})=>`<form class="card stack admin-form" data-form="proveedor" data-id="${p.id??''}"><h2>${p.id?'Editar proveedor':'Nuevo proveedor'}</h2>${input('Nombre','nombre','text',p.nombre,'required maxlength="80"')}${input('Correo de muestra','correo','email',p.correo,'required maxlength="120"')}${input('Teléfono de muestra','telefono','tel',p.telefono,'maxlength="25"')}<button>Guardar proveedor</button></form>`;
function comprasInventario(id){
  const e=inventarioOperativo(),p=e.proveedores.find(x=>x.id===id);
  if(id==='nuevo'||p)return titulo('Proveedor','Datos ficticios de esta pestaña.')+enlace('compras','← Volver a compras')+panelProveedor(p);
  return titulo('Compras a proveedores','Solicitudes, recepciones y conteo cíclico de muestra. No se envían pedidos.',enlace('stock','Volver a inventario ↗'))+
    '<div class="board">'+caja('Proveedores',tablaSi(['Nombre','Correo','Teléfono','Acción'],e.proveedores.map(p=>[escapar(p.nombre),escapar(p.correo),escapar(p.telefono),enlace('compras/'+p.id,'Editar')+' <button class="secondary compact" data-borrar-proveedor="'+p.id+'" '+(e.ordenes.some(o=>o.proveedor===p.id)?'disabled':'')+'>Eliminar</button>'])),enlace('compras/nuevo','Nuevo proveedor ↗'))+
    (e.proveedores.length?`<form class="card stack" data-form="orden-compra"><h2>Nueva orden de compra</h2>${selector('Proveedor','proveedor',e.proveedores.map(p=>[p.id,escapar(p.nombre)]))}${selector('Producto y variante','sku',variantesOpciones())}${input('Unidades','unidades','number',1,'min="1" max="1000" required')}<button>Crear orden de muestra</button></form>`:caja('Nueva orden de compra','<p>Agrega un proveedor para crear una orden.</p>'))+
    caja('Órdenes de compra',tablaSi(['Folio','Proveedor','SKU','Unidades','Estado','Acción'],e.ordenes.map(o=>[o.id,escapar(e.proveedores.find(p=>p.id===o.proveedor)?.nombre),o.sku,o.unidades,o.estado,o.estado==='Pendiente'?'<button class="secondary compact" data-recibir-orden="'+o.id+'">Registrar recepción</button>':'—'])))+
    `<form class="card stack" data-form="conteo-stock"><h2>Conteo cíclico</h2><p>Captura código o SKU y verifica la existencia física antes de guardar.</p>${input('Código de barras o SKU','codigo','text','','required maxlength="30"')}<button type="button" class="secondary" data-escanear>Escanear con cámara</button><video data-video-stock playsinline muted hidden width="320" aria-label="Vista de la cámara"></video><p data-estado-scan role="status">Si la cámara no está disponible, escribe o pega el código.</p>${input('Unidades contadas','unidades','number',0,'min="0" max="100000" required')}<button>Guardar conteo y ajustar stock</button></form>`+
    caja('Historial de conteos',tablaSi(['Fecha','SKU','Antes','Conteo','Diferencia'],e.conteos.map(c=>[c.fecha,c.sku,c.antes,c.unidades,c.unidades-c.antes])))+
    caja('Códigos de muestra',tabla(['SKU','Código de barras'],stockOperativo().map(v=>[v.sku,v.barcode])))+'</div>';
}
function operarInventario(f){
  if(!puedeAbrir(sesionAdmin(),'compras')||!navigator.onLine){aviso('Necesitas permiso y conexión para modificar el inventario de muestra.');return;}
  const tipo=f.dataset.form,d=Object.fromEntries(new FormData(f)),e=inventarioOperativo();
  if(tipo==='proveedor'){
    const id=f.dataset.id||crypto.randomUUID(),nombre=d.nombre.trim(),correo=d.correo.trim(),telefono=d.telefono.trim();
    if(!nombre||!correo||e.proveedores.some(p=>p.id!==id&&p.correo.toLowerCase()===correo.toLowerCase())){aviso('Escribe un nombre y un correo no duplicado.');return;}
    e.proveedores=[...e.proveedores.filter(p=>p.id!==id),{id,nombre,correo,telefono}];
    if(guardarPestana('inventario-operativo',e))location.hash='compras';
    return;
  }
  const v=stockOperativo().find(v=>[v.sku,v.barcode].includes((d.codigo??d.sku??'').trim().toUpperCase())), unidades=Number(d.unidades);
  if(!v||!Number.isInteger(unidades)||unidades<0||unidades>100000){aviso('Revisa el código y la cantidad contada.');return;}
  if(tipo==='orden-compra'){
    if(!e.proveedores.some(p=>p.id===d.proveedor)||unidades<1||unidades>1000)return;
    e.ordenes.push({id:'OC-'+(e.ordenes.length+1),proveedor:d.proveedor,sku:v.sku,unidades,estado:'Pendiente'});
  }else{
    e.conteos.unshift({fecha:fechaClave(new Date()),sku:v.sku,antes:v.stock,unidades});
    e.stock[v.sku]=unidades;
  }
  if(guardarPestana('inventario-operativo',e)){detenerEscaneoStock();render();aviso('Inventario de muestra actualizado.');}
}
let camaraStock;
function detenerEscaneoStock(){camaraStock?.getTracks().forEach(t=>t.stop());camaraStock=null;}
async function escanearStock(f){
  const msg=f.querySelector('[data-estado-scan]'), video=f.querySelector('video'), b=f.querySelector('[data-escanear]');
  if(camaraStock){detenerEscaneoStock();video.hidden=true;b.textContent='Escanear con cámara';return;}
  if(!('BarcodeDetector' in window)||!navigator.mediaDevices?.getUserMedia){msg.textContent='Cámara o detección no disponible. Ingresa el código manualmente.';f.elements.codigo.focus();return;}
  b.disabled=true;
  let stream;
  try{
    const detector=new BarcodeDetector();
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    if(!f.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
    camaraStock=stream;video.srcObject=stream;video.hidden=false;await video.play();
    b.disabled=false;b.textContent='Detener cámara';
    const limite=Date.now()+20000;
    while(camaraStock===stream&&f.isConnected&&Date.now()<limite){
      const encontrado=(await detector.detect(video))[0];
      if(encontrado){f.elements.codigo.value=encontrado.rawValue;msg.textContent='Código leído. Confirma la cantidad.';f.elements.unidades.focus();return;}
      await new Promise(requestAnimationFrame);
    }
    if(camaraStock===stream)msg.textContent='No se leyó un código. Puedes ingresarlo manualmente.';
  }catch{if(f.isConnected)msg.textContent='No se pudo usar la cámara. Ingresa el código manualmente.';}
  finally{if(camaraStock===stream)detenerEscaneoStock();video.hidden=true;b.disabled=false;b.textContent='Escanear con cámara';}
}
window.addEventListener('hashchange',detenerEscaneoStock);
window.addEventListener('pagehide',detenerEscaneoStock);
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-borrar-proveedor],[data-recibir-orden],[data-escanear]');
  if(!b||!puedeAbrir(sesionAdmin(),'compras'))return;
  if(b.hasAttribute('data-escanear')){escanearStock(b.form);return;}
  if(!navigator.onLine){aviso('Conéctate para editar el inventario de muestra.');return;}
  const estado=inventarioOperativo(),id=b.dataset.borrarProveedor;
  if(id&&!estado.ordenes.some(o=>o.proveedor===id))estado.proveedores=estado.proveedores.filter(p=>p.id!==id);
  else if(b.dataset.recibirOrden){
    const o=estado.ordenes.find(o=>o.id===b.dataset.recibirOrden&&o.estado==='Pendiente');
    if(!o)return;
    estado.stock[o.sku]=stockOperativo().find(v=>v.sku===o.sku).stock+o.unidades;o.estado='Recibida';
  }else return;
  if(guardarPestana('inventario-operativo',estado)){render();aviso('Inventario de muestra actualizado.');}
});
