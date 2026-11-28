'use strict';

const facturasDemo=()=>leerPestana('facturas')??[];
const ticketPublico='P-207';
function fuentesFactura(panel){
  const disponibles=pedidos.filter(p=>p.estado==='Entregado').map(p=>[p.id,p.total]);
  if(!panel)return disponibles.filter(([id])=>id===ticketPublico);
  return disponibles.concat(estadoCaja().sincronizadas.filter(t=>Number.isFinite(t.total)).map(t=>[t.folio,t.total]),
    negocioDemo().movimientos.map(t=>[t.cita,t.neto]));
}
function datosFactura(panel){
  const fuente=panel?'<label>Folio elegible<select name="ticket" required><option value="">Seleccionar</option>'+fuentesFactura(true).map(([id,n])=>'<option value="'+escapar(id)+'">'+escapar(id)+' · '+monedaExacta(n)+'</option>').join('')+'</select></label>':'<label>Número de ticket de muestra<input name="ticket" required maxlength="40" placeholder="'+ticketPublico+'"></label>';
  return `<form class="card narrow stack" data-form="factura">${fuente}
  <p class="note">Ejemplo: folio P-207, RFC XAXX010101000, nombre Público en general, CP 03100, régimen 616 y uso S01. No ingreses datos fiscales reales.</p>
  <label>RFC de muestra<input name="rfc" required maxlength="13" autocapitalize="characters"></label>
  <label>Nombre fiscal de muestra<input name="fiscal" required maxlength="120"></label>
  <label>Código postal fiscal<input name="cp" required inputmode="numeric" pattern="[0-9]{5}" maxlength="5"></label>
  <label>Régimen fiscal<select name="regimen"><option value="616">616 · Sin obligaciones fiscales</option><option value="612">612 · Actividades empresariales y profesionales</option><option value="605">605 · Sueldos y salarios</option><option value="601">601 · General de ley (personas morales)</option></select></label>
  <label>Uso CFDI<select name="uso"><option value="S01">S01 · Sin efectos fiscales</option><option value="G03">G03 · Gastos en general</option><option value="G01">G01 · Adquisición de mercancías</option></select></label>
  <button>Generar muestra no fiscal</button></form>`;
}
function autofactura(){
  return pagina(encabezado('CFDI 4.0 · SIMULACIÓN','Autofactura','Prueba con el ticket P-207. No hay timbrado ni envío real.')+
    (cfdiDisponible()?datosFactura(false)+facturasDemo().filter(x=>x.ticket===ticketPublico).map(tarjetaFactura).join(''):'<p class="note">La autofactura está desactivada en la configuración de muestra.</p>'));
}
function tarjetaFactura(f){
  return `<article class="card stack comprobante"><h2>${f.id} · sin validez fiscal</h2><p><strong>Ticket:</strong> ${escapar(f.ticket)} · ${escapar(f.estado)}</p>
    <p><strong>Receptor ficticio:</strong> ${escapar(f.fiscal)} · ${escapar(f.rfc)} · CP ${escapar(f.cp)}</p><p>Régimen ${escapar(f.regimen)} · Uso ${escapar(f.uso)} · Total ${monedaExacta(f.total)} MXN</p>
    <div class="actions no-imprimir"><button class="secondary" data-xml="${f.id}">Descargar XML de muestra</button><button class="secondary" data-print-factura>Imprimir / guardar PDF</button></div></article>`;
}
function emitirFactura(form,panel){
  if(panel?!puedeAbrir(sesionAdmin(),'facturas'):!cfdiDisponible())return;
  const datos=Object.fromEntries(new FormData(form)), ticket=datos.ticket.trim(),rfc=datos.rfc.trim().toUpperCase(),fiscal=datos.fiscal.trim();
  const total=fuentesFactura(panel).find(([id])=>id.toUpperCase()===ticket.toUpperCase())?.[1];
  if(total===undefined){aviso('Ticket no disponible para facturar.');return;}
  if(!/^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/.test(rfc)||!fiscal||!/^\d{5}$/.test(datos.cp)||!['616','612','605','601'].includes(datos.regimen)||!['S01','G03','G01'].includes(datos.uso)||
     (rfc==='XAXX010101000'&&(datos.regimen!=='616'||datos.uso!=='S01'))){aviso('Revisa RFC, nombre, código postal y la combinación de régimen y uso de muestra.');return;}
  const actuales=facturasDemo(), id=fuentesFactura(panel).find(([id])=>id.toUpperCase()===ticket.toUpperCase())[0];
  if(actuales.some(x=>x.ticket===id&&x.estado==='Emitida (muestra)')){aviso('Este ticket ya tiene una factura activa de muestra.');return;}
  const f={id:'CFDI-DEMO-'+String(actuales.length+1).padStart(3,'0'),ticket:id,rfc,fiscal,cp:datos.cp,regimen:datos.regimen,uso:datos.uso,total,estado:'Emitida (muestra)'};
  if(!guardarPestana('facturas',[...actuales,f])){aviso('No pudimos guardar el ejemplo.');return;}
  if(panel){location.hash='facturas/'+f.id;return;}
  render({enfocar:true});
  aviso('Comprobante creado sin timbrado ni validez fiscal.');
}
function archivoDemo(nombre,tipo,contenido){
  const url=URL.createObjectURL(new Blob([contenido],{type:tipo})),a=document.createElement('a');
  a.href=url;a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function xmlFactura(f){
  return '<?xml version="1.0" encoding="UTF-8"?>\n<ComprobanteDeMuestra VersionReferencia="4.0" ValidezFiscal="no">'+
    '<Folio>'+escapar(f.id)+'</Folio><Ticket>'+escapar(f.ticket)+'</Ticket><Estado>'+escapar(f.estado)+'</Estado>'+
    '<Receptor RFC="'+escapar(f.rfc)+'" Nombre="'+escapar(f.fiscal)+'" CodigoPostal="'+escapar(f.cp)+'" Regimen="'+escapar(f.regimen)+'" Uso="'+escapar(f.uso)+'"/>'+
    '<Total Moneda="MXN">'+f.total.toFixed(2)+'</Total></ComprobanteDeMuestra>';
}
function imprimirSolo(elemento){
  elemento.classList.add('imprimible');
  try{window.print();}finally{elemento.classList.remove('imprimible');}
}
document.addEventListener('click',e=>{
  const xml=e.target.closest('[data-xml]'), imprimir=e.target.closest('[data-print-factura]');
  if(xml){const f=facturasDemo().find(f=>f.id===xml.dataset.xml);if(f)archivoDemo(f.id+'.xml','application/xml;charset=utf-8',xmlFactura(f));}
  if(imprimir)imprimirSolo(imprimir.closest('.comprobante'));
});
