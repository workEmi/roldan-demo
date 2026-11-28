'use strict';

const hoyEstado=()=>leerPestana('hoy')??{citas:{},visitas:[]};
const proximaHoy={Pendiente:['confirmar','Confirmar'],'Confirmada':['llegada','Registrar llegada'],'Llegó':['atender','Iniciar atención'],'En curso':['cobrar','Registrar cobro'],'Retrasada':['llegada','Registrar llegada']};
const siguienteHoy={confirmar:'Confirmada',llegada:'Llegó',atender:'En curso',cobrar:'Cobrada',retraso:'Retrasada'};
let fechaHoyPanel=fechaClave(new Date());
function registroHoy(){
  const estado=hoyEstado();
  return [...muestraCitas(),...estado.visitas].map(c=>{
    const op=estado.citas[c.id], s=servicios.find(x=>x.id===c.servicio);
    return {...c,...op,saldo:op?.estado==='Cobrada'?0:s.precio};
  });
}
function citasHoyPanel(fecha){return registroHoy().filter(c=>c.fecha===fecha).sort((a,b)=>a.hora.localeCompare(b.hora));}
function opcionesMoverHoy(c){
  const e=estilistas.find(x=>x.id===c.estilista), s=servicios.find(x=>x.id===c.servicio), otras=registroHoy().filter(x=>x.id!==c.id);
  return Array.from({length:7},(_,i)=>fechaAux(i)).flatMap(d=>horasLibres(e,s,d,otras).filter(h=>!(fechaClave(d)===c.fecha&&h===c.hora)).map(h=>[fechaClave(d)+'T'+h,fechaTexto(d)+' · '+h]));
}
function moverHoy(f){
  if(!puedeAbrir(sesionAdmin(),'hoy')||!navigator.onLine){aviso('Para editar Hoy se necesita conexión.');return;}
  const c=citasHoyPanel(fechaHoyPanel).find(c=>c.id===f.dataset.id), destino=f.elements.nuevo_horario.value;
  if(!c||!['Pendiente','Confirmada','Retrasada'].includes(c.estado)||!opcionesMoverHoy(c).some(([v])=>v===destino)){aviso('El horario ya no está disponible.');return;}
  const [fecha,hora]=destino.split('T'), estado=hoyEstado();
  estado.citas[c.id]={estado:'Pendiente',fecha,hora};
  if(guardarPestana('hoy',estado)){fechaHoyPanel=fecha;render();aviso('Horario cambiado solo en la vista Hoy de muestra.');}
}
function panelHoy(){
  const filas=citasHoyPanel(fechaHoyPanel), fecha=new Date(fechaHoyPanel+'T12:00:00');
  const resumen=[['Llegadas',filas.filter(c=>c.estado==='Llegó').length],['En curso',filas.filter(c=>c.estado==='En curso').length],['Retrasos',filas.filter(c=>c.estado==='Retrasada').length],['Saldos pendientes',monedaExacta(filas.reduce((s,c)=>s+c.saldo,0))]];
  const huecos=estilistas.filter(e=>e.activo!==false).map(e=>{
    const s=servicios.find(s=>s.tipo===e.tipo);
    if(!s)return '';
    const disponibles=horasLibres(e,s,fecha,filas).slice(0,5);
    return '<p><strong>'+e.nombre+'</strong> · '+(disponibles.join(' · ')||'Sin huecos')+' <small>('+s.nombre+')</small></p>';
  }).join('');
  return titulo('Hoy','Recepción · control de llegadas y próxima acción. Datos de muestra de esta pestaña.')+notaSinConexion()+
    '<div class="actions"><label>Día de la operación<input type="date" data-hoy-fecha value="'+fechaHoyPanel+'"></label><button class="secondary" data-hoy-siguiente>Ver próximo día con citas</button></div>'+
    '<div class="cards">'+resumen.map(([a,b])=>'<div class="card metric"><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</div>'+
    '<section class="panel"><h2>Próximas acciones</h2><div class="cards">'+(filas.map(c=>{
      const accion=proximaHoy[c.estado], mover=['Pendiente','Confirmada','Retrasada'].includes(c.estado)?opcionesMoverHoy(c):[];
      return `<article class="card stack"><span class="eyebrow">${c.hora} · ${c.id}</span><h3>${escapar(c.cliente)}</h3><p>${nombreServicio(c.servicio)} · ${nombreEstilista(c.estilista)} · ${c.estado}</p><p><strong>Saldo: ${monedaExacta(c.saldo)}</strong></p><div class="actions">${accion?`<button data-hoy-accion="${accion[0]}" value="${c.id}">${accion[1]}</button>`:''}${['Pendiente','Confirmada'].includes(c.estado)?`<button class="secondary" data-hoy-accion="retraso" value="${c.id}">Marcar retraso</button><a class="button secondary" href="#citas/${c.id}">Ver cita</a>`:''}</div>${mover.length?`<details><summary>Reprogramar</summary><form class="stack" data-form="hoy-mover" data-id="${c.id}">${selector('Nuevo horario','nuevo_horario',mover)}<button>Simular cambio</button></form></details>`:''}</article>`;
    }).join('')||'<p>No hay citas de muestra en este día. Prueba el próximo día con citas.</p>')+'</div></section>'+
    '<div class="board">'+caja('Solicitudes de llamada',(leerPestana('solicitudes-llamada')??[]).map(l=>'<p><strong>'+escapar(l.nombre)+'</strong> · '+escapar(l.telefono)+' · '+escapar(l.cuando)+'</p>').join('')||'<p>Sin solicitudes de muestra.</p>')+caja('Huecos para atención',huecos)+`<form class="card stack admin-form" data-form="hoy-visita"><h2>Registrar visita sin cita</h2><p>Usa un nombre ficticio. No hay cobros ni confirmaciones reales.</p>${input('Nombre de muestra','cliente','text','','required maxlength="60"')}${selector('Servicio','servicio',servicios.map(s=>[s.id,s.nombre]))}${selector('Estilista','estilista',estilistas.map(e=>[e.id,e.nombre]))}${input('Hora','hora','time','','required')}<button>Registrar llegada</button></form></div>`;
}
function gestionarHoy(f){
  if(!puedeAbrir(sesionAdmin(),'hoy')||!navigator.onLine){aviso('Para editar Hoy se necesita conexión.');return;}
  const d=Object.fromEntries(new FormData(f)), e=estilistas.find(x=>x.id===d.estilista), s=servicios.find(x=>x.id===d.servicio);
  if(!d.cliente.trim()||!e||!s||e.tipo!==s.tipo||!horasLibres(e,s,new Date(fechaHoyPanel+'T12:00:00'),registroHoy()).includes(d.hora)){
    aviso('Elige una estilista compatible y una hora libre. Consulta los huecos de la fecha.');return;
  }
  const estado=hoyEstado();
  estado.visitas.push({...d,id:'V-'+(estado.visitas.length+1),fecha:fechaHoyPanel,estado:'Llegó'});
  if(guardarPestana('hoy',estado)){render();aviso('Visita ficticia registrada.');}
}
function configurarSucursales(){
  return `<section class="card stack"><h2>Sucursales</h2><p>Se guardan solo en este navegador. El mapa se genera a partir de la dirección o de una zona de referencia.</p><ul>${sucursalesDemo().map(s=>'<li>'+escapar(s.nombre)+' · '+escapar(s.direccion)+'</li>').join('')}</ul><form class="stack" data-form="nueva-sucursal">${input('Nombre','nombre','text','','required maxlength="75"')}${input('Dirección','direccion','text','','required maxlength="150"')}${input('Zona para el mapa (opcional)','zona','text','','maxlength="150"')}${input('Horario','horario','text','','required maxlength="75"')}${input('Teléfono','telefono','tel','','required maxlength="20"')}<button>Añadir sucursal de muestra</button></form></section>`;
}
function guardarSucursal(f){
  if(!puedeAbrir(sesionAdmin(),'configuracion'))return;
  const datos=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
  if(!datos.nombre||!datos.direccion||!datos.horario||!/^[+0-9() -]{7,20}$/.test(datos.telefono)||datos.telefono.replace(/\D/g,'').length<7){aviso('Revisa la dirección, el horario y el teléfono.');return;}
  const lista=sucursalesDemo();
  if(guardarLocal('sucursales',[...lista,{...datos,id:'sucursal-'+crypto.randomUUID()}])){render();aviso('Sucursal de muestra añadida.');}
}
document.addEventListener('change',e=>{
  if(e.target.matches?.('[data-hoy-fecha]')&&e.target.value){fechaHoyPanel=e.target.value;render();}
});
document.addEventListener('click',e=>{
  const siguiente=e.target.closest?.('[data-hoy-siguiente]'), b=e.target.closest?.('[data-hoy-accion]');
  if(!puedeAbrir(sesionAdmin(),'hoy'))return;
  if(siguiente){
    const fechas=[...new Set(registroHoy().map(c=>c.fecha))].sort();
    fechaHoyPanel=fechas.find(f=>f>fechaHoyPanel)??fechas[0]??fechaHoyPanel;render();return;
  }
  if(!b)return;
  if(!navigator.onLine){aviso('Para editar Hoy se necesita conexión.');return;}
  const c=citasHoyPanel(fechaHoyPanel).find(c=>c.id===b.value), a=b.dataset.hoyAccion;
  if(!c||!(proximaHoy[c.estado]?.[0]===a||a==='retraso'&&['Pendiente','Confirmada'].includes(c.estado)))return;
  const estado=hoyEstado();estado.citas[c.id]={...estado.citas[c.id],estado:siguienteHoy[a]};
  if(guardarPestana('hoy',estado)){render();aviso(a==='cobrar'?'Cobro simulado; no se movió dinero.':'Estado de muestra actualizado.');}
});
