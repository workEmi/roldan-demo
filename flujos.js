'use strict';

let reserva={paso:0}, cot={tipo:null,paso:0,respuestas:{},foto:null,color:'#b63577',puntos:[],lectura:0};
const diasCita=Array.from({length:14},(_,i)=>fechaAux(i));
const pasosCita=['Servicio','Estilista','Día','Horario','Tus datos','Confirmación'];
function reiniciarCita(){reserva={paso:0};}
function opcionesCita(paso,opciones){
  return `<div class="choice-grid">${opciones.map(([valor,nombre,detalle])=>`<button class="choice" data-paso="${paso}" value="${valor}"><strong>${nombre}</strong>${detalle?`<small>${detalle}</small>`:''}<span aria-hidden="true">→</span></button>`).join('')}</div>`;
}
function agendar(id){
  if(!navigator.onLine)return pagina(encabezado('RESERVA DE MUESTRA','Agendar cita')+notaSinConexion()+'<a class="button" href="#mis-citas">Ver mis citas</a>');
  if(id&&!reserva.s){
    const sugerido=elegirReserva(id);
    if(sugerido.s)reserva={...sugerido,paso:sugerido.e?2:1};
  }
  const {paso,e,d,h,datos}=reserva, s=servicioReserva();
  const titulos=['¿Qué servicio necesitas?','¿Quién te atiende?','¿Qué día te queda bien?','¿A qué hora puedes venir?','¿Con quién nos comunicamos?','Así se vería tu confirmación'];
  const agenda=disponibilidadPublica();
  let cuerpo;
  if(paso===0)cuerpo=opcionesCita('servicio',servicios.map(x=>[x.id,x.nombre,`${x.tipo} · ${x.minutos} min · desde ${dinero(x.precio)}`]));
  if(paso===1)cuerpo='<details class="card"><summary>Agregar otro servicio de la misma especialidad</summary><div class="actions">'+servicios.filter(x=>x.tipo===s.tipo).map(x=>'<button class="secondary" data-paso="extra" value="'+x.id+'" aria-pressed="'+(x.id===reserva.extra)+'">'+(x.id===s.id?'Solo '+s.nombre:x.nombre)+'</button>').join('')+'</div><p>Para reunir cabello y uñas, pide ayuda al salón.</p></details>'+opcionesCita('estilista',estilistas.filter(x=>x.tipo===s.tipo&&diasCita.some(dia=>horasLibres(x,s,dia,agenda).length)).map(x=>[x.id,x.nombre,x.tipo]));
  if(paso===2)cuerpo=opcionesCita('dia',diasCita.filter(dia=>horasLibres(e,s,dia,agenda).length).map(dia=>[fechaClave(dia),fechaTexto(dia),'']));
  if(paso===3)cuerpo=opcionesCita('hora',horasLibres(e,s,d,agenda).map(hora=>[hora,hora+' h','']));
  if(paso===4)cuerpo=contacto('reserva','Ver confirmación de muestra →',codigoCupon(reserva.datos?.cupon)+'<label>Si reservas para alguien más, nombre de muestra (opcional)<input name="asistente" maxlength="60"></label><label>Repetir cada<select name="recurrencia"><option value="0">No repetir</option>'+[1,2,3,4,6,8,12].map(n=>'<option value="'+n+'">'+n+(n===1?' semana':' semanas')+' · 3 visitas</option>').join('')+'</select></label><p class="note">Anticipo de ejemplo: '+monedaExacta(anticipoCita(s))+'. El total definitivo depende del cupón y de la política de ausencias. No se realiza ningún cobro.</p>');
  if(paso===5)cuerpo=`<div class="note">Cita de muestra guardada en esta pestaña. No se enviaron correos.</div><article class="card email stack"><span class="eyebrow">VISTA PREVIA DEL CORREO</span><p><strong>Para:</strong> ${escapar(datos.correo)}<br><strong>Copia para:</strong> ${e.nombre} · ${e.email}<br><strong>Asunto:</strong> Confirmación de cita · Roldan Salones</p><h2>¡Gracias, ${escapar(datos.nombre)}!</h2><dl><dt>Servicio</dt><dd>${s.nombre}</dd><dt>Estilista</dt><dd>${e.nombre}</dd><dt>Fecha y hora</dt><dd>${fechaTexto(d)} · ${h} h</dd><dt>Duración estimada</dt><dd>${s.minutos} minutos${reserva.extra?' (incluye 10 min de preparación)':''}</dd>${datos.asistente?'<dt>Atiende a</dt><dd>'+escapar(datos.asistente)+'</dd>':''}<dt>Dirección</dt><dd>Av. Jardín Rosa 124, Col. Del Valle, CDMX (de muestra)</dd></dl></article><a class="button" href="#inicio">Volver al inicio</a>`;
  if(paso>=1&&paso<=3)cuerpo+=(cuerpo.includes('class="choice"')?'':'<p class="note">No hay horarios en este momento.</p>')+'<a class="button secondary" href="#espera">No encuentro horario · Lista de espera</a>';
  if(paso===5){const p=reserva.precio;cuerpo+=`<div class="card stack"><h2>Detalle de la cita</h2><p>Total ${monedaExacta(p.total)}${p.cupon?` · Cupón ${escapar(p.cupon)}: −${monedaExacta(p.descuento)}`:''}</p><p>Anticipo de muestra ${monedaExacta(p.anticipo)} · saldo ${monedaExacta(p.saldo)}. No se cobró.</p></div>`+(reserva.enlace?'<a class="button secondary" href="#anticipo/'+reserva.enlace+'">Abrir enlace de pago de muestra ↗</a>':'')+recomendadosServicio(s.tipo)+accionesConfirmacion({s,e,d,h});}
  const resumen=[s?.nombre,e?.nombre,d&&fechaTexto(d),h&&h+' h',reserva.rango&&'Estimado vinculado: '+reserva.rango].filter(Boolean).join(' · ');
  return pagina(`<div class="flow"><p class="eyebrow">AGENDA EN LÍNEA · PASO ${paso+1} DE 6 · ${pasosCita[paso]}</p><progress max="6" value="${paso+1}" aria-label="Progreso de la cita"></progress>${encabezado('RESERVA DE MUESTRA',titulos[paso],resumen)}${controlesAgenda()}<div class="stack">${cuerpo}</div>${paso>0&&paso<5?'<button class="secondary back" data-paso="atras">← Regresar</button>':''}</div>`);
}
function servicioReserva(){
  const s=reserva.s, extra=servicios.find(x=>x.id===reserva.extra);
  return extra?{...s,nombre:s.nombre+' + '+extra.nombre,precio:s.precio+extra.precio,minutos:s.minutos+extra.minutos+10}:s;
}
function pasoCita(accion,valor){
  if(accion==='extra'&&reserva.paso===1){
    const extra=servicios.find(x=>x.id===valor);
    if(extra?.tipo===reserva.s.tipo){reserva.extra=extra.id===reserva.s.id?null:extra.id;render({enfocar:true});}
    return;
  }
  if(accion==='atras'){
    if(reserva.paso===1&&location.hash.includes('/')){location.hash='agendar';return;}
    reserva.paso--;
    if(reserva.paso<=3)delete reserva.h;
    if(reserva.paso<=2)delete reserva.d;
    if(reserva.paso<=1)delete reserva.e;
    if(reserva.paso===0){delete reserva.s;delete reserva.extra;}
  } else {
    if(accion==='servicio')reserva.s=servicios.find(x=>x.id===valor);
    if(accion==='estilista')reserva.e=estilistas.find(x=>x.id===valor);
    if(accion==='dia')reserva.d=diasCita.find(x=>fechaClave(x)===valor);
    if(accion==='hora')reserva.h=valor;
    reserva.paso++;
  }
  render({enfocar:true});
}
const anticipoBase=id=>id==='color'?150:id==='acrilico'?100:0;
const anticipoCita=s=>anticipoBase(s.id)+anticipoBase(reserva.extra);
function reservar(f){
  if(!navigator.onLine){render({enfocar:true});return;}
  const datos=Object.fromEntries(new FormData(f)), identidad=datos.correo.trim().toLowerCase();
  if(!f.elements.legal.checked)return;
  const servicio=servicioReserva();
  const registro=guardarReservaAvanzada(servicio,datos);
  if(!registro)return;
  const c=evaluarCupon(datos.cupon,'servicio',servicio.precio,identidad,reserva.canje??null);
  if(c.error){aviso(c.error);f.elements.cupon.focus();return;}
  const canje=usarCupon(c,identidad,reserva.canje??null);
  if(!canje){aviso('No pudimos guardar el canje de muestra.');return;}
  reserva.canje=c.codigo?canje:null;
  reserva.datos=datos;
  const total=centavos(servicio.precio-c.descuento), anticipo=Math.min(total,Math.max(0,centavos(anticipoCita(servicio)-c.descuento),anticipoReincidencia(identidad,total)));
  reserva.enlace=enlaceAnticipo(anticipo);
  if(!guardarPestana('reservas-v2',[...historialReservas(),{...registro,enlace:reserva.enlace}])){aviso('No se pudo guardar la reserva de muestra.');return;}
  reserva.precio={total,anticipo,saldo:centavos(total-anticipo),cupon:c.codigo,descuento:c.descuento};
  reserva.paso=5;
  render({enfocar:true});
}
const marcasBase=[[178,103],[229,71],[277,63],[320,86],[366,136]];
function dibujarLienzo(){
  const cv=document.querySelector('#lienzo');if(!cv)return;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#f4e0eb';ctx.fillRect(0,0,520,300);
  if(cot.foto){
    const escala=Math.min(520/cot.foto.width,300/cot.foto.height);
    const w=cot.foto.width*escala,h=cot.foto.height*escala;
    ctx.drawImage(cot.foto,(520-w)/2,(300-h)/2,w,h);
  }else{
    ctx.fillStyle='#daa78f';
    ctx.fill(new Path2D('M214 300 Q191 273 167 238 L125 179 Q115 153 139 151 Q152 148 172 176 L183 193 L156 107 Q151 83 172 81 Q188 80 194 103 L218 167 L209 76 Q207 48 228 47 Q248 46 250 74 L258 166 L257 67 Q257 40 277 40 Q297 41 297 66 L297 168 L300 88 Q303 63 321 64 Q341 68 339 91 L333 179 L349 134 Q357 110 374 116 Q391 124 381 150 L366 207 Q359 262 325 300 Z'));
  }
  const marcas=cot.foto?cot.puntos:[...marcasBase,...cot.puntos];
  const r=cot.respuestas;
  for(const [x,y] of marcas){
    ctx.save();ctx.translate(x,y);
    const largo=r.largo==='Largo'?21:r.largo==='Medio'?17:13, forma=r.forma;
    ctx.beginPath();
    if(forma==='Cuadrada')ctx.rect(-11,-largo,22,largo*2);
    else if(forma==='Squoval')ctx.roundRect(-11,-largo,22,largo*2,5);
    else if(forma==='Stiletto'){ctx.moveTo(0,-largo);ctx.quadraticCurveTo(12,-2,10,largo);ctx.lineTo(-10,largo);ctx.quadraticCurveTo(-12,-2,0,-largo);}
    else if(forma==='Coffin'){ctx.moveTo(-8,-largo);ctx.lineTo(8,-largo);ctx.lineTo(12,largo);ctx.lineTo(-12,largo);ctx.closePath();}
    else ctx.ellipse(0,0,forma==='Almendra'?9:11,largo,forma==='Almendra'?.12:0,0,Math.PI*2);
    ctx.fillStyle=cot.color;ctx.globalAlpha=r.tipo==='Semipermanente'?.65:.87;ctx.fill();ctx.clip();ctx.globalAlpha=1;
    if(['Francés','Baby boomer'].includes(r.decoracion)){ctx.fillStyle='#fff6fa';ctx.fillRect(-12,-largo,24,6);}
    else if(['Brillo','Diseño personalizado','Piedras','Stickers','3D','Encapsulado'].includes(r.decoracion)){
      ctx.fillStyle='#ffe9c5'; for(const [dx,dy] of [[-4,-4],[4,4],[0,10],[5,-9]]){ctx.beginPath();ctx.arc(dx,dy,1.6,0,Math.PI*2);ctx.fill();}
    }
    ctx.restore();
  }
}
function prepararLienzo(){
  const cv=document.querySelector('#lienzo');if(!cv)return;
  dibujarLienzo();
  if(!cv.hasAttribute('tabindex'))return;
  let punto=[260,150];
  const marcar=(x,y)=>{if(cot.puntos.length<20){cot.puntos.push([x,y]);dibujarLienzo();}};
  cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect();marcar((e.clientX-b.left)*520/b.width,(e.clientY-b.top)*300/b.height);});
  cv.addEventListener('keydown',e=>{
    const teclas={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
    if(e.key==='Enter'||e.key===' '){e.preventDefault();marcar(...punto);return;}
    if(!Object.hasOwn(teclas,e.key))return;
    e.preventDefault();const [x,y]=teclas[e.key];
    punto=[Math.max(0,Math.min(520,punto[0]+x)),Math.max(0,Math.min(300,punto[1]+y))];
    dibujarLienzo();const ctx=cv.getContext('2d');ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(punto[0]-9,punto[1]-9,18,18);
  });
  document.querySelector('#limpiar-lienzo').addEventListener('click',()=>{cot.puntos=[];dibujarLienzo();});
}
function actualizarFoto(input){
  if(input.id==='tono-cot'){cot.color=input.value;cot.respuestas.color=input.value;dibujarLienzo();return;}
  if(input.id!=='foto-cot')return;
  if(!input.files[0]){nombreFoto(input);return;}
  const f=input.files[0], actual=cot, lectura=++cot.lectura;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){aviso('Selecciona una foto JPG, PNG o WebP de hasta 8 MB.');input.value='';nombreFoto(input);return;}
  nombreFoto(input,f.name);
  const url=URL.createObjectURL(f), img=new Image();
  img.onload=()=>{
    URL.revokeObjectURL(url);
    if(actual!==cot||lectura!==cot.lectura)return;
    const reducido=document.createElement('canvas'), escala=Math.min(1,1000/Math.max(img.width,img.height));
    reducido.width=Math.max(1,Math.round(img.width*escala));reducido.height=Math.max(1,Math.round(img.height*escala));
    reducido.getContext('2d').drawImage(img,0,0,reducido.width,reducido.height);
    const foto=new Image();
    foto.onload=()=>{if(actual!==cot||lectura!==cot.lectura)return;cot.foto=foto;cot.puntos=[];const previa=document.querySelector('#foto-previa');if(previa){previa.src=foto.src;previa.hidden=false;}dibujarLienzo();};
    foto.src=reducido.toDataURL('image/jpeg',.88);
  };
  img.onerror=()=>{URL.revokeObjectURL(url);if(actual===cot&&lectura===cot.lectura)aviso('No pudimos abrir esa foto. Prueba con otra.');};
  img.src=url;
}
