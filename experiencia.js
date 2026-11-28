'use strict';

let gestion={};
const perfilDemo=clientas.find(c=>c.id==='sofia');
const citaDemo=()=>{
  const cita={...citas.find(c=>c.estilista==='kary'),fecha:siguienteTurno('kary',1)};
  if(navigator.onLine){guardarLocal('cita-publica',cita);return cita;}
  return leerLocal('cita-publica')??cita;
};
const dateLocal=clave=>new Date(clave+'T12:00:00');
const resumenCitaDemo=()=>{const c=citaDemo();return 'Manicure en gel con Kary · '+fechaTexto(dateLocal(c.fecha))+' · '+c.hora+' h';};
const accionesCita=()=>'<div class="actions"><a class="button" href="#confirmar">Confirmar</a><a class="button secondary" href="#reprogramar">Reprogramar</a><a class="button secondary" href="#cancelar">Cancelar</a></div>';
function recordatorio(){
  return pagina(encabezado('24 HORAS ANTES','Recordatorio de cita','Vista previa de un correo. Esta demo no envía mensajes.')+
    `<article class="card email narrow stack"><span class="eyebrow">CORREO DE MUESTRA</span><p><strong>Para:</strong> sofia@example.com<br><strong>Asunto:</strong> Te esperamos mañana en Roldan Salones</p><h2>Hola, Sofía.</h2><p>${resumenCitaDemo()}</p><p>Av. Jardín Rosa 124, Col. Del Valle, CDMX (de muestra).</p><p><strong>Confirma tu asistencia</strong> para conservar el horario de muestra.</p>${accionesCita()}<p><a href="${enlaceWhatsApp('Hola, quiero revisar mi cita de muestra en Roldan Salones.')}" target="_blank" rel="noopener">Escribir por WhatsApp ↗</a></p></article><article class="card email narrow stack"><span class="eyebrow">2 HORAS ANTES · MUESTRA</span><h2>Tu cita está cerca</h2><p>${resumenCitaDemo()}</p><a href="#ubicacion">Ver dirección y horario ↗</a></article>`);
}
function gestionarCita(tipo){
  const cambio=tipo==='reprogramar', confirmar=tipo==='confirmar', titulo=cambio?'Reprogramar cita':confirmar?'Confirmar cita':'Cancelar cita';
  let cuerpo;
  if(!navigator.onLine)cuerpo='<p class="note">Estás sin conexión. Para confirmar, reprogramar o cancelar una cita necesitas internet.</p>';
  else if(gestion.terminado)cuerpo=`<div class="note" role="status">${cambio?'Nuevo horario de muestra: '+fechaTexto(gestion.dia)+' · '+gestion.hora+' h.':confirmar?'Confirmación de muestra.':'Cancelación de muestra.'} No se cambió una cita real.</div>`;
  else if(cambio){
    const {dia,hora}=gestion,e=estilistas[0],s=servicios[0],c=citaDemo();
    cuerpo=hora?`<p>${fechaTexto(dia)} · ${hora} h</p><button data-gestion="aplicar">Simular cambio de horario</button>`:dia
      ? opcionesCita('gestion-hora',horasLibres(e,s,dia).filter(h=>fechaClave(dia)!==c.fecha||h!==c.hora).map(h=>[h,h+' h','']))
      : opcionesCita('gestion-dia',diasCita.filter(d=>horasLibres(e,s,d).some(h=>fechaClave(d)!==c.fecha||h!==c.hora)).map(d=>[fechaClave(d),fechaTexto(d),'']));
    if(dia&&!gestion.terminado)cuerpo+='<button class="secondary" data-gestion="atras">← Elegir otro día</button>';
  }else cuerpo=`<p>${confirmar?'¿Confirmas que vendrás?':'¿Quieres cancelar esta cita?'}</p><button data-gestion="aplicar">${confirmar?'Simular confirmación':'Simular cancelación'}</button>`;
  return pagina(`<div class="flow">${encabezado('GESTIÓN DE MUESTRA',titulo,resumenCitaDemo())}<div class="stack">${cuerpo}<a class="button secondary" href="#mis-citas">Volver a mis citas</a></div></div>`);
}
function avanzarGestion(paso,valor){
  if(!navigator.onLine){render({enfocar:true});return;}
  if(paso==='gestion-dia')gestion.dia=diasCita.find(d=>fechaClave(d)===valor);
  if(paso==='gestion-hora')gestion.hora=valor;
  if(paso==='atras')gestion={};
  if(paso==='aplicar')gestion.terminado=true;
  render({enfocar:true});
}
function tarjetaLealtad(){
  const nivel=[...nivelesLealtad].reverse().find(n=>perfilDemo.puntos>=n.meta);
  return `<article class="loyalty-card stack"><span class="eyebrow light">CLUB ROLDAN · TARJETA DIGITAL</span><div><p>${perfilDemo.nombre}</p><strong>${perfilDemo.puntos} puntos</strong></div><div class="order-line"><span>Nivel ${nivel.nombre}</span><span class="badge">Muestra</span><span>RL-0084</span></div></article>`;
}
function lealtad(){
  return pagina(encabezado('CLUB ROLDAN','Lealtad','Acumula puntos con compras y servicios confirmados. Consulta beneficios y presenta tu tarjeta digital en recepción.')+
    `<div class="detail-grid">${tarjetaLealtad()}<div class="card stack"><h2>Cómo funciona</h2><p>Ejemplo: 1 punto por cada $20 MXN de compras o servicios confirmados. Los puntos y canjes de esta demo no son reales.</p><p>Tu próxima meta: ${nivelesLealtad[2].meta-perfilDemo.puntos} puntos para llegar a Rosa.</p></div></div><section class="gallery-section stack"><h2>Niveles y recompensas</h2><div class="cards">${nivelesLealtad.map(n=>`<article class="card stack"><span class="eyebrow">${n.meta} puntos</span><h3>${n.nombre}</h3><p>${n.recompensa}</p></article>`).join('')}</div></section>`);
}
function resenasInicio(){
  return `<section class="reviews"><div class="wrap section"><div class="section-head"><div><span class="eyebrow">VOCES ROLDAN · RESEÑAS DE MUESTRA</span><h2>Lo que cuentan nuestras clientas.</h2></div><a class="text-link" href="#galeria">Ver la galería ↗</a></div><div class="cards">${resenasDemo().filter(r=>estadoResena(r)==='Publicada').map(r=>`<figure class="card stack"><span class="review-stars" aria-label="${r.estrellas} de 5 estrellas">${'★'.repeat(r.estrellas)}</span><blockquote>“${escapar(r.texto)}”</blockquote><figcaption>${r.nombre} · ${r.servicio}</figcaption></figure>`).join('')}</div></div></section>`;
}
