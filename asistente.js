'use strict';

const preguntasAyuda=[
  ['Precios estimados',/precio|costo|rango|cuanto|cotiz/,'El cotizador muestra un rango en MXN con desglose. Cabello se cotiza por sesión y el salón confirma el total tras revisar tu historial y fotos.'],
  ['Duración',/duracion|tiempo|tarda|sesion|minutos/,'La duración cambia según el largo, técnica, retiro y diseño. El estimado indica los minutos y, para cabello, el número orientativo de sesiones.'],
  ['Gel, acrílico o semipermanente',/gel|acrilico|semipermanente|polygel|rubber|dip/,'El semipermanente aplica color a la uña natural. El gel constructor y el acrílico pueden reforzar o alargar; la decisión depende del estado de tus uñas, el largo y el mantenimiento.'],
  ['Cuidados',/cuidado|manten|lavar|despues/,'Sigue las indicaciones de tu estilista. Evita arrancar el esmalte y consulta qué protector de calor o rutina convienen para tu color.'],
  ['Balayage y decoloración',/decolor|balayage|rubio|mechas|henna/,'Balayage distribuye reflejos a mano alzada; decolorar aclara pigmento. Cabello oscuro, teñido o con henna puede requerir valoración, prueba de mechón y varias sesiones.'],
  ['Alergias y sensibilidad',/alerg|sensibil|irrita|hongo|lesion/,'No apliques productos sobre piel o uñas irritadas o con posible infección. Consulta a un profesional de salud si tienes síntomas y avisa al salón antes de reservar.'],
  ['Anticipos',/anticipo|deposito|apartar|pago/,'La tienda muestra el anticipo solo para productos seleccionados y el saldo restante. La demo no realiza cobros.'],
  ['Cancelar o cambiar cita',/cancel|reprogram|confirmar|cambiar|cita/,'En Mis citas o el recordatorio de 24 horas puedes probar cómo confirmar, reprogramar o cancelar. Si ya tienes una cita real, confirma la política con el salón.']
];
const dialogoAyuda=document.querySelector('#chat-cotizaciones');
function mensajeAyuda(quien,texto){
  const p=document.createElement('p');p.className=quien==='Tú'?'chat-propio':'chat-respuesta';
  p.textContent=quien+': '+texto;document.querySelector('#chat-mensajes').append(p);
  p.scrollIntoView({block:'nearest'});
}
function contestarAyuda(pregunta,indice){
  const texto=pregunta.trim().slice(0,240);if(!texto)return;
  mensajeAyuda('Tú',texto);
  const n=texto.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(), p=preguntasAyuda[indice]??preguntasAyuda.find(([,re])=>re.test(n));
  if(p)mensajeAyuda('Asistente',p[2]);
  else{mensajeAyuda('Asistente','No tengo una respuesta segura. Para casos especiales, prepara una cotización personalizada o continúa con una persona por WhatsApp.');document.querySelector('#chat-humano').hidden=false;}
}
function abrirAyuda(){
  if(!dialogoAyuda.open)dialogoAyuda.show();
  dialogoAyuda.querySelector('input').focus();
}
document.querySelector('#chat-opciones').innerHTML=preguntasAyuda.map(([p],i)=>`<button class="secondary compact" type="button" data-faq="${i}">${p}</button>`).join('');
document.querySelector('#chat-humano').innerHTML=botonWhatsApp('Hablar con el salón','Hola, necesito ayuda con una cotización de Roldan Salones.')+' <a class="text-link" data-cerrar-chat href="#cotizar/personalizada">Cotización personalizada ↗</a>';
document.addEventListener('click',e=>{
  if(e.target.closest('[data-abrir-chat]'))abrirAyuda();
  if(e.target.closest('[data-cerrar-chat]'))dialogoAyuda.close();
  const chip=e.target.closest('[data-faq]');
  if(chip)contestarAyuda(preguntasAyuda[chip.dataset.faq][0],chip.dataset.faq);
});
document.querySelector('#chat-form').addEventListener('submit',e=>{e.preventDefault();const i=e.target.elements.pregunta;contestarAyuda(i.value);i.value='';i.focus();});
