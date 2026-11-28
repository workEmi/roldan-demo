'use strict';
const ayudaAgendaActiva=()=>leerLocal('agenda-legible')===true;
function aplicarAyudaAgenda(){document.documentElement.toggleAttribute('data-agenda-legible',ayudaAgendaActiva());}
aplicarAyudaAgenda();
const solicitudesLlamada=()=>leerPestana('solicitudes-llamada')??[];
function controlesAgenda(){
  return `<div class="actions agenda-ayuda" aria-label="Ayuda para reservar"><button type="button" class="secondary" data-letra-agenda aria-pressed="${ayudaAgendaActiva()}">Letra grande y contraste</button>${'speechSynthesis' in window?'<button type="button" class="secondary" data-lectura-agenda>Escuchar este paso</button>':''}<a href="#llamada" class="button secondary">Prefiero que me llamen</a></div>`;
}
function vistaLlamada(){
  return pagina(encabezado('AYUDA PARA RESERVAR','Solicitar una llamada','Demostración: no se realizan llamadas. No ingreses un número real.')+
    '<form class="card narrow stack" data-form="pedir-llamada"><label>Nombre de muestra<input name="nombre" required maxlength="60"></label><label>Teléfono de muestra<input name="telefono" type="tel" inputmode="tel" required maxlength="20" placeholder="55 0100 0100"></label><label>Horario preferido<select name="cuando"><option>Mañana</option><option>Tarde</option></select></label>'+casillaLegal()+'<button>Guardar petición de muestra</button></form>');
}
function solicitarLlamada(f){
  const d=Object.fromEntries(new FormData(f));
  if(!navigator.onLine||!d.nombre.trim()||!/^\d{10}$/.test(d.telefono.replace(/[ ()-]/g,''))){aviso('Revisa el número de muestra de 10 dígitos y la conexión.');return;}
  if(guardarPestana('solicitudes-llamada',[...solicitudesLlamada(),d])){f.reset();aviso('Solicitud de muestra visible en Hoy de esta pestaña. No se realizará una llamada.');}
}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-letra-agenda],[data-lectura-agenda]');if(!b)return;
  if(b.hasAttribute('data-letra-agenda')){
    guardarLocal('agenda-legible',!ayudaAgendaActiva());aplicarAyudaAgenda();
    b.setAttribute('aria-pressed',String(ayudaAgendaActiva()));return;
  }
  const flujo=b.closest('.flow'), texto=[flujo.querySelector('h1').textContent,...[...flujo.querySelectorAll('.choice strong')].map(a=>a.textContent)].join('. ');
  speechSynthesis.cancel();
  const lectura=new SpeechSynthesisUtterance(texto);lectura.lang='es-MX';lectura.rate=.9;speechSynthesis.speak(lectura);
});
window.addEventListener('hashchange',()=>window.speechSynthesis?.cancel());
