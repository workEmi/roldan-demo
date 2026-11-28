'use strict';

const casillaLegal=()=>'<label class="check"><input type="checkbox" name="legal" required> He leído el aviso de privacidad y acepto los términos de esta simulación.</label><div class="actions"><a href="#privacidad" target="_blank" rel="noopener">Aviso de privacidad ↗</a><a href="#terminos" target="_blank" rel="noopener">Términos ↗</a><a href="#politicas" target="_blank" rel="noopener">Cancelaciones y canjes ↗</a></div>';
const legales={
privacidad:['Aviso de privacidad',[
 ['Aviso simplificado','Roldan Salones es un nombre de muestra. Esta demo no pide datos reales. En producción, el responsable identificado en el aviso integral usaría los datos para atender citas, ventas, cobros y facturas. Los datos sensibles requieren un consentimiento específico y los avisos promocionales son optativos.'],
 ['Aviso integral · plantilla','Antes de publicar, sustituir [razón social, domicilio y correo de privacidad] por los del responsable. Categorías previstas: identificación, contacto, datos fiscales, historial de servicio y evidencias. Alergias y salud son datos sensibles; fotos y firmas pueden identificar. No usar marketing ni publicar fotos sin autorización separada.'],
 ['Finalidades, resguardo y transferencias','Usar únicamente lo necesario para prestar el servicio. Identificar encargados y transferencias aplicables (pago, PAC, correo), base y aviso, plazos de conservación, eliminación y medidas de acceso; no incluir datos de tarjeta. Los plazos definitivos requieren revisión legal.'],
 ['Derechos ARCO y revocación','Solicitar acceso, rectificación, cancelación u oposición, limitar uso o revocar el consentimiento en [correo de privacidad], indicando el derecho y proporcionando solo lo necesario para acreditar identidad. El responsable informará procedimiento y plazos legales. Los cambios se comunicarán en esta página.'],
 ['Cookies y analítica','La demo usa caché y almacenamiento local para preferencias y operación simulada. No carga GA4 ni Meta Pixel. Si se habilitan en producción, mostrar el aviso, ofrecer aceptar o rechazar antes de cargar etiquetas no esenciales y permitir cambiar esa elección.']
]],
terminos:['Términos y condiciones',[
 ['Demostración','No se confirman citas, registran compras ni procesan pagos reales. El contenido, tiempos, precios y fotografías ilustrativas son de muestra.'],
 ['Servicios, precios y pagos','En producción se debe confirmar alcance y precio final antes de reservar o cobrar; mostrar impuestos, anticipos, saldo, métodos de pago y condiciones del servicio. Las cotizaciones automáticas son estimaciones y no sustituyen la valoración.'],
 ['Atención y reclamaciones','Publicar datos del proveedor y canal real de contacto, entrega, devoluciones y plazos de respuesta. Estas condiciones no limitan derechos irrenunciables de la clienta.']
]],
politicas:['Políticas de cita, anticipos y canje',[
 ['Cambios y cancelaciones','Ejemplo a revisar: permitir cambios con al menos 24 horas. Mostrar el límite, el importe y la regla de devolución antes de aceptar; explicar ausencias, cambios por parte del salón, fuerza mayor y reembolsos al medio de pago. No cobrar nada en esta demo.'],
 ['Cupones','Verificar vigencia, mínimo, ámbito, usos totales y por clienta. Un código a la vez; el descuento no puede superar el total. Publicar la regla en cancelaciones y devoluciones antes de vender.'],
 ['Tarjetas de regalo y prepagos','Informar saldo, vigencia, transmisión, canje parcial y qué pasa si el servicio no está disponible. El saldo no equivale a efectivo. Los códigos y saldos de esta demo no son canjeables.']
]]
};
function paginaLegal(id){
  const [titulo,secciones]=legales[id];
  return pagina(encabezado('PLANTILLAS · REVISIÓN LEGAL PENDIENTE',titulo,'Borrador ilustrativo. No es asesoría legal ni un aviso vigente; revisar con un abogado conforme a la LFPDPPP y normativa aplicable.')+
    '<article class="card narrow stack">'+secciones.map(([h,p])=>'<section><h2>'+h+'</h2><p>'+p+'</p></section>').join('')+'</article>');
}
