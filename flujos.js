'use strict';

let reserva={paso:0}, cot={tipo:null,paso:0,respuestas:{},foto:null,color:'#b63577',puntos:[],lectura:0};
const diasCita=Array.from({length:14},(_,i)=>fechaAux(i));
const pasosCita=['Servicio','Estilista','Día','Horario','Tus datos','Confirmación'];
const preguntas={
  cabello:[
    ['largo','¿Qué largo tiene tu cabello?',['Corto','Medio','Largo','Muy largo']],
    ['servicio','¿Qué servicio buscas?',['Tinte','Mechas','Balayage','Decoloración']],
    ['actual','¿Cuál es tu color actual?',['Negro','Castaño','Rubio','Canoso','Otro']],
    ['deseado','¿Qué color te gustaría?',null],
    ['tratamientos','¿Te hiciste algún tratamiento recientemente?',['Ninguno','Tinte','Decoloración','Alisado u otro']]
  ],
  unas:[
    ['tipo','¿Qué tipo de uñas prefieres?',['Acrílico','Gel','Semipermanente']],
    ['largo','¿Qué largo te gustaría?',['Corto','Medio','Largo']],
    ['forma','¿Qué forma prefieres?',['Cuadrada','Almendra','Ovalada','Coffin']],
    ['decoracion','¿Qué decoración te gustaría?',['Lisa','Francés','Brillo','Diseño personalizado']],
    ['color','¿Qué color quieres probar?',null]
  ]
};

function reiniciarCita(){reserva={paso:0};}
function opcionesCita(paso,opciones){
  return `<div class="choice-grid">${opciones.map(([valor,nombre,detalle])=>`<button class="choice" data-paso="${paso}" value="${valor}"><strong>${nombre}</strong>${detalle?`<small>${detalle}</small>`:''}<span aria-hidden="true">→</span></button>`).join('')}</div>`;
}
function agendar(id){
  if(!navigator.onLine)return pagina(encabezado('RESERVA DE MUESTRA','Agendar cita')+notaSinConexion()+'<a class="button" href="#mis-citas">Ver mis citas</a>');
  const sugerido=servicios.find(s=>s.id===id);
  if(sugerido && reserva.s?.id!==sugerido.id) reserva={paso:1,s:sugerido};
  const {paso,s,e,d,h,datos}=reserva;
  const titulos=['¿Qué servicio necesitas?','¿Quién te atiende?','¿Qué día te queda bien?','¿A qué hora puedes venir?','¿Con quién nos comunicamos?','Así se vería tu confirmación'];
  let cuerpo;
  if(paso===0)cuerpo=opcionesCita('servicio',servicios.map(x=>[x.id,x.nombre,`${x.tipo} · ${x.minutos} min · desde ${dinero(x.precio)}`]));
  if(paso===1)cuerpo=opcionesCita('estilista',estilistas.filter(x=>x.tipo===s.tipo&&diasCita.some(dia=>horasLibres(x,s,dia).length)).map(x=>[x.id,x.nombre,x.tipo]));
  if(paso===2)cuerpo=opcionesCita('dia',diasCita.filter(dia=>horasLibres(e,s,dia).length).map(dia=>[fechaClave(dia),fechaTexto(dia),'']));
  if(paso===3)cuerpo=opcionesCita('hora',horasLibres(e,s,d).map(hora=>[hora,hora+' h','']));
  if(paso===4)cuerpo=contacto('reserva','Ver confirmación de muestra →');
  if(paso===5)cuerpo=`<div class="note">Cita de muestra. No se guardó ni se enviaron correos.</div><article class="card email stack"><span class="eyebrow">VISTA PREVIA DEL CORREO</span><p><strong>Para:</strong> ${escapar(datos.correo)}<br><strong>Copia para:</strong> ${e.nombre} · ${e.email}<br><strong>Asunto:</strong> Confirmación de cita · Roldan Salones</p><h2>¡Gracias, ${escapar(datos.nombre)}!</h2><dl><dt>Servicio</dt><dd>${s.nombre}</dd><dt>Estilista</dt><dd>${e.nombre}</dd><dt>Fecha y hora</dt><dd>${fechaTexto(d)} · ${h} h</dd><dt>Duración estimada</dt><dd>${s.minutos} minutos</dd><dt>Dirección</dt><dd>Av. Jardín Rosa 124, Col. Del Valle, CDMX (de muestra)</dd></dl></article><a class="button" href="#inicio">Volver al inicio</a>`;
  const resumen=[s?.nombre,e?.nombre,d&&fechaTexto(d),h&&h+' h'].filter(Boolean).join(' · ');
  return pagina(`<div class="flow"><p class="eyebrow">AGENDA EN LÍNEA · PASO ${paso+1} DE 6 · ${pasosCita[paso]}</p><progress max="6" value="${paso+1}" aria-label="Progreso de la cita"></progress>${encabezado('RESERVA DE MUESTRA',titulos[paso],resumen)}<div class="stack">${cuerpo}</div>${paso>0&&paso<5?'<button class="secondary back" data-paso="atras">← Regresar</button>':''}</div>`);
}
function pasoCita(accion,valor){
  if(accion==='atras'){
    if(reserva.paso===1&&location.hash.includes('/')){location.hash='agendar';return;}
    reserva.paso--;
    if(reserva.paso<=3)delete reserva.h;
    if(reserva.paso<=2)delete reserva.d;
    if(reserva.paso<=1)delete reserva.e;
    if(reserva.paso===0)delete reserva.s;
  } else {
    if(accion==='servicio')reserva.s=servicios.find(x=>x.id===valor);
    if(accion==='estilista')reserva.e=estilistas.find(x=>x.id===valor);
    if(accion==='dia')reserva.d=diasCita.find(x=>fechaClave(x)===valor);
    if(accion==='hora')reserva.h=valor;
    reserva.paso++;
  }
  render({enfocar:true});
}
function reservar(f){
  if(!navigator.onLine){render({enfocar:true});return;}
  reserva.datos=Object.fromEntries(new FormData(f));
  reserva.paso=5;
  render({enfocar:true});
}
function prepararCotizacion(tipo){
  cot={tipo:Object.hasOwn(preguntas,tipo)?tipo:null,paso:0,respuestas:{},foto:null,color:'#b63577',puntos:[],lectura:0};
}
function rango(tipo,r){
  if(tipo==='cabello'){
    const base={Tinte:550,Mechas:900,Balayage:1300,Decoloración:1100}[r.servicio]+['Corto','Medio','Largo','Muy largo'].indexOf(r.largo)*180+(r.tratamientos==='Ninguno'?0:200);
    return [base,base+450];
  }
  const base={Acrílico:460,Gel:390,Semipermanente:280}[r.tipo]+['Corto','Medio','Largo'].indexOf(r.largo)*70+['Lisa','Francés','Brillo','Diseño personalizado'].indexOf(r.decoracion)*90;
  return [base,base+230];
}
function cotizar(tipo){
  if(!Object.hasOwn(preguntas,tipo))return pagina(encabezado('PRECIO ORIENTATIVO','Cotiza tu próximo look','Responde unas preguntas para ver un precio estimado. No se envía información.')+`<div class="cards"><article class="card tile"><span class="tile-symbol">01</span><h2>Cabello</h2><p>Color, mechas, balayage y decoloración.</p><a class="button" href="#cotizar/cabello">Cotizar cabello</a></article><article class="card tile"><span class="tile-symbol">02</span><h2>Uñas</h2><p>Elige material, forma y decoración. Prueba un color sobre una foto.</p><a class="button" href="#cotizar/unas">Cotizar uñas</a></article></div>`);
  const pasos=preguntas[tipo], {paso,respuestas,foto,color}=cot, unas=tipo==='unas';
  const campo=paso<pasos.length?pasos[paso]:null;
  let cuerpo,titulo;
  if(campo){
    const [clave,texto,valores]=campo; titulo=texto;
    cuerpo=`<form class="stack" data-form="cotizacion">${valores?`<div class="choice-grid">${valores.map(v=>`<label class="choice"><input type="radio" name="respuesta" value="${v}" ${v===respuestas[clave]?'checked':''} required> <strong>${v}</strong></label>`).join('')}</div>`:`<label>${unas?'Color de esmalte':'Describe el color deseado'}<input name="respuesta" type="${unas?'color':'text'}" value="${escapar(respuestas[clave]??(unas?color:''))}" required></label>`}<button>Continuar →</button></form>`;
  }else if(paso===pasos.length){
    titulo=unas?'Prueba el color sobre tu foto':'Agrega una foto de referencia';
    cuerpo=`<form class="stack" data-form="cotizacion">${selectorFoto('foto-cot',unas?'Foto de tu mano o de referencia (opcional)':'Foto de referencia (opcional)')}<p class="note">La foto se queda en esta pestaña. No se guarda ni se sube.</p>${unas?`<label>Ajustar color<input id="tono-cot" type="color" value="${color}"></label><div class="card canvas-card"><p id="lienzo-ayuda">Sube una foto o prueba con la ilustración. Toca una uña o coloca la marca con el teclado; el resultado es aproximado.</p><canvas id="lienzo" width="520" height="300" tabindex="0" aria-label="Vista previa de esmalte" aria-describedby="lienzo-ayuda"></canvas><button id="limpiar-lienzo" class="secondary" type="button">Limpiar marcas</button></div>`:`<img id="foto-previa" class="preview" ${foto?'src="'+foto.src+'"':'hidden'} alt="Foto de referencia seleccionada">`}<button>Ver estimado →</button></form>`;
  }else{
    const [desde,hasta]=rango(tipo,respuestas);
    titulo='Tu estimado';
    cuerpo=`<article class="card stack"><span class="eyebrow">PRECIO ORIENTATIVO · MXN</span><p class="quote-price">${dinero(desde)}–${dinero(hasta)}</p><p>El precio final depende de la valoración en el salón y el diseño elegido. No se envió ninguna solicitud.</p>${unas?`<div class="card canvas-card"><canvas id="lienzo" width="520" height="300" aria-label="Vista previa orientativa del diseño"></canvas></div>`:''}<a class="button" href="#agendar/${unas?(respuestas.tipo==='Acrílico'?'acrilico':'manicure'):'color'}">Ver disponibilidad y agendar</a></article>`;
  }
  return pagina(`<div class="flow"><a class="crumb" href="#cotizar">← Cotizaciones</a><p class="eyebrow">${unas?'UÑAS':'CABELLO'} · PASO ${paso+1} DE ${pasos.length+2}</p><progress value="${paso+1}" max="${pasos.length+2}" aria-label="Progreso de cotización"></progress>${encabezado('COTIZACIÓN DE MUESTRA',titulo)}${cuerpo}${paso?'<button class="secondary back" data-cot-atras>← Regresar</button>':''}</div>`);
}
function avanzarCotizacion(form){
  const campo=preguntas[cot.tipo][cot.paso];
  if(campo){
    const respuesta=new FormData(form).get('respuesta');
    cot.respuestas[campo[0]]=respuesta;
    if(campo[0]==='color')cot.color=respuesta;
  }
  cot.paso++;render({enfocar:true});
}
function retrocederCotizacion(){cot.paso--;render({enfocar:true});}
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
    else if(forma==='Coffin'){ctx.moveTo(-8,-largo);ctx.lineTo(8,-largo);ctx.lineTo(12,largo);ctx.lineTo(-12,largo);ctx.closePath();}
    else ctx.ellipse(0,0,forma==='Almendra'?9:11,largo,forma==='Almendra'?.12:0,0,Math.PI*2);
    ctx.fillStyle=cot.color;ctx.globalAlpha=r.tipo==='Semipermanente'?.65:.87;ctx.fill();ctx.clip();ctx.globalAlpha=1;
    if(r.decoracion==='Francés'){ctx.fillStyle='#fff6fa';ctx.fillRect(-12,-largo,24,6);}
    else if(r.decoracion==='Brillo'||r.decoracion==='Diseño personalizado'){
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
