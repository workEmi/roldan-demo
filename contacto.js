'use strict';

const contactoSalon={telefono:'+525501000100',visible:'+52 55 0100 0100',whatsapp:'525501000100',instagram:'https://www.instagram.com/',facebook:'https://www.facebook.com/'};
const enlaceWhatsApp=(texto='Hola, me gustaría recibir información de Roldan Salones.')=>'https://wa.me/'+contactoSalon.whatsapp+'?text='+encodeURIComponent(texto);
const botonWhatsApp=(texto='Escribir por WhatsApp',mensaje)=>`<a class="button secondary" href="${escapar(enlaceWhatsApp(mensaje))}" target="_blank" rel="noopener noreferrer">${texto}</a>`;
function guardarPestana(nombre,dato){try{sessionStorage.setItem(claveDemo(nombre),JSON.stringify(dato));return true;}catch{return false;}}
function leerPestana(nombre){try{return JSON.parse(sessionStorage.getItem(claveDemo(nombre)));}catch{return null;}}
const cfdiDisponible=()=>leerPestana('cfdi')!==false;
const resenasDemo=()=>[...resenas,...(leerPestana('encuestas')??[])];
const estadoResena=r=>leerPestana('moderacion')?.[r.id]??r.estado;
function contactoPublico(){
  return pagina(encabezado('ROLDAN SALONES','Contacto','Dirección, teléfono y perfiles ilustrativos; no son canales verificados del salón.')+
    `<section class="card stack narrow"><h2>Habla con el salón</h2><p>Av. Jardín Rosa 124, Col. Del Valle, CDMX.</p>
    <div class="actions"><a class="button" href="tel:${contactoSalon.telefono}">Llamar · ${contactoSalon.visible}</a>${botonWhatsApp()}</div>
    <div class="actions"><a class="text-link" href="${contactoSalon.instagram}" target="_blank" rel="noopener noreferrer">Instagram (muestra)</a><a class="text-link" href="${contactoSalon.facebook}" target="_blank" rel="noopener noreferrer">Facebook (muestra)</a></div>${mapaNegocio()}</section>`);
}
function listaEspera(){
  return pagina(encabezado('AGENDA DE MUESTRA','Lista de espera','Si no encuentras horario, ensaya cómo pedir un aviso cuando se libere un espacio.')+
    (navigator.onLine?`<form class="card narrow stack" data-form="espera"><label>Servicio<select name="servicio">${servicios.map(s=>`<option value="${s.id}" ${reserva.s?.id===s.id?'selected':''}>${s.nombre}</option>`).join('')}</select></label><label>Fecha desde la que puedes venir (opcional)<input type="date" name="fecha" min="${fechaClave(fechaAux(0))}"></label><label>Correo de ejemplo<input type="email" name="correo" required placeholder="clienta@example.com"></label><p class="note">No uses datos personales. No se guarda tu solicitud ni se envían avisos.</p><button>Simular inscripción</button></form>`:'<p class="note">La lista de espera necesita conexión.</p>'));
}
function encuesta(){
  return pagina(encabezado('DESPUÉS DE TU CITA','Cuéntanos cómo te fue','Encuesta de ejemplo para una visita ya realizada.')+
    `<form class="card narrow stack" data-form="encuesta"><label>Calificación<select name="estrellas"><option value="5">5 · Excelente</option><option value="4">4 · Muy bien</option><option value="3">3 · Bien</option><option value="2">2 · Puede mejorar</option><option value="1">1 · Mala</option></select></label><label>Comentario de muestra<textarea name="texto" required maxlength="300" rows="4"></textarea></label><p class="note">No incluyas datos personales. La reseña aparece como pendiente en el panel de esta pestaña.</p><button>Guardar reseña de muestra</button></form>`);
}
function enviarEncuesta(f){
  const d=new FormData(f),texto=d.get('texto').trim(),estrellas=Number(d.get('estrellas'));
  if(!texto||estrellas<1||estrellas>5)return;
  const envios=leerPestana('encuestas')??[];
  envios.push({id:'s-'+crypto.randomUUID(),nombre:'Clienta de muestra',estrellas,servicio:'Visita al salón',texto,estado:'Pendiente'});
  if(!guardarPestana('encuestas',envios)){aviso('No se pudo guardar en esta pestaña.');return;}
  f.reset();aviso('Gracias. Reseña de muestra enviada a moderación.');
}
const limpiarICS=s=>String(s).replaceAll('\\','\\\\').replace(/\r?\n/g,'\\n').replaceAll(';','\\;').replaceAll(',','\\,');
function generarICS({s,e,d,h}){
  const inicio=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),0,aMin(h)+6*60);
  const marca=m=>new Date(m).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Roldan Salones//Demo//ES','BEGIN:VEVENT',
    'UID:'+fechaClave(d)+'-'+h.replace(':','')+'-'+e.id+'@roldan.example','DTSTAMP:'+marca(Date.now()),
    'DTSTART:'+marca(inicio),'DTEND:'+marca(inicio+s.minutos*60000),
    'SUMMARY:'+limpiarICS('Demo Roldan: '+s.nombre),
    'DESCRIPTION:'+limpiarICS('Cita de muestra con '+e.nombre+'. No es una reserva real.'),
    'LOCATION:'+limpiarICS('Av. Jardín Rosa 124, Col. Del Valle, CDMX (de muestra)'),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function accionesConfirmacion(datos){
  const {s,e,d,h}=datos, ics='data:text/calendar;charset=utf-8,'+encodeURIComponent(generarICS(datos));
  return `<div class="actions"><a class="button secondary" download="cita-roldan-demo.ics" href="${escapar(ics)}">Agregar a mi calendario</a>${botonWhatsApp('Consultar por WhatsApp',`Hola, tengo una pregunta sobre una cita de ${s.nombre} con ${e.nombre}, el ${fechaTexto(d)} a las ${h} h.`)}</div>`;
}
