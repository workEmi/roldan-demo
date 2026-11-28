'use strict';

const campo=(id,titulo,opciones,tipo='select',ayuda='')=>({id,titulo,opciones,tipo,ayuda});
const opcionesNivel=['','1 · Negro','2 · Castaño muy oscuro','3 · Castaño oscuro','4 · Castaño','5 · Castaño claro','6 · Rubio oscuro','7 · Rubio medio','8 · Rubio claro','9 · Rubio muy claro','10 · Rubio extra claro'];
const tecnicasCabello={
  'Tinte global':[550,850,90,135],'Retoque de raíz':[430,680,75,115],'Mechas':[880,1460,135,210],
  Babylights:[1150,1770,165,245],Balayage:[1300,1950,170,255],Ombré:[1180,1810,155,240],
  'Decoloración total':[1300,2100,150,260],Matiz:[380,650,55,90],'Corrección de color':[1550,2700,180,300]
};
const tecnicasUnas={Gel:[390,520,55,85],Acrílico:[480,680,85,125],Polygel:[470,670,80,115],
  Semipermanente:[280,390,45,70],'Rubber base':[380,520,60,85],Dip:[390,560,65,95],Retiro:[130,260,25,45]};
const preguntas={
  cabello:[
    ['Tu punto de partida',[
      campo('largo','¿Qué largo tiene tu cabello?',['Corto','Medio','Largo','Muy largo'],'radio','Corto: arriba de los hombros. Medio: a los hombros. Largo: entre hombro y espalda media. Muy largo: debajo de media espalda.'),
      campo('densidad','Densidad de cabello',['Baja','Media','Alta']),campo('grosor','Grosor del cabello',['Fino','Medio','Grueso'])
    ]],
    ['Color actual',[
      campo('actual','¿Está natural o tratado?',['Natural','Teñido','Decolorado','Mezcla / no sé']),
      campo('nivelActual','Nivel actual',[...opcionesNivel.slice(1),'No sé']),
      campo('canas','Porcentaje de canas',['0%','1–25%','26–50%','51–75%','76–100%','No sé'])
    ]],
    ['El cambio que buscas',[
      campo('servicio','Técnica',['No sé / recomiéndenme',...Object.keys(tecnicasCabello)]),
      campo('nivelDeseado','Nivel deseado',[...opcionesNivel.slice(1),'No sé']),
      campo('deseado','Tono deseado',['Cenizo','Neutro','Dorado','Cobre','Rojizo','Chocolate','Fantasía','Otro / no sé'])
    ]],
    ['Historial y cuidado',[
      campo('quimicos','Procesos en los últimos 6 meses',['Tinte oscuro','Alaciado','Keratina','Henna','Decoloración previa','No estoy segura'],'checks','Marca lo que aplique. Si no hubo procesos, deja las casillas sin marcar. Si alguna vez usaste henna y queda en el cabello, selecciónala.'),
      campo('tratamiento','Tratamiento complementario',['Ninguno','Protector de enlaces (bond builder / tipo Olaplex)','Hidratación','Ambos']),
      campo('sensibilidad','¿Alergia o sensibilidad conocida?',['No','Sensibilidad leve','Alergia conocida o cuero cabelludo irritado','No estoy segura']),
      campo('mechon','¿Puedes acudir a una prueba de mechón?',['Sí','Necesito orientación'],'select','La prueba ayuda a evaluar si el proceso es viable. No reemplaza una evaluación de alergias.')
    ]]
  ],
  unas:[
    ['Tu próximo servicio',[
      campo('servicio','Servicio',['Manicure','Pedicure','Ambos']),
      campo('tipo','¿Qué técnica prefieres?',Object.keys(tecnicasUnas),'radio')
    ]],
    ['Estado de tus uñas',[
      campo('estado','¿Cómo están tus uñas naturales?',['Sanas','Mordidas','Quebradizas','Posible hongo, infección o lesión','No estoy segura']),
      campo('retiro','Retiro de material previo',['No','Sí / no sé qué material']),
      campo('reparaciones','Uñas para reparar',['0','1','2','3','4','5 o más'])
    ]],
    ['Forma y diseño',[
      campo('largo','Largo',['Corto','Medio','Largo']),campo('forma','Forma',['Cuadrada','Almendra','Coffin','Stiletto','Ovalada','Squoval']),
      campo('cantidadDiseno','Uñas con diseño',['0','1–2','3–5','6–10','11–20 (manos y pies)']),
      campo('decoracion','Decoración',['Lisa','Francés','Baby boomer','Encapsulado','Cromado','Ojo de gato','Piedras','3D','Mano alzada','Stickers','Brillo','Diseño personalizado']),
      campo('color','Color de esmalte',null,'color')
    ]]
  ]
};
function gruposCot(tipo){
  return tipo==='unas'&&cot.respuestas.tipo==='Retiro'?preguntas.unas.slice(0,2):preguntas[tipo];
}
function prepararCotizacion(tipo){
  cot={tipo:Object.hasOwn(preguntas,tipo)?tipo:null,paso:0,respuestas:{},foto:null,color:'#b63577',puntos:[],lectura:0,editando:false};
}
function calcularCot(tipo,r,estilista){
  const filas=[],notas=[];
  const agregar=(nombre,datos)=>{if(datos.some(Boolean))filas.push({nombre,datos});};
  const cabello=tipo==='cabello';
  let sesiones=[1,1],revision=false,sinServicio=false;
  if(cabello){
    const nivel=Number.parseInt(r.nivelActual,10),deseado=Number.parseInt(r.nivelDeseado,10),salto=deseado-nivel,quimicos=r.quimicos??[];
    agregar(r.servicio,tecnicasCabello[r.servicio]??[0,0,0,0]);
    const largo=['Corto','Medio','Largo','Muy largo'].indexOf(r.largo);
    agregar('Longitud y cantidad de producto',[largo*85,largo*160,largo*9,largo*15]);
    if(r.densidad==='Alta'||r.grosor==='Grueso')agregar('Densidad o grosor',[100,240,15,35]);
    if(['51–75%','76–100%'].includes(r.canas))agregar('Cobertura de canas',[80,160,10,20]);
    const extra={'Protector de enlaces (bond builder / tipo Olaplex)':[230,350,15,25],Hidratación:[130,250,15,25],Ambos:[360,600,25,50]};
    agregar('Tratamiento complementario',extra[r.tratamiento]??[0,0,0,0]);
    if(salto>=5||(nivel<=3&&deseado>=8)){sesiones=[2,4];notas.push('Pasar de oscuro a rubio muy claro suele requerir varias sesiones separadas. El rango indicado es por sesión, no el costo total.');}
    else if(salto>=3||r.servicio==='Corrección de color'){sesiones=[1,3];notas.push('La corrección o aclaración puede necesitar más de una sesión.');}
    if(quimicos.includes('Henna')){revision=true;notas.push('Si queda henna en el cabello, no programes decoloración sin valoración y prueba de mechón; algunas fórmulas pueden reaccionar con el aclarado.');}
    if(quimicos.some(x=>['Tinte oscuro','Alaciado','Keratina','Decoloración previa','No estoy segura'].includes(x))){revision=true;notas.push('El historial químico requiere valoración y prueba de mechón antes de confirmar la técnica.');}
    if(r.sensibilidad!=='No'){revision=true;notas.push('Indica la sensibilidad al salón. Si hay irritación o sospecha de alergia, no apliques productos hasta recibir orientación profesional.');}
    if(r.mechon==='Necesito orientación')notas.push('Consulta cómo se realiza la prueba de mechón antes de escoger una fecha.');
    if(!tecnicasCabello[r.servicio]||!Number.isFinite(salto)){revision=true;notas.push('Confirma la técnica y los niveles del cabello con una estilista.');}
    if(r.sensibilidad==='Alergia conocida o cuero cabelludo irritado')sinServicio=true;
    if(!notas.length)notas.push('El resultado y el precio se confirman en el salón tras valorar el cabello.');
  }else{
    const base=tecnicasUnas[r.tipo],factor=r.servicio==='Ambos'?1.8:r.servicio==='Pedicure'?1.12:1;
    agregar(r.tipo+' · '+r.servicio,base.map(n=>Math.ceil(n*factor/5)*5));
    const retiro=r.tipo==='Retiro';
    if(r.retiro!=='No'&&!retiro)agregar('Retiro de material previo',[100,220,15,35]);
    const reparaciones=Number.parseInt(r.reparaciones,10);
    agregar('Reparaciones estimadas',[reparaciones*35,reparaciones*65,reparaciones*5,reparaciones*10]);
    if(!retiro){
      if(r.largo!=='Corto')agregar('Largo '+r.largo.toLowerCase(),r.largo==='Largo'?[120,220,15,30]:[60,110,10,18]);
      const n={0:0,'1–2':2,'3–5':5,'6–10':10,'11–20 (manos y pies)':20}[r.cantidadDiseno]??0;
      const complejo=['Encapsulado','Piedras','3D','Mano alzada','Diseño personalizado'].includes(r.decoracion);
      if(n&&r.decoracion!=='Lisa')agregar('Diseño: '+r.decoracion,[n*(complejo?35:15),n*(complejo?75:30),n*(complejo?5:2),n*(complejo?11:5)]);
      if(complejo){revision=true;notas.push('Los detalles complejos se confirman con una foto y disponibilidad de materiales.');}
    }
    if(['Mordidas','Quebradizas','No estoy segura'].includes(r.estado)){revision=true;notas.push('Conviene revisar la uña natural antes de decidir si admite el material, la forma o el largo.');}
    if(r.estado==='Posible hongo, infección o lesión'){revision=true;sinServicio=true;notas.push('No se aplica producto sobre una posible infección o lesión. Consulta a un profesional de salud antes de agendar; la demo no hace diagnósticos.');}
    if(!notas.length)notas.push('Precios de referencia. El material, diseño y tiempo se confirman en el salón.');
  }
  const ajuste=factorEstilista(estilista)-1;
  if(ajuste&&!sinServicio){const base=filas.reduce((t,f)=>[t[0]+f.datos[0],t[1]+f.datos[1]],[0,0]);agregar('Ajuste de tarifa por estilista',[Math.round(base[0]*ajuste),Math.round(base[1]*ajuste),0,0]);}
  const total=filas.reduce((sum,{datos})=>sum.map((n,i)=>n+datos[i]),[0,0,0,0]);
  return {filas,total,notas,sesiones,revision,sinServicio,sinPrecio:sinServicio||(cabello&&!tecnicasCabello[r.servicio])};
}
function controlCot(c,r){
  const v=r[c.id]??'';
  if(c.tipo==='radio'||c.tipo==='checks'){
    const check=c.tipo==='checks';
    return `<fieldset class="stack"><legend>${c.titulo}</legend>${c.ayuda?`<p>${c.ayuda}</p>`:''}<div class="choice-grid">${c.opciones.map(n=>`<label class="choice"><input type="${check?'checkbox':'radio'}" name="${c.id}" value="${n}" ${(check?(v||[]).includes(n):v===n)?'checked':''} ${check?'':'required'}> <strong>${n}</strong></label>`).join('')}</div></fieldset>`;
  }
  if(c.tipo==='color')return `<label>${c.titulo}<input name="${c.id}" type="color" value="${v||cot.color}"></label>`;
  const opciones=c.id==='cantidadDiseno'&&r.servicio!=='Ambos'?c.opciones.slice(0,-1):c.opciones;
  return `<label>${c.titulo}<select name="${c.id}" required><option value="">Elige una opción</option>${opciones.map(n=>`<option ${n===v?'selected':''}>${n}</option>`).join('')}</select>${c.ayuda?`<small>${c.ayuda}</small>`:''}</label>`;
}
function cotizar(tipo){
  if(tipo==='personalizada')return cotizacionPersonal();
  if(!Object.hasOwn(preguntas,tipo))return pagina(encabezado('PRECIO ORIENTATIVO','Cotiza tu próximo look','Responde unas preguntas para ver un precio estimado o envía tus referencias para una revisión personal.')+
    '<div class="cards"><article class="card tile"><h2>Cabello</h2><p>Color, técnica, historial químico y costo por sesión.</p><a class="button" href="#cotizar/cabello">Cotizar cabello</a></article><article class="card tile"><h2>Uñas</h2><p>Material, forma, duración, retiro y diseño.</p><a class="button" href="#cotizar/unas">Cotizar uñas</a></article><article class="card tile"><h2>Personalizada</h2><p>Comparte tu idea directamente con el salón por WhatsApp.</p><a class="button secondary" href="#cotizar/personalizada">Pedir cotización personalizada</a></article></div>');
  const grupos=gruposCot(tipo), {paso,respuestas:r,foto,color}=cot, unas=tipo==='unas', visual=unas&&r.tipo!=='Retiro';
  const datos=grupos[paso];let cuerpo,titulo;
  if(datos){
    titulo=paso===0?(unas?'¿Qué técnica de uñas prefieres?':'¿Qué largo tiene tu cabello?'):datos[0];
    cuerpo=`<form class="stack" data-form="cotizacion">${datos[1].map(c=>controlCot(c,r)).join('')}<button>${cot.editando?'Guardar y revisar estimado':'Continuar →'}</button></form>`;
  }else if(paso===grupos.length){
    titulo=visual?'Prueba el color sobre tu foto':'Agrega una foto de referencia';
    cuerpo=`<form class="stack" data-form="cotizacion">${selectorFoto('foto-cot','Foto de referencia (opcional)')}<p class="note">La foto permanece en esta pestaña. No se guarda ni se sube.</p>${visual?`<label>Ajustar color<input id="tono-cot" type="color" value="${color}"></label><div class="card canvas-card"><p id="lienzo-ayuda">Tras subir una foto, marca cada uña con clic o con las flechas y Enter. La simulación es aproximada.</p><canvas id="lienzo" width="520" height="300" tabindex="0" aria-label="Vista previa de esmalte" aria-describedby="lienzo-ayuda"></canvas><button id="limpiar-lienzo" class="secondary" type="button">Limpiar marcas</button></div>`:`<img id="foto-previa" class="preview" ${foto?'src="'+foto.src+'"':'hidden'} alt="Foto de referencia seleccionada">`}<button>Ver estimado →</button></form>`;
  }else{
    titulo='Tu estimado';
    const e=calcularCot(tipo,r,cot.estilista),[a,b,j,k]=e.total;
    cuerpo=`<div class="card stack"><span class="eyebrow">PRECIO ORIENTATIVO · MXN</span><label>Estilista<select name="estilista_cot"><option value="">Tarifa base</option>${estilistas.filter(x=>x.tipo===(unas?'Uñas':'Cabello')).map(x=>'<option value="'+x.id+'" '+(cot.estilista===x.id?'selected':'')+'>'+x.nombre+'</option>').join('')}</select></label>
      ${e.sinPrecio?'<h2>Requiere valoración</h2><p>No mostramos un precio automático para este caso.</p>':`<p class="quote-price">${dinero(a)}–${dinero(b)}${unas?'':' / sesión'}</p><p><strong>Duración:</strong> ${j}–${k} min${unas?'':' por sesión · sesiones estimadas: '+e.sesiones[0]+'–'+e.sesiones[1]}</p><dl class="desglose">${e.filas.map(f=>`<dt>${f.nombre}</dt><dd>${dinero(f.datos[0])}–${dinero(f.datos[1])}</dd>`).join('')}</dl>`}
      <ul class="nota-cotizacion">${e.notas.map(n=>`<li>${n}</li>`).join('')}</ul>
      ${visual&&!e.sinServicio?'<canvas id="lienzo" width="520" height="300" aria-label="Vista previa orientativa"></canvas>':''}
      <div class="actions">${e.revision?'':`<a class="button" href="#agendar/${unas?(['Acrílico','Polygel'].includes(r.tipo)?'acrilico':'manicure'):'color'}">Ver disponibilidad y agendar</a>`}<button class="secondary" data-guardar-cot>Guardar estimado de muestra</button><button class="secondary" data-personalizar>Solicitar revisión por WhatsApp</button></div></div>
      <section class="card stack"><h2>Revisa tus respuestas</h2>${grupos.map(([nom,campos],i)=>`<details><summary>${nom}</summary><dl class="desglose">${campos.map(c=>`<dt>${c.titulo}</dt><dd>${escapar(Array.isArray(r[c.id])?r[c.id].join(', ')||'Ninguno':r[c.id])}</dd>`).join('')}</dl><button class="secondary compact" data-editar-cot="${i}">Editar ${nom.toLowerCase()}</button></details>`).join('')}<button class="secondary compact" data-editar-cot="${grupos.length}">Editar foto de referencia</button></section>`;
  }
  return pagina(`<div class="flow"><a class="crumb" href="#cotizar">← Cotizaciones</a><p class="eyebrow">${unas?'UÑAS':'CABELLO'} · PASO ${paso+1} DE ${grupos.length+2}</p><progress value="${paso+1}" max="${grupos.length+2}" aria-label="Progreso de cotización"></progress>${encabezado('COTIZACIÓN DE MUESTRA',titulo)}<div class="stack">${cuerpo}</div>${paso?'<button class="secondary back" data-cot-atras>← Regresar</button>':''}</div>`);
}
const estimadosGuardados=()=>leerPestana('estimados')??[];
function guardarEstimado(){
  if(!Object.hasOwn(preguntas,cot.tipo)||cot.paso<=gruposCot(cot.tipo).length)return;
  const e=calcularCot(cot.tipo,cot.respuestas,cot.estilista),unas=cot.tipo==='unas';
  const servicio=e.revision?null:unas?(['Acrílico','Polygel'].includes(cot.respuestas.tipo)?'acrilico':'manicure'):'color';
  const estimado={id:crypto.randomUUID(),tipo:cot.tipo,servicio,estilista:cot.estilista,rango:e.sinPrecio?'Requiere valoración':dinero(e.total[0])+'–'+dinero(e.total[1])};
  if(guardarPestana('estimados',[...estimadosGuardados(),estimado].slice(-5)))aviso('Estimado disponible en Mis citas de esta pestaña. No se guardó la foto.');
}
function citasEstimadas(){
  const lista=estimadosGuardados();
  return lista.length?'<section class="card stack"><h2>Estimados guardados</h2>'+lista.map(e=>'<p>'+ (e.tipo==='unas'?'Uñas':'Cabello')+' · '+e.rango+' · '+(e.servicio?'<a href="#agendar/'+(e.id?'estimado-'+e.id:e.servicio)+'">Convertir estimado en cita ↗</a>':'<a href="#cotizar/personalizada">Pedir valoración ↗</a>')+'</p>').join('')+'</section>':'';
}
function avanzarCotizacion(form){
  const grupo=gruposCot(cot.tipo)[cot.paso];
  if(grupo){
    const datos=new FormData(form);
    if(datos.has('decoracion')&&(datos.get('decoracion')==='Lisa')!==(datos.get('cantidadDiseno')==='0')){
      aviso('Para un acabado liso, elige 0 uñas con diseño. Si quieres decoración, indica cuántas uñas llevarán diseño.');
      return;
    }
    grupo[1].forEach(c=>{cot.respuestas[c.id]=c.tipo==='checks'?datos.getAll(c.id):datos.get(c.id);});
    if(datos.has('color'))cot.color=datos.get('color');
  }
  const grupos=gruposCot(cot.tipo);
  const falta=grupos.findIndex(([,campos])=>campos.some(c=>c.tipo!=='checks'&&(!cot.respuestas[c.id]||(c.id==='cantidadDiseno'&&cot.respuestas.servicio!=='Ambos'&&cot.respuestas.cantidadDiseno.startsWith('11')))));
  if(cot.editando){cot.paso=falta<0?grupos.length+1:falta;cot.editando=false;}else cot.paso++;
  render({enfocar:true});
}
function editarCotizacion(i){cot.paso=i;cot.editando=true;render({enfocar:true});}
function retrocederCotizacion(){cot.editando=false;cot.paso--;render({enfocar:true});}
let solicitudPersonal='';
function personalizarEstimado(){
  solicitudPersonal='Hola. Quiero una cotización personalizada de '+(cot.tipo==='unas'?'uñas':'cabello')+'.\n'+gruposCot(cot.tipo).flatMap(([,campos])=>campos.map(c=>[c.titulo,cot.respuestas[c.id]])).filter(([,v])=>v&&(!Array.isArray(v)||v.length)).map(([t,v])=>t.replace(/[¿?]/g,'')+': '+v).join('\n');
  location.hash='cotizar/personalizada';
}
function cotizacionPersonal(){
  return pagina(encabezado('ATENCIÓN PERSONALIZADA','Cotización personalizada','Prepara un mensaje con lo que buscas. Tú decides si lo envías desde WhatsApp.')+
    `<form class="card narrow stack" data-form="personal"><label>¿Qué te gustaría hacer?<textarea name="descripcion" rows="6" maxlength="1400" required>${escapar(solicitudPersonal.slice(0,1400))}</textarea></label>
    <label>Fotos de referencia (opcional)<input name="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>
    <label>Presupuesto estimado en MXN (opcional)<input name="presupuesto" type="number" min="0" max="100000" step="1"></label>
    <label>Fecha deseada (opcional)<input name="fecha" type="date" min="${fechaClave(fechaAux(0))}"></label>
    <p class="note">El número en esta demo es de muestra. WhatsApp no permite adjuntar fotos desde el enlace: selecciónalas y adjúntalas manualmente en el chat. No se suben aquí.</p>
    <button>Preparar y abrir WhatsApp</button><div id="wa-personal"></div></form>`);
}
function abrirCotizacionPersonal(form){
  const datos=new FormData(form),fotos=[...form.elements.fotos.files];
  if(fotos.length>5||fotos.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024)){aviso('Selecciona hasta 5 fotos JPG, PNG o WebP de hasta 8 MB cada una.');return;}
  const texto=datos.get('descripcion').trim();if(!texto){aviso('Describe el servicio que buscas.');return;}
  const mensaje=['Hola, Roldan Salones. Quisiera una cotización personalizada.',texto,
    datos.get('presupuesto')?'Presupuesto aproximado: '+dinero(Number(datos.get('presupuesto')))+' MXN.':'',
    datos.get('fecha')?'Fecha deseada: '+datos.get('fecha')+'.':'',fotos.length?'Adjuntaré '+fotos.length+' foto(s) de referencia en el chat.':''].filter(Boolean).join('\n');
  const url=enlaceWhatsApp(mensaje);
  document.querySelector('#wa-personal').innerHTML=botonWhatsApp('Abrir el mensaje de nuevo',mensaje);
  window.open(url,'_blank','noopener,noreferrer');
}
