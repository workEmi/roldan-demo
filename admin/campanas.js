'use strict';

const listaSegmentos=[['inactivas','Inactivas · sin visita en los últimos 30 días'],['frecuentes','Frecuentes · desde 80 puntos'],['todas','Todas las inscritas en la muestra']];
const consentidasDemo=new Set(['gabriela','sofia']);
function segmentoCorreo(id){
  const corte=fechaClave(fechaAux(-30));
  return clientas.filter(c=>consentidasDemo.has(c.id)&&(id==='todas'||id==='inactivas'&&!c.historial.some(([d])=>d>=corte)||id==='frecuentes'&&c.puntos>=80));
}
function formCampanaCorreo(){
  const c=leerPestana('campana-correo');
  return '<form class="card stack" data-form="campana-correo"><h2>Correo segmentado · vista previa SMTP</h2><p>Solo destinatarias ficticias con permiso en el ejemplo. En producción se usaría el SMTP de un buzón existente sujeto a su cuota, con bajas y sin WhatsApp API. Aquí no se envía correo.</p>'+
    selector('Segmento','segmento',listaSegmentos,c?.segmento)+input('Asunto','asunto','text',c?.asunto,'required maxlength="80"')+
    '<label>Mensaje<textarea name="texto" required maxlength="500">'+escapar(c?.texto)+'</textarea></label>'+check('Generar cupón de recuperación del 10% (solo inactivas)','recuperar',false)+'<button>Preparar simulación</button></form>'+
    (c?caja('Vista previa · ningún correo enviado','<p><strong>'+escapar(c.asunto)+'</strong> · '+c.destinos.length+' destinatarias</p><p>'+escapar(c.texto)+'</p>'+(c.codigo?'<p>Cupón privado: <strong>'+c.codigo+'</strong> · vence en 30 días.</p>':'')+'<ul>'+c.destinos.map(d=>'<li>'+escapar(d)+'</li>').join('')+'</ul>'):'');
}
function simularCampanaCorreo(f){
  if(!puedeAbrir(sesionAdmin(),'campanas'))return;
  const d=new FormData(f),segmento=d.get('segmento'),asunto=d.get('asunto').trim(),texto=d.get('texto').trim();
  if(!listaSegmentos.some(([id])=>id===segmento)||!asunto||!texto)return;
  const destinos=segmentoCorreo(segmento).map(c=>c.email);
  let codigo='';
  if(d.has('recuperar')){
    if(segmento!=='inactivas'||!destinos.length){aviso('El cupón requiere un segmento no vacío de clientas inactivas.');return;}
    codigo='VUELVE-'+crypto.randomUUID().slice(0,8).toUpperCase();
    const nuevo={codigo,tipo:'porcentaje',valor:10,minimo:300,desde:fechaClave(fechaAux(0)),hasta:fechaClave(fechaAux(30)),maximo:destinos.length,persona:1,ambito:'servicio',activo:true,invitados:destinos};
    if(!guardarPestana('cupones',[...cuponesDemo(),nuevo])){aviso('No se pudo generar el cupón.');return;}
  }
  if(guardarPestana('campana-correo',{segmento,asunto,texto,destinos,codigo})){render();aviso('Vista previa SMTP preparada. No se envió nada.');}
}
function formAusencias(){
  const p=politicaAusencias();
  return '<form class="card stack" data-form="politica-ausencias"><h2>Anticipo por ausencias</h2><p>Se aplica al confirmar la cita de muestra si la clienta ficticia supera el umbral o tiene requisito manual. No se cobra automáticamente.</p>'+
    check('Aplicar política de ausencias','activa',p.activa)+input('Faltas para exigir anticipo','faltas','number',p.faltas,'required min="1" max="20"')+
    input('Anticipo mínimo (%)','porcentaje','number',p.porcentaje,'required min="1" max="100"')+'<a href="#ausencias">Consultar ausencias ↗</a><button>Guardar política de muestra</button></form>';
}
function guardarPoliticaAusencias(f){
  if(!puedeAbrir(sesionAdmin(),'configuracion'))return;
  const d=new FormData(f),faltas=Number(d.get('faltas')),porcentaje=Number(d.get('porcentaje'));
  if(!Number.isInteger(faltas)||faltas<1||faltas>20||!Number.isInteger(porcentaje)||porcentaje<1||porcentaje>100)return;
  if(guardarLocal('politica-ausencias',{activa:d.has('activa'),faltas,porcentaje}))aviso('Política de ausencias guardada en este navegador.');
}
