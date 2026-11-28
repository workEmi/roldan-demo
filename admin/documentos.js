'use strict';

function facturasAdmin(id){
  const fs=facturasDemo(), f=fs.find(x=>x.id===id);
  if(id==='nueva')return titulo('Nueva factura de muestra')+enlace('facturas','← Volver a facturas')+datosFactura(true);
  if(f)return titulo('Factura de muestra')+enlace('facturas','← Volver a facturas')+tarjetaFactura(f)+
    (f.estado==='Emitida (muestra)'?`<form class="card stack admin-form" data-form="cancelar-factura" data-id="${f.id}"><label>Motivo de cancelación<select name="motivo"><option>02 · Error sin relación</option><option>03 · No se llevó a cabo la operación</option></select></label><label class="check"><input type="checkbox" required> Confirmo la cancelación de muestra</label><button>Simular cancelación</button></form>`:'');
  return titulo('Facturas','CFDI 4.0 de muestra: no se conecta al SAT ni a un PAC.','<a href="#facturas/nueva" class="button">Generar factura</a>')+
    caja('Comprobantes',tablaSi(['Folio','Ticket','Total','Estado','Acción'],fs.map(f=>[f.id,escapar(f.ticket),monedaExacta(f.total),f.estado,enlace('facturas/'+f.id,'Ver')])));
}
function cancelarFactura(f){
  if(!puedeAbrir(sesionAdmin(),'facturas'))return;
  const motivo=f.elements.motivo.value;
  if(guardarPestana('facturas',facturasDemo().map(x=>x.id===f.dataset.id&&x.estado==='Emitida (muestra)'?{...x,estado:'Cancelada (muestra)',motivo}:x))){render(true);aviso('Cancelación simulada. No se envió solicitud al SAT.');}
}
const tiposExportar={
  cortes:['Cortes de caja','operacion'],ventas:['Ventas','mostrador'],pedidos:['Pedidos','pedidos'],inventario:['Inventario','stock'],
  clientes:['Clientes','clientes'],citas:['Citas','citas'],comisiones:['Comisiones','operacion'],reportes:['Reportes de ingresos','reportes'],bitacora:['Bitácora','control']
};
const tipoDeRuta={operacion:'cortes',mostrador:'ventas',pedidos:'pedidos',stock:'inventario',clientes:'clientes',citas:'citas',reportes:'reportes',control:'bitacora'};
function datosReporte(tipo,u){
  const acceso=tiposExportar[tipo];
  if(!acceso||!puedeAbrir(u,acceso[1]))return null;
  const e=negocioDemo(), propias=muestraCitas().filter(c=>u.rol!=='estilista'||u.estilista===c.estilista);
  switch(tipo){
    case 'cortes':return [['Día','Servicios MXN','Mostrador MXN','Total MXN'],e.cierres.map(c=>[c.dia,c.servicios,c.pos,c.servicios+c.pos])];
    case 'ventas':return [['Folio','Fecha','Concepto','Importe MXN','Método','Estado','Propina MXN'],[
      ...Object.entries(estadoCaja()).flatMap(([estado,ts])=>ts.map(t=>[t.folio,t.fecha??'',productos.find(p=>p.id===t.producto)?.nombre,t.total??'',t.metodo,estado,t.propina??0])),
      ...(u.rol==='administracion'?e.movimientos.map(m=>[m.cita,m.fecha,nombreServicio(m.servicio),m.neto,'','Servicio registrado',0]):[])
    ]];
    case 'pedidos':return [['Folio','Cliente','Importe MXN','Método','Estado'],pedidos.map(p=>[p.id,p.cliente,p.total,p.metodo,p.estado])];
    case 'inventario':return [['SKU','Producto','Variante','Categoría','Stock'],stockOperativo().map(v=>[v.sku,v.nombre,v.variante,v.categoria,v.stock])];
    case 'clientes':return [['Nombre','Teléfono','Correo'],clientas.map(c=>[c.nombre,c.telefono,c.email])];
    case 'citas':return [['Folio','Fecha','Hora','Estilista','Servicio','Estado'],propias.map(c=>[c.id,c.fecha,c.hora,nombreEstilista(c.estilista),nombreServicio(c.servicio),c.estado])];
    case 'comisiones':return [['Fecha','Estilista','Cita','Comisión MXN'],e.movimientos.map(m=>[m.fecha,nombreEstilista(m.estilista),m.cita,m.comision])];
    case 'reportes':return [['Fecha','Estilista','Servicio','Ingreso neto MXN'],e.movimientos.map(m=>[m.fecha,nombreEstilista(m.estilista),nombreServicio(m.servicio),m.neto])];
    case 'bitacora':return [['Fecha','Acción','Perfil'],e.bitacora.map(b=>[b.fecha,b.accion,b.actor])];
  }
}
function csvReporte(cols,filas){
  const cell=x=>{
    let s=String(x??'');
    if(typeof x==='string'&&/^(?:\s*[=+@-]|[\t\r\n])/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  return '\uFEFF'+[cols,...filas].map(f=>f.map(cell).join(',')).join('\r\n')+'\r\n';
}
const botonDescarga=tipo=>`<p class="no-imprimir"><a class="text-link" href="#descargas/${tipo}">CSV o PDF · ${tiposExportar[tipo][0]} ↗</a></p>`;
function descargasAdmin(tipo){
  const u=sesionAdmin(), datos=datosReporte(tipo,u);
  const nav='<nav class="actions no-imprimir" aria-label="Informes">'+Object.entries(tiposExportar).filter(([,v])=>puedeAbrir(u,v[1])).map(([k,v])=>`<a class="button secondary compact" href="#descargas/${k}">${v[0]}</a>`).join('')+'</nav>';
  if(!datos)return titulo('Descargas','Elige un informe disponible con tu rol.')+nav;
  const [cols,filas]=datos, n=tiposExportar[tipo][0];
  return titulo(n+' · exportación','Datos de muestra; se excluyen notas, fotos y datos de salud.')+nav+
    `<section class="card stack reporte-imprimible"><h2>${n} · Roldan Salones</h2><p>Demostración · ${fechaClave(fechaAux(0))}</p>${filas.length?tabla(cols,filas.map(f=>f.map(escapar))):'<p>Sin registros para este informe.</p>'}
    <div class="actions no-imprimir"><button data-csv="${tipo}">Descargar CSV</button><button class="secondary" data-print-reporte>Imprimir / guardar PDF</button></div></section>`;
}
document.addEventListener('click',e=>{
  const csv=e.target.closest('[data-csv]'), imprimir=e.target.closest('[data-print-reporte]');
  if(csv){const datos=datosReporte(csv.dataset.csv,sesionAdmin());if(datos)archivoDemo('roldan-'+csv.dataset.csv+'.csv','text/csv;charset=utf-8',csvReporte(...datos));}
  if(imprimir)imprimirSolo(imprimir.closest('section'));
});
