'use strict';

const material={esmalte:['Esmalte en gel','ml'],color:['Mezcla de color','g'],removedor:['Removedor','ml']};
const alergiasDemo={'R-103':'Sensibilidad referida a coloraciones. Confirmar antes de preparar productos.'};
const opcionServicios=()=>servicios.map(s=>[s.id,s.nombre]);
const diaOperacion=()=>fechaClave(fechaAux(0));
let corteDia=diaOperacion();
const formNegocio=(tipo,contenido,boton='Guardar simulación')=>'<form class="card stack admin-form" data-form="negocio" data-negocio="'+tipo+'">'+contenido+'<button>'+boton+'</button></form>';
const tablaSi=(cols,filas,vacio='Sin registros en esta pestaña.')=>filas.length?tabla(cols,filas):'<p>'+vacio+'</p>';
function controlCampanas(){
  const e=negocioDemo();
  return titulo('Beneficios y campañas','Configura promociones y consulta saldos y referidos de muestra.')+
    '<div class="board">'+formNegocio('campanas','<h2>Paquetes de temporada</h2>'+campanas.map(c=>check(c.titulo+' · '+dinero(c.precio),c.id,e.campanas[c.id]!==false)).join(''))+
    caja('Referidos',tablaSi(['Código','Estado','Acción'],e.referidos.map(x=>[x.codigo,x.estado,x.estado==='Pendiente'?'<button class="secondary compact" data-validar-referido>Validar primera visita</button>':'—'])))+
    caja('Tarjetas de regalo',tablaSi(['Código','Saldo'],e.regalos.map(g=>[g.codigo,dinero(g.saldo)])))+
    caja('Membresías y prepagados',tablaSi(['Plan','Visitas restantes'],e.planes.map(p=>[planes.find(x=>x.id===p.id).titulo,p.saldo])))+'</div>'+formCampanaCorreo();
}
function detallePrevencion(c){
  if(!['administracion','estilista'].includes(sesionAdmin()?.rol))return '';
  const e=negocioDemo(), alerta=alergiasDemo[c.id], quimico=c.servicio==='color';
  if(!alerta&&!quimico)return '';
  return caja('Precauciones de muestra','<p><strong>Alergias o sensibilidad:</strong> '+(alerta??'Sin dato registrado. Confirmar en persona.')+'</p>'+
    (quimico?'<p><strong>Consentimiento:</strong> '+(e.consentimientos[c.id]?'Registrado · versión '+e.consentimientos[c.id].version:'Pendiente')+'</p>':''));
}
function ausencias(){
  const e=negocioDemo();
  return titulo('Ausencias y anticipos','Marca un criterio de atención para futuras reservas de muestra. No se cobra ni aplica a una cita real.')+
    '<div class="board">'+caja('Alertas por clienta',tabla(['Clienta','Faltas registradas','Anticipo'],clientas.map(c=>[c.nombre,e.faltas[c.id]??0,e.anticipos[c.id]?'Obligatorio':'Normal'])))+
    formNegocio('ausencia','<h2>Actualizar alerta</h2>'+selector('Clienta','clienta',clientas.map(c=>[c.id,c.nombre]))+selector('Acción','accion',[['falta','Registrar una falta'],['activar','Exigir anticipo'],['quitar','Quitar requisito de anticipo']]))+'</div>';
}
function operacionSalon(seccion){
  const e=negocioDemo(), dia=corteDia;
  if(seccion==='insumos')return titulo('Insumos por servicio','Configura una receta y registra una atención para descontar sus cantidades automáticamente.')+
    '<div class="board">'+caja('Existencia de insumos',tabla(['Insumo','Disponible'],Object.entries(e.insumos).map(([k,n])=>[material[k][0],n+' '+material[k][1]])))+
    formNegocio('ajuste','<h2>Actualizar existencias</h2>'+selector('Insumo','insumo',Object.entries(material).map(([id,m])=>[id,m[0]+' · '+m[1]]))+input('Cantidad física','cantidad','number',0,'min="0" max="100000" required'))+
    formNegocio('receta','<h2>Receta por servicio</h2>'+selector('Servicio','servicio',opcionServicios())+selector('Insumo','insumo',Object.entries(material).map(([id,m])=>[id,m[0]+' · '+m[1]]))+input('Cantidad por servicio (0 elimina)','cantidad','number',5,'min="0" max="1000" required'))+
    caja('Recetas actuales',tabla(['Servicio','Consumo'],servicios.map(s=>[s.nombre,Object.entries(e.recetas[s.id]).filter(([,n])=>n).map(([k,n])=>material[k][0]+': '+n+' '+material[k][1]).join(', ')||'Sin insumos'])) )+'</div><p>'+enlace('operacion','Registrar atención desde Corte y metas ↗')+'</p>';
  if(seccion==='control')return titulo('Bitácora y respaldos','Acciones de muestra en esta pestaña. El respaldo no copia datos ni se puede restaurar.')+
    '<div class="board">'+formNegocio('frecuencia','<h2>Frecuencia prevista</h2>'+selector('Respaldos','frecuencia',[['Diaria','Diaria'],['Semanal','Semanal'],['Mensual','Mensual']],e.frecuencia))+
    formNegocio('respaldo','<h2>Registrar respaldo simulado</h2><p>No crea archivos ni envía datos.</p>','Simular respaldo')+
    caja('Historial de respaldos',tablaSi(['Fecha','Frecuencia','Estado'],e.respaldos.map(b=>[new Date(b.fecha).toLocaleString('es-MX'),b.frecuencia,'Simulado'])))+
    caja('Bitácora',tablaSi(['Fecha','Acción','Perfil'],e.bitacora.map(b=>[new Date(b.fecha).toLocaleString('es-MX'),escapar(b.accion),escapar(b.actor)])))+'</div>';
  const ventas=e.movimientos.filter(m=>m.fecha===dia), mes=e.movimientos.filter(m=>m.fecha.startsWith(dia.slice(0,7)));
  const pos=estadoCaja().sincronizadas.filter(t=>t.fecha===dia);
  const servicioTotal=ventas.reduce((a,m)=>a+m.neto,0), posTotal=pos.reduce((a,t)=>a+t.total,0);
  const ingresoMes=mes.reduce((a,m)=>a+m.neto,0);
  const agrupar=(lista,k,etiqueta)=>{const claves=[...new Set(lista.map(x=>x[k]))];return claves.map(id=>[etiqueta(id),dinero(lista.filter(x=>x[k]===id).reduce((a,x)=>a+x.neto,0))]);};
  return titulo('Corte de caja y metas','Ingresos de atenciones registradas en esta pestaña; los tickets de mostrador sincronizados se muestran por separado.')+
    '<div class="board">'+caja('Corte diario',input('Día del corte','dia_corte','date',dia)+'<p>Servicios: <strong>'+dinero(servicioTotal)+'</strong> · Mostrador sincronizado: <strong>'+dinero(posTotal)+'</strong></p>'+
    (e.cierres.some(c=>c.dia===dia)?'<p class="note">Día cerrado. Ya no admite atenciones en esta simulación.</p>':formNegocio('cerrar','<p>Total de referencia: <strong>'+dinero(servicioTotal+posTotal)+'</strong></p>','Simular cierre')))+
    caja('Meta mensual','<p>'+dinero(ingresoMes)+' de '+dinero(e.meta)+'</p><progress aria-label="Avance de meta mensual" max="'+e.meta+'" value="'+ingresoMes+'"></progress>'+formNegocio('meta',input('Meta de ingresos de servicios (MXN)','monto','number',e.meta,'min="1" max="10000000" required')))+
    formNegocio('atencion','<h2>Registrar servicio completado</h2>'+selector('Cita','cita',[['','Elige una cita'],...muestraCitas().map(c=>[c.id,c.id+' · '+c.cliente+' · '+nombreServicio(c.servicio)])])+input('Importe neto cobrado (MXN)','monto','number','','min="1" max="100000" required')+'<p>Usa el día de corte seleccionado. Se descuenta la receta y se calcula la comisión vigente. No se procesa el pago.</p>','Registrar atención de prueba')+
    formNegocio('comision','<h2>Comisiones por estilista</h2>'+estilistas.map(s=>input(s.nombre+' (%)',s.id,'number',e.comisiones[s.id],'min="0" max="100" required')).join(''))+
    caja('Detalle diario',tablaSi(['Cita','Servicio','Estilista','Ingreso neto','Comisión'],ventas.map(v=>[v.cita,nombreServicio(v.servicio),nombreEstilista(v.estilista),dinero(v.neto),dinero(v.comision)])))+
    caja('Ingresos del mes',tablaSi(['Servicio','Ingreso'],agrupar(mes,'servicio',nombreServicio))+tablaSi(['Estilista','Ingreso'],agrupar(mes,'estilista',nombreEstilista))+tablaSi(['Día','Ingreso'],agrupar(mes,'fecha',x=>x)))+
    caja('Historial de cortes',tablaSi(['Día','Servicios','Mostrador','Total de referencia'],e.cierres.map(c=>[c.dia,dinero(c.servicios),dinero(c.pos),dinero(c.servicios+c.pos)])))+'</div>';
}
function accionNegocio(f){
  const u=sesionAdmin();if(u?.rol!=='administracion')return;
  const e=negocioDemo(), d=new FormData(f), tipo=f.dataset.negocio, n=Number(d.get('cantidad')), monto=Number(d.get('monto'));
  const servicio=servicios.find(s=>s.id===d.get('servicio')), insumo=d.get('insumo');
  let mensaje;
  if(tipo==='campanas'){campanas.forEach(c=>e.campanas[c.id]=d.has(c.id));mensaje='Promociones de muestra actualizadas.';}
  if(tipo==='ausencia'){
    const id=d.get('clienta');if(!clientas.some(c=>c.id===id))return;
    if(d.get('accion')==='falta')e.faltas[id]=(e.faltas[id]??0)+1;
    else e.anticipos[id]=d.get('accion')==='activar';
    mensaje='Alerta de ausencia y anticipo revisada.';
  }
  if(tipo==='receta'&&servicio&&Object.hasOwn(material,insumo)&&Number.isInteger(n)&&n>=0&&n<=1000){e.recetas[servicio.id][insumo]=n;mensaje='Receta de '+servicio.nombre+' actualizada.';}
  if(tipo==='ajuste'&&Object.hasOwn(material,insumo)&&Number.isInteger(n)&&n>=0&&n<=100000){e.insumos[insumo]=n;mensaje='Existencia de '+material[insumo][0]+' actualizada.';}
  if(tipo==='meta'&&Number.isInteger(monto)&&monto>=1&&monto<=10000000){e.meta=monto;mensaje='Meta mensual actualizada.';}
  if(tipo==='comision'){
    const porcentajes=estilistas.map(s=>[s.id,Number(d.get(s.id))]);
    if(porcentajes.some(([,p])=>!Number.isInteger(p)||p<0||p>100))return;
    e.comisiones=Object.fromEntries(porcentajes);mensaje='Tasas de comisión actualizadas.';
  }
  if(tipo==='atencion'){
    const c=muestraCitas().find(c=>c.id===d.get('cita'));
    if(!c||!Number.isInteger(monto)||monto<1||monto>100000){aviso('Elige una cita e importe válidos.');return;}
    if(e.cierres.some(x=>x.dia===corteDia)||e.movimientos.some(m=>m.cita===c.id)){aviso('La cita ya se registró o el día de corte está cerrado.');return;}
    const consumo=Object.entries(e.recetas[c.servicio]);
    if(consumo.some(([k,v])=>v>e.insumos[k])){aviso('No hay insumos suficientes. Revisa existencias y receta.');return;}
    consumo.forEach(([k,v])=>e.insumos[k]-=v);
    e.movimientos.push({cita:c.id,fecha:corteDia,servicio:c.servicio,estilista:c.estilista,neto:monto,comision:Math.round(monto*e.comisiones[c.estilista])/100});
    mensaje='Atención '+c.id+' registrada. Insumos y comisión calculados.';
  }
  if(tipo==='cerrar'&&!e.cierres.some(c=>c.dia===corteDia)){
    e.cierres.push({dia:corteDia,servicios:e.movimientos.filter(m=>m.fecha===corteDia).reduce((a,m)=>a+m.neto,0),pos:estadoCaja().sincronizadas.filter(t=>t.fecha===corteDia).reduce((a,t)=>a+t.total,0)});mensaje='Corte de '+corteDia+' registrado.';
  }
  if(tipo==='frecuencia'&&['Diaria','Semanal','Mensual'].includes(d.get('frecuencia'))){e.frecuencia=d.get('frecuencia');mensaje='Frecuencia de respaldo de muestra actualizada.';}
  if(tipo==='respaldo'){e.respaldos.unshift({fecha:new Date().toISOString(),frecuencia:e.frecuencia});mensaje='Respaldo simulado registrado.';}
  if(tipo==='automatizacion'){
    for(const s of servicios){const v=Number(d.get(s.id));if(!Number.isInteger(v)||v<1||v>52)return;e.retoques[s.id]=v;}
    const ga=d.get('ga4').trim(), meta=d.get('pixel').trim();
    if((ga&&!/^G-[A-Z0-9]{4,16}$/.test(ga))||(meta&&!/^\d{8,20}$/.test(meta))){aviso('Revisa el formato del ID GA4 o del Meta Pixel.');return;}
    e.analitica={ga,meta};mensaje='Preferencias guardadas. No se cargó ningún rastreador.';
  }
  if(mensaje&&guardarNegocio(e,mensaje,u.nombre)){render(true);aviso(mensaje);}
}
function controlesCorreo(){
  const e=negocioDemo();
  return formNegocio('automatizacion','<h2>Retención y analítica</h2><p>Semanas después de una atención completada. El envío SMTP y el cupón de cumpleaños son solo vistas previas.</p>'+
    servicios.map(s=>input(s.nombre+' (semanas)',''+s.id,'number',e.retoques[s.id],'min="1" max="52" required')).join('')+
    '<div class="actions"><a href="../#retoque">Correo de retoque</a><a href="../#cumple">Cupón de cumpleaños</a></div><p class="note">GA4 y Meta Pixel permanecen apagados en la demo, incluso si escribes identificadores. No se cargan scripts ni cookies de analítica.</p>'+
    input('ID de medición GA4 (opcional)','ga4','text',e.analitica.ga,'placeholder="G-…" maxlength="18"')+input('ID de Meta Pixel (opcional)','pixel','text',e.analitica.meta,'maxlength="20"'));
}
