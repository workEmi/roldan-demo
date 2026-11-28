'use strict';

const main=document.querySelector('main');
const rutas=[
  ['inicio','Vista general'],['hoy','Hoy'],['citas','Citas'],['calendario','Calendario'],['estilistas','Estilistas'],
  ['horarios','Horarios'],['servicios','Servicios'],['productos','Productos'],['stock','Inventario'],['compras','Compras a proveedores'],['pedidos','Pedidos'],
  ['clientes','Clientes'],['cotizaciones','Cotizaciones'],['lealtad','Lealtad'],['resenas','Reseñas'],['mostrador','Ventas de mostrador'],['reportes','Reportes'],['campanas','Beneficios y campañas'],['cupones','Cupones'],['facturas','Facturas'],['descargas','Descargas'],['respaldos','Respaldos'],['operacion','Corte y metas'],['insumos','Insumos'],['ausencias','Ausencias'],['control','Bitácora y respaldos'],['configuracion','Configuración'],['seguridad','Seguridad y sesiones'],['usuarios','Usuarios y roles'],['mi-calendario','Mi calendario']
];
const nombresDia=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const nombreEstilista=id=>estilistas.find(x=>x.id===id)?.nombre??'';
const nombreServicio=id=>servicios.find(x=>x.id===id)?.nombre??'';
const estatus=s=>`<span class="status">${s}</span>`;
const enlace=(ruta,texto)=>`<a class="text-link" href="#${ruta}">${texto}</a>`;
const boton=(texto,clase='secondary')=>`<button type="button" class="${clase}" data-demo>${texto}</button>`;
const titulo=(nombre,detalle='',accion='')=>`<div class="admin-title"><header class="page-head"><span class="eyebrow">GESTIÓN · ROLDAN SALONES</span><h1>${nombre}</h1>${detalle?`<p>${detalle}</p>`:''}</header>${accion}</div>`;
const caja=(nombre,cuerpo,accion='')=>`<section class="card"><div class="panel-title"><h2>${nombre}</h2>${accion}</div>${cuerpo}</section>`;
const tabla=(cols,filas)=>`<div class="table-scroll" tabindex="0" role="region" aria-label="Tabla de ${cols[0].toLowerCase()}"><table><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f=>`<tr>${f.map((v,i)=>i===0?`<th scope="row">${v}</th>`:`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const input=(etiqueta,nombre,tipo='text',valor='',opts='')=>`<label>${etiqueta}<input name="${nombre}" type="${tipo}" value="${escapar(valor)}" ${opts}></label>`;
const selector=(etiqueta,nombre,opciones,valor='')=>`<label>${etiqueta}<select name="${nombre}">${opciones.map(([v,t])=>`<option value="${v}" ${v===valor?'selected':''}>${t}</option>`).join('')}</select></label>`;
const check=(etiqueta,nombre,activo=false)=>`<label class="check"><input type="checkbox" name="${nombre}" ${activo?'checked':''}>${etiqueta}</label>`;
const form=(contenido,accion='Guardar cambios')=>`<form class="card stack admin-form" data-form="demo">${contenido}<p class="note">Vista de muestra: estos cambios no se guardan.</p><button>${accion}</button></form>`;
const citaTabla=(lista,acciones=false)=>tabla(['Cita','Fecha y hora','Cliente','Estilista','Servicio','Estado',...(acciones?['Acción']:[])],lista.map(c=>[c.id,c.fecha+' · '+c.hora,c.cliente,nombreEstilista(c.estilista),nombreServicio(c.servicio),estatus(c.estado),...(acciones?[boton('Gestionar','secondary compact')]:[])]));
const tablaPedidos=(compacta=false)=>tabla(['Pedido','Cliente','Total','Estado',...(compacta?[]:['Método','Acción'])],pedidos.map(p=>[p.id,p.cliente,dinero(p.total),estatus(p.estado),...(compacta?[]:[p.metodo,boton('Ver pedido','secondary compact')])]));
let fecha=fechaClave(fechaAux(0)),modo=matchMedia('(max-width: 600px)').matches?'dia':'semana',persona='kary';

function dashboard(){
  const hoy=muestraCitas().filter(c=>c.fecha===fechaClave(fechaAux(0))), bajo=productos.filter(p=>p.stock<=3);
  return titulo('Vista general','Ventas, pedidos, inventario y citas del salón en una sola vista.','<a class="button" href="#productos/nuevo">+ Nuevo producto</a>')+`<div class="metrics">${[['Ventas confirmadas',dinero(14850),'Este mes'],['Pedidos','24','3 por preparar'],['Stock bajo',bajo.length,'Productos por reponer'],['Citas de hoy',hoy.length,'En el calendario']].map(([l,v,d])=>`<article class="card metric"><span>${l}</span><strong>${v}</strong><small>${d}</small></article>`).join('')}</div><div class="board">${caja('Últimos pedidos',tablaPedidos(true),enlace('pedidos','Ver pedidos ↗'))}${caja('Stock bajo',`<div class="stack">${bajo.map(p=>`<div class="order-line"><span>${p.nombre}</span><strong>${p.stock} pzas</strong></div>`).join('')}</div>`,enlace('stock','Ver inventario ↗'))}</div>`+caja('Citas de hoy',citaTabla(hoy),enlace('calendario','Ver calendario ↗'));
}
function agenda(cuenta,id){
  const propia=cuenta.rol==='estilista', acciones=navigator.onLine&&!propia;
  const lista=muestraCitas().filter(c=>!propia||c.estilista===cuenta.estilista);
  if(id){const cita=lista.find(c=>c.id===id);return titulo(cita?'Cita '+cita.id:'Cita no disponible')+notaSinConexion()+(cita?caja('Detalle',citaTabla([cita],acciones))+detallePrevencion(cita):'')+enlace('citas','← Volver a citas');}
  return titulo('Citas',propia?'Tus citas de muestra.':'Agenda de recepción. Datos ficticios.',acciones?boton('+ Nueva cita','button'):'')+notaSinConexion()+caja('Citas próximas',citaTabla(lista,acciones),propia?enlace('mi-calendario','Mi calendario ↗'):puedeAbrir(cuenta,'calendario')?enlace('calendario','Ver calendario ↗'):'');
}
function calendario(fija){
  const e=estilistas.find(x=>x.id===(fija||persona));
  const d=new Date(fecha+'T12:00:00'), dias=modo==='dia'?[d]:Array.from({length:7},(_,i)=>{const f=new Date(d);f.setDate(d.getDate()-((d.getDay()+6)%7)+i);return f;});
  const lista=muestraCitas().filter(c=>c.estilista===e.id&&dias.some(dia=>fechaClave(dia)===c.fecha));
  const horas=Array.from({length:10},(_,i)=>horaTexto((i+9)*60));
  const columnas=dias.map(dia=>`<th scope="col">${modo==='dia'?nombresDia[dia.getDay()]:nombresDia[dia.getDay()].slice(0,3)} ${dia.getDate()}</th>`);
  const filas=horas.map(hora=>`<tr><th scope="row">${hora}</th>${dias.map(dia=>{
    const clave=fechaClave(dia), cita=lista.find(c=>c.fecha===clave&&c.hora===hora);
    const bloqueo=bloqueos.find(b=>b.estilista===e.id&&b.fecha===clave);
    const trabaja=e.dias.includes(dia.getDay());
    const contenido=cita?`<span class="booked"><strong>${enlace("citas/"+cita.id,cita.cliente)}</strong><br>${nombreServicio(cita.servicio)}<br>${cita.estado}${["administracion","estilista"].includes(sesionAdmin()?.rol)&&alergiasDemo[cita.id]?"<br><small>Revisar alergias</small>":""}</span>`:bloqueo&&hora===bloqueo.inicio?`<span class="closed">${bloqueo.motivo}</span>`:!trabaja&&hora==='10:00'?'<span class="closed">Día libre</span>':trabaja&&!bloqueo&&hora===e.comida[0]?'<span class="lunch">Comida</span>':'';
    return `<td class="${clave===fecha?'selected':''}">${contenido}</td>`;
  }).join('')}</tr>`).join('');
  return titulo(fija?'Mi calendario':'Calendario',fija?`Hola, ${e.nombre}. Aquí ves únicamente tus citas de muestra.`:'Consulta citas pendientes y confirmadas por estilista.')+`<div class="stack"><div class="card filters">${fija?'':selector('Estilista','persona',estilistas.map(p=>[p.id,p.nombre]),e.id)}${input('Fecha de referencia','fecha','date',fecha)}${selector('Vista','modo',[['semana','Semana'],['dia','Día']],modo)}</div><section class="card calendar-card"><div class="panel-title"><h2>${e.nombre} · ${e.tipo}</h2><span class="status">${lista.filter(c=>c.estado==='Pendiente').length} por confirmar</span></div><div class="table-scroll calendar" tabindex="0" role="region" aria-label="Calendario por horas"><table class="${modo==='dia'?'day':''}"><thead><tr><th scope="col">Hora</th>${columnas.join('')}</tr></thead><tbody>${filas}</tbody></table></div></section></div>`;
}
function personal(id){
  const e=estilistas.find(x=>x.id===id);
  const campos=input('Nombre','nombre','text',e?.nombre,'required')+input('Correo de citas','email','email',e?.email,'required')+selector('Especialidad','tipo',[['Uñas','Uñas'],['Cabello','Cabello']],e?.tipo)+check('Estilista activa','activa',true);
  if(e||id==='nuevo')return titulo(e?'Editar estilista':'Nueva estilista')+form(campos);
  return titulo('Estilistas','Registra o desactiva perfiles y define la especialidad.','<a class="button" href="#estilistas/nuevo">+ Nueva estilista</a>')+caja('Equipo',tabla(['Nombre','Especialidad','Correo','Estado','Acciones'],estilistas.map(x=>[x.nombre,x.tipo,x.email,estatus('Activa'),`<div class="actions">${enlace('estilistas/'+x.id,'Editar')} ${boton('Dar de baja','secondary compact')}</div>`])));
}
function horarios(id){
  const e=estilistas.find(x=>x.id===id)??estilistas[0];
  return titulo('Horarios y descansos','Configura turnos, horarios de comida, días libres y vacaciones.')+`<div class="stack"><div class="card filters">${selector('Estilista','horario',estilistas.map(x=>[x.id,x.nombre]),e.id)}</div>${form(`<fieldset><legend>Días de atención</legend>${nombresDia.map((d,i)=>check(d,'dia-'+i,e.dias.includes(i))).join('')}</fieldset><div class="form-row">${input('Hora de entrada','inicio','time',e.inicio)}${input('Hora de salida','fin','time',e.fin)}${input('Inicio de comida','comida-inicio','time',e.comida[0])}${input('Fin de comida','comida-fin','time',e.comida[1])}</div><fieldset><legend>Vacaciones o bloqueo extraordinario</legend><div class="form-row">${input('Desde','desde','date')}${input('Hasta','hasta','date')}</div>${input('Motivo','motivo','text')}</fieldset>`)}</div>`;
}
function tratamientos(id){
  const s=servicios.find(x=>x.id===id);
  if(s||id==='nuevo')return titulo(s?'Editar servicio':'Nuevo servicio')+form(input('Nombre','nombre','text',s?.nombre,'required')+selector('Especialidad','tipo',[['Uñas','Uñas'],['Cabello','Cabello']],s?.tipo)+`<div class="form-row">${input('Precio base (MXN)','precio','number',s?.precio,'min="0" step="0.01" required')}${input('Duración (minutos)','minutos','number',s?.minutos,'min="15" step="5" required')}</div>`);
  return titulo('Servicios','Precios y duración para que la agenda calcule los espacios libres.','<a class="button" href="#servicios/nuevo">+ Nuevo servicio</a>')+caja('Catálogo de servicios',tabla(['Servicio','Especialidad','Duración','Precio base','Acción'],servicios.map(x=>[x.nombre,x.tipo,x.minutos+' min',dinero(x.precio),enlace('servicios/'+x.id,'Editar')])));
}
function inventario(id){
  const p=productos.find(x=>x.id===id);
  if(p||id==='nuevo')return titulo(p?'Editar producto':'Nuevo producto','Agrega los datos y revisa la foto antes de guardar.')+form(input('Nombre','nombre','text',p?.nombre,'required')+selector('Categoría','categoria',[['Cabello','Cabello'],['Uñas','Uñas']],p?.categoria)+`<label>Descripción<textarea name="detalle" rows="3">${escapar(p?.detalle)}</textarea></label>${selectorFoto('foto-producto','Foto del producto')}<img id="previa-producto" class="preview" alt="Vista previa de la foto" hidden><div class="form-row">${input('Precio (MXN)','precio','number',p?.precio,'min="0" step="0.01" required')}${input('Unidades en stock','stock','number',p?.stock,'min="0" step="1" required')}</div>${check('Pedir anticipo en la tienda','anticipo',Boolean(p?.anticipo))}<label>Monto de anticipo (MXN)<input name="monto" type="number" value="${p?.anticipo??''}" min="1" step="0.01" ${p?.anticipo?'required':'disabled'}></label>${check('Visible en la tienda','activo',true)}`);
  return titulo('Productos','Controla stock, fotos, visibilidad y anticipos de tu catálogo.','<a class="button" href="#productos/nuevo">+ Nuevo producto</a>')+caja('Inventario',tabla(['Producto','Categoría','Precio','Stock','Anticipo','Acciones'],productos.map(x=>[x.nombre,x.categoria,dinero(x.precio),x.stock<=3?estatus(x.stock+' pzas · bajo'):x.stock+' pzas',x.anticipo?dinero(x.anticipo):'No',`<div class="actions">${enlace('productos/'+x.id,'Editar')} ${boton('Dar de baja','secondary compact')}</div>`])));
}
function recibidas(){
  return titulo('Cotizaciones','Consulta solicitudes personalizadas y su estimado de muestra.')+caja('Recibidas',tabla(['Solicitud','Tipo','Resumen','Estimado','Estado','Acción'],[
    ['C-14','Cabello','Balayage, largo medio',dinero(1480)+'–'+dinero(1930),estatus('Por revisar'),boton('Ver referencia','secondary compact')],
    ['C-15','Uñas','Gel, almendra, personalizado',dinero(660)+'–'+dinero(890),estatus('Revisada'),boton('Ver referencia','secondary compact')]
  ]));
}
function configurarEstilo(){
  const {predeterminado,permitir}=estiloSitio();
  return `<form class="card stack admin-form" data-form="estilo-sitio"><h2>Estilo del sitio</h2>${selector('Estilo predeterminado','predeterminado',Object.entries(nombresTemas),predeterminado)}${check('Permitir que las clientas elijan estilo','permitir',permitir)}<p class="note">En la demo solo afecta este navegador. Los enlaces de vista previa con ?tema= siguen funcionando.</p><button>Guardar estilo del sitio</button></form>`;
}
function configurar(){
  return titulo('Configuración','Preferencias de pago, correo y recordatorios.')+form(selector('Pasarela de tarjetas (por definir)','pasarela',[['elegir','Seleccionar después de comparar tarifas'],['openpay','Openpay'],['mercadopago','Mercado Pago']])+check('Aceptar transferencia bancaria','transferencia',true)+check('Mostrar opción de factura CFDI al comprar','cfdi',cfdiDisponible())+input('Correo remitente de ejemplo','email','email','citas@roldan.example')+check('Enviar confirmación a la clienta','cliente',true)+check('Enviar copia a quien atiende la cita','estilista',true)+check('Enviar recordatorio 24 horas antes','recordatorio',true)+'<a class="text-link" href="../#recordatorio">Ver el correo de recordatorio ↗</a>')+controlesCorreo()+caja('CFDI 4.0','<p>Timbrado real opcional mediante un PAC autorizado. Los folios pueden tener un costo variable. No se conecta al SAT en la demo.</p>',enlace('facturas','Ver facturas ↗'))+configurarEstilo()+configurarSucursales()+formAusencias();
}
const vistas={
  inicio:dashboard,hoy:panelHoy,citas:id=>agenda(sesionAdmin(),id),calendario:()=>calendario(),estilistas:personal,horarios,servicios:tratamientos,productos:inventario,stock:stockTotal,compras:comprasInventario,seguridad:seguridadPanel,
  pedidos:()=>titulo('Pedidos','Compras en línea y seguimiento de pagos de muestra.')+caja('Pedidos recientes',tablaPedidos()),
  clientes,cotizaciones:recibidas,lealtad:lealtadAdmin,resenas:resenasAdmin,mostrador,reportes,configuracion:configurar,usuarios:usuariosPanel,campanas:controlCampanas,cupones:gestionCupones,facturas:facturasAdmin,descargas:descargasAdmin,respaldos:respaldosAdmin,operacion:()=>operacionSalon('operacion'),insumos:()=>operacionSalon('insumos'),control:()=>operacionSalon('control'),ausencias
};
function render(enfocar=false){
  const [solicitada,id]=location.hash.slice(1).split('/'), cuenta=sesionAdmin();
  const ruta=solicitada&&!['ingresar','acceso-estilista'].includes(solicitada)?solicitada:inicioPanel[cuenta?.rol];
  document.querySelector('#rol').textContent=cuenta?rolesPanel[cuenta.rol]+' · '+cuenta.nombre:'ACCESO AL PANEL';
  document.querySelector('[data-salir]').hidden=!cuenta;
  document.querySelector('[data-busqueda-rapida]').hidden=!cuenta;
  document.querySelector('#menu-panel').innerHTML=rutas.filter(([r])=>puedeAbrir(cuenta,r)&&(r!=='mi-calendario'||cuenta.rol==='estilista')&&(r!=='descargas'||cuenta.rol==='administracion')).map(([r,t])=>`<a href="#${r}" ${r===ruta?'aria-current="page"':''}>${t}</a>`).join('');
  if(!cuenta)main.innerHTML=pendienteTotp?lectorTotp():accesoPanel();
  else if(!puedeAbrir(cuenta,ruta,id))main.innerHTML=titulo('Acceso no disponible','Tu rol no tiene acceso a esta sección.')+enlace(inicioPanel[cuenta.rol],'Volver a mi panel ↗');
  else if(ruta==='mi-calendario')main.innerHTML=calendario(cuenta.estilista??(estilistas.some(e=>e.id===id)?id:null));
  else main.innerHTML=(Object.hasOwn(vistas,ruta)?vistas[ruta]:dashboard)(id);
  if(cuenta){
    revisarRespaldos();
    if(puedeAbrir(cuenta,ruta,id)&&tipoDeRuta[ruta])main.insertAdjacentHTML('beforeend',botonDescarga(tipoDeRuta[ruta]));
  }
  estadoConexion();
  if(enfocar){const h=main.querySelector('h1');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});window.scrollTo(0,0);}
}
let fotoUrl;
function limpiarFoto(){if(fotoUrl){URL.revokeObjectURL(fotoUrl);fotoUrl=null;}}
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();main.focus();return;}
  if(e.target.closest('[data-salir]')){cerrarSesionDemo();aviso('');if(location.hash==='#ingresar')render(true);else location.hash='ingresar';return;}
  const perfil=e.target.closest('[data-perfil]');
  if(perfil){const c=cuentasPanel.find(x=>x.id===perfil.dataset.perfil), f=document.querySelector('[data-form=ingreso]');f.elements.correo.value=c.email;f.elements.password.value=clavePublica;f.querySelector('button').focus();return;}
  const baja=e.target.closest('[data-baja-cupon]');if(baja){bajaCupon(baja.dataset.bajaCupon);return;}
  if(e.target.closest('[data-demo]'))aviso();
  if(e.target.closest('[data-validar-referido]')&&sesionAdmin()?.rol==='administracion'){
    const estado=negocioDemo(), r=estado.referidos.find(x=>x.estado==='Pendiente');
    if(r){r.estado='Primera visita validada';if(guardarNegocio(estado,'Primera visita referida validada',sesionAdmin().nombre)){render(true);aviso('Primera visita validada (muestra).');}}
    return;
  }
  const resena=e.target.closest('[data-resena]');
  if(resena){
    if(puedeAbrir(sesionAdmin(),'resenas')){guardarPestana('moderacion',{...(leerPestana('moderacion')??{}),[resena.dataset.resena]:resena.value});render(true);aviso('Moderación de muestra aplicada en esta pestaña.');}
  }
});
document.addEventListener('input',e=>{if(e.target.type==='search')filtrarListado(e.target.form);});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.name==='dia_corte'&&t.value){corteDia=t.value;render();document.querySelector('[name=dia_corte]').focus();return;}
  if(t.form?.id==='filtros-stock'){filtrarListado(t.form);return;}
  if(t.name==='horario'){location.hash='horarios/'+t.value;return;}
  if(!t.form&&['persona','modo','fecha'].includes(t.name)){
    if(t.name==='persona')persona=t.value;
    if(t.name==='modo')modo=t.value;
    if(t.name==='fecha'&&t.value)fecha=t.value;
    render();document.querySelector('[name='+t.name+']').focus();return;
  }
  if(t.name==='anticipo'){const m=t.form.elements.monto;m.disabled=!t.checked;m.required=t.checked;if(t.checked)m.focus();}
  if(t.id==='foto-producto'){
    limpiarFoto();const img=document.querySelector('#previa-producto'),f=t.files[0];img.hidden=true;nombreFoto(t);
    if(!f)return;
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){aviso('Elige una imagen JPG, PNG o WebP de hasta 8 MB.');t.value='';return;}
    nombreFoto(t,f.name);fotoUrl=URL.createObjectURL(f);
    img.onload=()=>{img.hidden=false;};
    img.onerror=()=>{img.hidden=true;nombreFoto(t);aviso('No se pudo abrir la imagen.');};
    img.src=fotoUrl;
  }
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(['filtros-clientas','filtros-stock'].includes(f.id)){e.preventDefault();filtrarListado(f);return;}
  if(!f.dataset.form)return;e.preventDefault();
  if(f.dataset.form==='ingreso'){ingresarPanel(f);return;}
  if(f.dataset.form==='codigo-totp'){validarTotp(f);return;}
  if(!sesionAdmin())return;
  if(['proveedor','orden-compra','conteo-stock'].includes(f.dataset.form)){operarInventario(f);return;}
  if(['preferencias-ficha','foto-ficha'].includes(f.dataset.form)){editarFicha(f);return;}
  if(['seguridad-demo','permisos-v2'].includes(f.dataset.form)){guardarProteccion(f);return;}
  if(f.dataset.form==='politica-ausencias'){guardarPoliticaAusencias(f);return;}
  if(f.dataset.form==='campana-correo'){simularCampanaCorreo(f);return;}
  if(f.dataset.form==='nueva-sucursal'){guardarSucursal(f);return;}
  if(f.dataset.form==='hoy-visita'){gestionarHoy(f);return;}
  if(f.dataset.form==='hoy-mover'){moverHoy(f);return;}
  if(f.dataset.form==='estilo-sitio'){
    if(!puedeAbrir(sesionAdmin(),'configuracion'))return;
    aviso(cambiarEstiloSitio(f.elements.predeterminado.value,f.elements.permitir.checked)?'Estilo del sitio guardado en este navegador.':'No se pudo guardar el estilo en este navegador.');
    return;
  }
  if(f.elements.cfdi&&puedeAbrir(sesionAdmin(),'configuracion'))guardarPestana('cfdi',f.elements.cfdi.checked);
  if(f.dataset.form==='factura'){emitirFactura(f,true);return;}
  if(f.dataset.form==='cancelar-factura'){cancelarFactura(f);return;}
  if(['respaldo-config','restaurar-copia'].includes(f.dataset.form)){gestionarRespaldo(f);return;}
  if(f.dataset.form==='cupon-admin'){guardarCuponAdmin(f);return;}
  if(f.dataset.form==='negocio'){accionNegocio(f);return;}
  if(f.dataset.form==='usuario'){guardarUsuarioPanel(f);return;}
  if(f.dataset.form==='venta'&&puedeAbrir(sesionAdmin(),'mostrador')){registrarVenta(f);return;}
  if(f.elements.monto?.required&&Number(f.elements.monto.value)>Number(f.elements.precio.value)){aviso('El anticipo no puede superar el precio del producto.');f.elements.monto.focus();return;}
  aviso();
});
window.addEventListener('hashchange',()=>{limpiarFoto();aviso('');transitarVista(()=>render(true));});
function cambiarRed(){
  const ruta=location.hash.slice(1).split('/')[0];
  if(puedeAbrir(sesionAdmin(),'mostrador'))simularSync();
  if(!ruta||['mostrador','citas','calendario','mi-calendario'].includes(ruta))render();
}
window.addEventListener('online',cambiarRed);
window.addEventListener('offline',cambiarRed);
if(puedeAbrir(sesionAdmin(),'mostrador'))simularSync();
render();
programarInactividad();
