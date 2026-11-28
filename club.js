'use strict';

const campanas=[
  {id:'novia',titulo:'Novia',detalle:'Prueba de peinado, peinado del evento y manicure en gel.',precio:2600},
  {id:'xv',titulo:'XV años',detalle:'Prueba de peinado, peinado del evento y diseño sencillo de uñas.',precio:2200},
  {id:'madres',titulo:'Día de las Madres',detalle:'Corte, peinado y manicure en gel. Campaña de temporada.',precio:720}
];
const planes=[
  {id:'mensual',titulo:'Roldan mensual',detalle:'Dos manicures en gel en el mes. Renovación manual de muestra.',precio:690,visitas:2},
  {id:'prepagado',titulo:'Paquete 5 + 1',detalle:'Paga cinco manicures en gel y recibe seis visitas. No se renueva.',precio:1950,visitas:6}
];
const negocioDemo=()=>leerPestana('negocio')??{
  regalos:[{codigo:'ROLDAN-DEMO',saldo:500}],referidos:[],planes:[],campanas:{},retoques:{color:6,manicure:3,acrilico:3,corte:8},
  insumos:{esmalte:120,color:240,removedor:180},recetas:{manicure:{esmalte:5},acrilico:{removedor:10},color:{color:60},corte:{}},
  comisiones:{kary:30,norma:35,marisol:35},movimientos:[],faltas:{gabriela:2},anticipos:{gabriela:true},meta:15000,cierres:[],bitacora:[],respaldos:[],frecuencia:'Semanal',analitica:{},consentimientos:{}
};
function guardarNegocio(estado,accion,actor='Cuenta de muestra'){
  estado.bitacora.unshift({accion,actor,fecha:new Date().toISOString()});
  if(guardarPestana('negocio',estado))return true;
  aviso('No se pudo guardar el cambio en esta pestaña.');return false;
}
const mapaSalon='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Av. Jardín Rosa 124, Col. Del Valle, CDMX');
const mapaNegocio=()=>'<a class="button secondary" target="_blank" rel="noopener noreferrer" href="'+mapaSalon+'">Buscar dirección de muestra en Google Maps</a><p>Perfil de Negocio de Google pendiente de verificar; no hay mapa incrustado.</p>';
const urlReferido=()=>new URL('?referido=SOFIA-DEMO#invita',location.href).href;
const botonClub=(accion,valor,texto)=>'<button type="button" class="secondary" data-club="'+accion+'" value="'+valor+'">'+texto+'</button>';
function beneficios(ruta){
  const e=negocioDemo();
  if(ruta==='invita'){
    const codigo=new URL(location.href).searchParams.get('referido')==='SOFIA-DEMO';
    return pagina(encabezado('CLUB ROLDAN','Invita a una amiga','Ejemplo: ambas reciben $50 MXN tras la primera visita completada de la invitada. No hay premios reales.')+
      '<section class="card narrow stack"><p>Código de muestra: <strong>SOFIA-DEMO</strong></p><div class="actions">'+botonWhatsApp('Compartir invitación','Te invito a conocer Roldan Salones: '+urlReferido())+'<a class="text-link" href="'+escapar(urlReferido())+'">Ver enlace de invitación</a></div>'+
      (codigo?'<p>Invitación detectada.</p>'+botonClub('referir','SOFIA-DEMO','Registrar invitación de muestra'):'')+
      (e.referidos.length?'<p>Estado de la invitación: '+e.referidos[0].estado+'.</p>':'')+'</section>');
  }
  if(ruta==='regalos')return pagina(encabezado('OBSEQUIOS','Tarjetas de regalo','Simula una compra o un canje sin cobrar ni emitir saldo real.')+
    '<div class="detail-grid"><section class="card stack"><h2>Comprar tarjeta digital</h2><div class="actions">'+[300,500,1000].map(n=>botonClub('regalo',n,dinero(n))).join('')+'</div><p>Tarjetas de esta pestaña:</p><ul>'+e.regalos.map(g=>'<li><strong>'+g.codigo+'</strong> · saldo '+dinero(g.saldo)+'</li>').join('')+'</ul></section><form class="card stack" data-form="canje"><h2>Canjear tarjeta</h2><label>Código<input name="codigo" required placeholder="ROLDAN-DEMO" maxlength="40"></label><label>Importe en MXN<input name="importe" type="number" min="1" step="1" required></label><p id="canje-estado" class="note" role="status"></p><button>Simular canje</button></form></div>');
  if(ruta==='membresias')return pagina(encabezado('CLUB ROLDAN','Membresías y paquetes prepagados','No hay cobro, renovación automática ni reserva real.')+
    '<div class="cards">'+planes.map(p=>'<article class="card stack"><h2>'+p.titulo+'</h2><p>'+p.detalle+'</p><strong>'+dinero(p.precio)+'</strong>'+botonClub('plan',p.id,'Simular compra')+'</article>').join('')+'</div>'+saldoPaquetes());
  if(ruta==='temporada')return pagina(encabezado('OCASIONES ESPECIALES','Promociones y paquetes','Importes de ejemplo; confirma horarios y condiciones con el salón.')+
    '<div class="cards">'+(campanas.filter(c=>e.campanas[c.id]!==false).map(c=>'<article class="card stack"><h2>'+c.titulo+'</h2><p>'+c.detalle+'</p><strong>'+dinero(c.precio)+'</strong>'+botonWhatsApp('Consultar disponibilidad','Hola, quisiera consultar el paquete '+c.titulo+'.')+'</article>').join('')||'<p>No hay paquetes activos.</p>')+'</div>');
  return pagina(encabezado('SERVICIOS','Servicios del salón','Conoce el proceso y elige una cita o cotización.')+
    '<div class="cards">'+fichasServicio.map(s=>'<article class="card stack"><h2>'+s[1]+'</h2><p>'+s[2]+'</p><a class="button secondary" href="servicios/'+s[0]+'/">Ver servicio</a></article>').join('')+'</div>');
}
const fichasServicio=[
  ['balayage','Balayage','Reflejos de acabado gradual. La duración y el aclarado dependen del color y del historial químico.'],
  ['coloracion','Coloración de cabello','Tinte global y retoque de raíz. Consulta si necesitas prueba de mechón o valoración previa.'],
  ['corte-y-peinado','Corte y peinado','Consulta largo, textura y el acabado que buscas antes de elegir el horario.'],
  ['manicure-en-gel','Manicure en gel','Preparación y color sobre uñas naturales; el retiro previo puede requerir tiempo adicional.'],
  ['unas-acrilicas','Uñas acrílicas','Extensión con forma y largo a elegir. El diseño personalizado requiere cotización.']
];
function saldoPaquetes(){
  const e=negocioDemo();
  return '<section class="card stack"><h2>Saldo de visitas de muestra</h2>'+(e.planes.length?e.planes.map(p=>'<div class="order-line"><span>'+planes.find(x=>x.id===p.id).titulo+'</span><strong>'+p.saldo+' visitas</strong>'+(p.saldo?botonClub('usar',p.id,'Simular uso de visita'):'')+'</div>').join(''):'<p>Tu cuenta de muestra no tiene visitas prepagadas.</p>')+'</section>';
}
function accionClub(accion,valor){
  const e=negocioDemo();let mensaje;
  if(accion==='referir'&&valor==='SOFIA-DEMO'&&!e.referidos.length){e.referidos.push({codigo:valor,estado:'Pendiente'});mensaje='Invitación registrada (muestra).';}
  if(accion==='regalo'&&[300,500,1000].includes(Number(valor))){
    const codigo='ROLDAN-'+crypto.randomUUID().slice(0,8).toUpperCase();
    e.regalos.push({codigo,saldo:Number(valor)});mensaje='Tarjeta de muestra creada: '+codigo;
  }
  if(accion==='plan'){
    const plan=planes.find(x=>x.id===valor);
    if(!plan||e.planes.some(p=>p.id===valor&&p.saldo>0)){aviso('Ya tienes visitas disponibles para este plan de muestra.');return;}
    e.planes=e.planes.filter(p=>p.id!==valor).concat({id:valor,saldo:plan.visitas});mensaje='Compra de muestra registrada. No hubo cargos.';
  }
  if(accion==='usar'){
    const plan=e.planes.find(p=>p.id===valor);
    if(plan?.saldo>0){plan.saldo--;mensaje='Se descontó una visita de muestra.';}
  }
  if(mensaje&&guardarNegocio(e,mensaje)){render({enfocar:true});aviso(mensaje);}
}
function canjearRegalo(f){
  const e=negocioDemo(),d=new FormData(f),g=e.regalos.find(g=>g.codigo===d.get('codigo').trim().toUpperCase()),n=Number(d.get('importe'));
  if(!g||!Number.isInteger(n)||n<1||n>g.saldo){aviso('');document.querySelector('#canje-estado').textContent='Revisa el código y el saldo disponible.';return;}
  g.saldo-=n;
  if(guardarNegocio(e,'Canje de prueba')){render({enfocar:true});aviso('Canje de muestra. Saldo: '+dinero(g.saldo));}
}
async function compartirTrabajo(boton){
  const url=new URL(location.href);url.hash='galeria/'+boton.value;
  const titulo=trabajos.find(w=>w.id===boton.value)?.nombre??'Galería';
  try{if(navigator.share){await navigator.share({title:titulo,url:url.href});return;}}catch(e){if(e.name==='AbortError')return;}
  const salida=boton.closest('article').querySelector('.compartir-enlace');
  salida.hidden=false;salida.href=url.href;salida.focus();
}
function correoClub(tipo){
  const e=negocioDemo();
  return pagina(encabezado('VISTA PREVIA · SIN ENVÍO',tipo==='cumple'?'Cupón de cumpleaños':'Recordatorio de retoque')+
    '<article class="card narrow stack"><p><strong>Para:</strong> sofia@example.com</p>'+
    (tipo==='cumple'?'<h2>¡Feliz cumpleaños, Sofía!</h2><p>Cupón de muestra <strong>CUMPLE-100</strong>: $100 MXN en un servicio seleccionado en el mes de cumpleaños. No tiene valor real.</p>':'<h2>¿Te toca renovar el color?</h2><p>Este ejemplo se programaría '+e.retoques.color+' semanas después de una coloración completada con consentimiento de contacto.</p>')+
    '<p>En producción se programará con SMTP; no hay correos automáticos en la demo.</p><a class="button" href="#agendar">Ver horarios</a></article>');
}
