'use strict';

const versionConsentimiento='QUIM-01';
let firmaActiva=false, trazo;
function consentimiento(){
  const guardado=negocioDemo().consentimientos['R-103'];
  return pagina(encabezado('CITA R-103 · DEMO','Consentimiento para servicio químico','Formato ilustrativo. No ingreses tu nombre, una firma real ni información médica.')+
    '<form class="card narrow stack" data-form="consentir"><p>Ejemplo de coloración con Marisol. Los productos pueden causar irritación, alergia o daño al cabello. Puedo pedir información, solicitar una prueba cuando proceda, elegir otra opción o no continuar. El resultado no está garantizado.</p><label class="check"><input type="checkbox" name="acepto" required> Entendí la información de muestra y simulo mi consentimiento.</label>'+casillaLegal()+'<div><strong>Firma de práctica</strong><p id="firma-ayuda">Dibuja un trazo ficticio o elige la alternativa de teclado.</p><canvas id="firma" width="480" height="130" aria-describedby="firma-ayuda" aria-label="Área para un trazo ficticio"></canvas><div class="actions"><button type="button" class="secondary" data-teclado-firma>Usar firma de muestra</button><button type="button" class="secondary" data-limpiar-firma>Borrar</button></div><p id="firma-estado" role="status"></p></div><button>Registrar consentimiento de muestra</button>'+
    (guardado?'<p class="note">Consentimiento de muestra registrado para R-103 (versión '+versionConsentimiento+'). No se guardó la imagen del trazo.</p>':'')+'<a class="text-link" href="#mis-citas">Volver sin firmar ↗</a></form>');
}
function prepararFirma(){
  firmaActiva=false;trazo=null;
  const canvas=document.querySelector('#firma'),ctx=canvas.getContext('2d');
  function punto(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*canvas.width/b.width,(e.clientY-b.top)*canvas.height/b.height];}
  canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;canvas.setPointerCapture(e.pointerId);trazo=punto(e);});
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary||!trazo)return;
    const p=punto(e);ctx.strokeStyle=getComputedStyle(canvas).color;ctx.lineWidth=2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(...trazo);ctx.lineTo(...p);ctx.stroke();trazo=p;
    if(!firmaActiva)aviso('');
    firmaActiva=true;document.querySelector('#firma-estado').textContent='Trazo de práctica listo.';
  });
  for(const evento of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evento,()=>{trazo=null;});
}
function reiniciarFirma(){
  const c=document.querySelector('#firma');c.getContext('2d').clearRect(0,0,c.width,c.height);firmaActiva=false;
  aviso('');
  document.querySelector('#firma-estado').textContent='Firma de práctica borrada.';
}
function firmaTeclado(){
  reiniciarFirma();firmaActiva=true;document.querySelector('#firma-estado').textContent='Firma de muestra seleccionada por teclado.';
}
function guardarConsentimiento(f){
  if(!firmaActiva||!f.elements.acepto.checked||!f.elements.legal.checked){document.querySelector('#firma-estado').textContent='Marca la aceptación y agrega una firma de práctica.';return;}
  const e=negocioDemo();
  e.consentimientos['R-103']={version:versionConsentimiento,fecha:new Date().toISOString()};
  if(guardarNegocio(e,'Consentimiento ficticio de R-103 registrado')){render({enfocar:true});aviso('Consentimiento de muestra registrado.');}
}
