'use strict';

const historialReservas=()=>leerPestana('reservas-v2')??[];
const politicaAusencias=()=>leerLocal('politica-ausencias')??{activa:false,faltas:2,porcentaje:30};
function anticipoReincidencia(correo,total){
  const regla=politicaAusencias(), cliente=clientas.find(c=>c.email===correo);
  if(!regla.activa||!cliente)return 0;
  const negocio=negocioDemo();
  return negocio.anticipos[cliente.id]||(negocio.faltas[cliente.id]??0)>=regla.faltas?centavos(total*regla.porcentaje/100):0;
}
const factorEstilista=id=>({norma:1.10,marisol:1.20,kary:1})[id]??1;
function disponibilidadPublica(omitidos=[]){
  const visitas=historialReservas().filter(c=>!omitidos.includes(c.id)&&c.estado!=='Cancelada').flatMap(c=>c.turnos.map(t=>({...t,estilista:c.estilista,servicio:c.servicio,minutos:c.minutos})));
  return [...citas,...visitas];
}
function elegirReserva(id){
  if(id==='repetir'){
    const c=historialReservas().at(-1)??{servicio:'manicure',estilista:'kary'};
    return {s:servicios.find(s=>s.id===c.servicio),e:estilistas.find(e=>e.id===c.estilista),extra:c.extra};
  }
  if(id?.startsWith('estimado-')){
    const c=estimadosGuardados().find(c=>c.id===id.slice(9));
    if(c?.servicio)return {s:servicios.find(s=>s.id===c.servicio),e:estilistas.find(e=>e.id===c.estilista),rango:c.rango};
  }
  return {s:servicios.find(s=>s.id===id)};
}
function guardarReservaAvanzada(s,datos){
  const {e,d,h,extra}=reserva,semanas=Number(datos.recurrencia||0),agenda=disponibilidadPublica();
  if(![0,1,2,3,4,6,8,12].includes(semanas))return null;
  const dias=Array.from({length:semanas?3:1},(_,i)=>{const fecha=new Date(d);fecha.setDate(fecha.getDate()+7*semanas*i);return fecha;});
  if(!dias.every(dia=>horasLibres(e,s,dia,agenda).includes(h))){aviso('Alguna fecha de la serie no está libre. Elige otro horario o reserva solo una visita.');return null;}
  return {id:crypto.randomUUID(),servicio:s.id,extra,estilista:e.id,minutos:s.minutos,turnos:dias.map(dia=>({fecha:fechaClave(dia),hora:h})),semanas,estado:'Pendiente'};
}
function citasLocalesVista(){
  return historialReservas().slice().reverse().map(c=>`<article class="card stack"><h2>${servicios.find(s=>s.id===c.servicio).nombre}${c.extra?' + '+servicios.find(s=>s.id===c.extra).nombre:''}</h2><p>${estilistas.find(e=>e.id===c.estilista).nombre} · ${c.estado}${c.semanas?' · Cada '+c.semanas+' semanas':''}</p><ul>${c.turnos.map(t=>'<li>'+fechaTexto(dateLocal(t.fecha))+' · '+t.hora+'</li>').join('')}</ul>${navigator.onLine&&c.estado!=='Cancelada'?'<a class="button secondary" href="#reprogramar/'+c.id+'">Reprogramar '+(c.semanas?'serie':'cita')+' ↗</a>':''}${c.enlace?'<a href="#anticipo/'+c.enlace+'">Ver anticipo de muestra ↗</a>':''}</article>`).join('');
}
function enlaceAnticipo(importe){
  if(!importe)return '';
  const id=crypto.randomUUID();
  return guardarPestana('anticipo-'+id,{importe,vence:Date.now()+30*60*1000})?id:null;
}
function pagoAnticipo(id){
  const p=/^[a-f0-9-]{36}$/.test(id??'')&&leerPestana('anticipo-'+id);
  return pagina(encabezado('PAGO DE MUESTRA','Anticipo de cita','Esta vista no pide información bancaria ni realiza cobros.')+
    (!p||p.vence<Date.now()?'<p class="note">Enlace de muestra vencido o no disponible en esta pestaña.</p>':
    '<div class="card stack"><p>Anticipo: <strong>'+monedaExacta(p.importe)+'</strong></p>'+(p.pagado?'<p>Pago simulado registrado.</p>':navigator.onLine?'<form data-form="anticipo-simulado" data-id="'+id+'"><button>Simular pago del anticipo</button></form>':notaSinConexion())+'</div>')+'<a class="button secondary" href="#mis-citas">Ver mis citas</a>');
}
function pagarAnticipo(f){
  const id=f.dataset.id,p=leerPestana('anticipo-'+id);
  if(!navigator.onLine||!p||p.pagado||p.vence<Date.now())return;
  if(guardarPestana('anticipo-'+id,{...p,pagado:true})){render();aviso('Pago de muestra registrado. No se movió dinero.');}
}
function propinaValida(dato){
  const n=Number(dato??0);
  return Number.isFinite(n)&&n>=0&&n<=1000?centavos(n):null;
}
