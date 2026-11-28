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
function gestionarCita(tipo,id){
  const local=id&&historialReservas().find(c=>c.id===id&&c.estado!=='Cancelada');
  if(id&&!local)return pagina(encabezado('TU AGENDA','Cita no disponible')+'<a href="#mis-citas">Volver a mis citas</a>');
  const cambio=tipo==='reprogramar', confirmar=tipo==='confirmar', titulo=cambio?'Reprogramar cita':confirmar?'Confirmar cita':'Cancelar cita';
  let cuerpo;
  if(!navigator.onLine)cuerpo='<p class="note">Estás sin conexión. Para confirmar, reprogramar o cancelar una cita necesitas internet.</p>';
  else if(gestion.terminado)cuerpo=`<div class="note" role="status">${cambio?'Nuevo horario de muestra: '+fechaTexto(gestion.dia)+' · '+gestion.hora+' h.':confirmar?'Confirmación de muestra.':'Cancelación de muestra.'} No se cambió una cita real.</div>`;
  else if(cambio){
    const {dia,hora}=gestion,e=estilistas.find(e=>e.id===local?.estilista)??estilistas[0],base=servicios.find(s=>s.id===local?.servicio)??servicios[0],s={...base,minutos:local?.minutos??base.minutos},c=local?.turnos[0]??citaDemo();
    const disponibles=d=>horariosCambioCita(e,s,d,local,c);
    cuerpo=hora?`<p>${fechaTexto(dia)} · ${hora} h</p><button data-gestion="aplicar">Simular cambio de horario</button>`:dia
      ? opcionesCita('gestion-hora',disponibles(dia).map(h=>[h,h+' h','']))
      : opcionesCita('gestion-dia',diasCita.filter(d=>disponibles(d).length).map(d=>[fechaClave(d),fechaTexto(d),'']));
    if(dia&&!gestion.terminado)cuerpo+='<button class="secondary" data-gestion="atras">← Elegir otro día</button>';
  }else cuerpo=`<p>${confirmar?'¿Confirmas que vendrás?':'¿Quieres cancelar esta cita?'}</p><button data-gestion="aplicar">${confirmar?'Simular confirmación':'Simular cancelación'}</button>`;
  return pagina(`<div class="flow">${encabezado('GESTIÓN DE MUESTRA',titulo,local?'Serie o cita guardada en esta pestaña':resumenCitaDemo())}<div class="stack">${cuerpo}<a class="button secondary" href="#mis-citas">Volver a mis citas</a></div></div>`);
}
function fechasCambioCita(dia,c){
  return Array.from({length:c.turnos.length},(_,i)=>{const d=new Date(dia);d.setDate(d.getDate()+7*c.semanas*i);return d;});
}
function horariosCambioCita(e,s,d,local,c){
  const agenda=disponibilidadPublica(local?[local.id]:[]);
  return horasLibres(e,s,d,agenda).filter(h=>(fechaClave(d)!==c.fecha||h!==c.hora)&&(!local||fechasCambioCita(d,local).every(dia=>horasLibres(e,s,dia,agenda).includes(h))));
}
function avanzarGestion(paso,valor){
  if(!navigator.onLine){render({enfocar:true});return;}
  if(paso==='gestion-dia')gestion.dia=diasCita.find(d=>fechaClave(d)===valor);
  if(paso==='gestion-hora')gestion.hora=valor;
  if(paso==='atras')gestion={};
  if(paso==='aplicar'){
    const [,id]=location.hash.slice(1).split('/');
    if(id){
      const lista=historialReservas(), c=lista.find(x=>x.id===id&&x.estado!=='Cancelada'),{dia,hora}=gestion;
      if(!c||!dia||!horariosCambioCita(estilistas.find(e=>e.id===c.estilista),{minutos:c.minutos},dia,c,c.turnos[0]).includes(hora)){aviso('El horario dejó de estar disponible.');return;}
      const cambio={...c,estado:'Pendiente',turnos:fechasCambioCita(dia,c).map(d=>({fecha:fechaClave(d),hora}))};
      if(!guardarPestana('reservas-v2',lista.map(x=>x.id===id?cambio:x))){aviso('No se pudo guardar el cambio de muestra.');return;}
    }
    gestion.terminado=true;
  }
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
