'use strict';

const dinero = n => new Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN', maximumFractionDigits:0}).format(n);
const escapar = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fechaClave = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
const fechaTexto = d => new Intl.DateTimeFormat('es-MX', {weekday:'long', month:'long', day:'numeric'}).format(d);
const fechaAux = n => {const d=new Date(); d.setDate(d.getDate()+n); return d;};
const aMin = h => {const [horas,minutos]=h.split(':').map(Number); return horas*60+minutos;};
const horaTexto = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const estilistas = [
  {id:'kary',nombre:'Kary',tipo:'Uñas',email:'kary@roldan.example',dias:[1,2,3,4,5,6],inicio:'10:00',fin:'18:00',comida:['14:00','15:00']},
  {id:'norma',nombre:'Norma',tipo:'Cabello',email:'norma@roldan.example',dias:[1,2,3,4,5],inicio:'09:00',fin:'18:00',comida:['13:00','14:00']},
  {id:'marisol',nombre:'Marisol',tipo:'Cabello',email:'marisol@roldan.example',dias:[2,3,4,5,6],inicio:'11:00',fin:'19:00',comida:['15:00','16:00']}
];
const siguienteTurno = (id,desde=0) => {
  const e=estilistas.find(x=>x.id===id);
  while(!e.dias.includes(fechaAux(desde).getDay()))desde++;
  return fechaClave(fechaAux(desde));
};
const servicios = [
  {id:'manicure',nombre:'Manicure en gel',tipo:'Uñas',minutos:60,precio:390},
  {id:'acrilico',nombre:'Uñas acrílicas',tipo:'Uñas',minutos:90,precio:560},
  {id:'corte',nombre:'Corte y peinado',tipo:'Cabello',minutos:60,precio:420},
  {id:'color',nombre:'Coloración de cabello',tipo:'Cabello',minutos:120,precio:850}
];
const productos = [
  {id:'serum',nombre:'Sérum de brillo',categoria:'Cabello',marca:'ROLDAN CARE',detalle:'Aceite ligero para dar brillo y suavidad a las puntas. 50 ml.',precio:420,stock:8,anticipo:0,tono:'miel'},
  {id:'mascarilla',nombre:'Mascarilla reparadora',categoria:'Cabello',marca:'ROLDAN CARE',detalle:'Tratamiento cosmético de enjuague para cabello seco. 250 ml.',precio:590,stock:2,anticipo:150,tono:'rosa'},
  {id:'cuticula',nombre:'Aceite para cutículas',categoria:'Uñas',marca:'ROLDAN NAILS',detalle:'Aceite de uso diario para acondicionar las cutículas. 15 ml.',precio:230,stock:3,anticipo:0,tono:'lila'}
];
const citas = [
  {id:'R-101',fecha:siguienteTurno('kary'),hora:'11:00',estilista:'kary',servicio:'manicure',cliente:'Sofía M.',estado:'Pendiente'},
  {id:'R-102',fecha:siguienteTurno('norma'),hora:'12:00',estilista:'norma',servicio:'corte',cliente:'Gabriela L.',estado:'Pendiente'},
  {id:'R-103',fecha:siguienteTurno('marisol'),hora:'16:00',estilista:'marisol',servicio:'color',cliente:'Paola C.',estado:'Confirmada'},
  {id:'R-104',fecha:siguienteTurno('marisol',2),hora:'12:00',estilista:'marisol',servicio:'corte',cliente:'Andrea P.',estado:'Pendiente'}
];
const bloqueos = [{estilista:'kary',fecha:siguienteTurno('kary',4),inicio:'10:00',fin:'18:00',motivo:'Día libre'}];
const pedidos = [
  {id:'P-208',cliente:'Paola C.',total:820,estado:'Por preparar',metodo:'Tarjeta'},
  {id:'P-207',cliente:'Sofía M.',total:420,estado:'Entregado',metodo:'Tarjeta'},
  {id:'P-206',cliente:'Gabriela L.',total:590,estado:'Anticipo recibido',metodo:'Transferencia'}
];
const clientas = [
  {id:'gabriela',nombre:'Gabriela L.',puntos:142,formula:'Castaño nivel 5, reflejo neutro.',notas:'Prefiere tonos cálidos y citas por la mañana.',historial:[['2026-10-17','Coloración de cabello','Norma'],['2026-09-04','Corte y peinado','Norma']]},
  {id:'sofia',nombre:'Sofía M.',puntos:84,formula:'Sin fórmula registrada.',notas:'Prefiere rosa suave y forma almendra.',historial:[['2026-10-21','Manicure en gel','Kary'],['2026-09-30','Uñas acrílicas','Kary']]},
  {id:'paola',nombre:'Paola C.',puntos:63,formula:'Rubio oscuro, reflejo dorado.',notas:'Busca un acabado de bajo mantenimiento.',historial:[['2026-10-25','Coloración de cabello','Marisol']]}
].map((c,i)=>({...c,email:c.id+'@example.com',telefono:'+52 55 0100 01'+String(i+10)}));
const nivelesLealtad = [
  {nombre:'Esencial',meta:0,recompensa:'Tarjeta digital y acceso al programa.'},
  {nombre:'Brillo',meta:60,recompensa:'Detalle de cuidado en tu próxima visita.'},
  {nombre:'Rosa',meta:120,recompensa:'$100 MXN de descuento en un servicio seleccionado.'}
];
const resenas = [
  {id:'r1',nombre:'Sofía M.',estrellas:5,servicio:'Uñas',texto:'Me ayudaron a elegir un rosa que combina con todo. ¡Me encantó!',estado:'Publicada'},
  {id:'r2',nombre:'Gabriela L.',estrellas:5,servicio:'Cabello',texto:'Me explicaron qué podía esperar del tinte y cómo cuidarlo después.',estado:'Publicada'},
  {id:'r3',nombre:'Paola C.',estrellas:4,servicio:'Cabello',texto:'Encontré un horario que me funcionó y el peinado quedó muy natural.',estado:'Pendiente'}
];
function horasLibres(estilista, servicio, fecha, agenda=citas) {
  if (!estilista.dias.includes(fecha.getDay())) return [];
  const clave=fechaClave(fecha), ahora=new Date(), hoy=clave===fechaClave(ahora), inicio=aMin(estilista.inicio), fin=aMin(estilista.fin);
  const ocupados=[estilista.comida, ...bloqueos.filter(b=>b.estilista===estilista.id&&b.fecha===clave).map(b=>[b.inicio,b.fin]), ...agenda.filter(c=>c.estilista===estilista.id && c.fecha===clave).map(c=>[c.hora,horaTexto(aMin(c.hora)+(c.minutos??servicios.find(s=>s.id===c.servicio).minutos))])];
  const libres=[];
  for(let h=inicio; h+servicio.minutos<=fin; h+=30) {
    if (hoy && h<=ahora.getHours()*60+ahora.getMinutes()) continue;
    if (!ocupados.some(([a,b])=>h<aMin(b) && h+servicio.minutos>aMin(a))) libres.push(horaTexto(h));
  }
  return libres;
}
function aviso(texto='Demo: función disponible en la versión final') {
  document.querySelector('#aviso').textContent=texto;
}

function selectorFoto(id,texto){
  return `<label class="file-picker"><span>${texto}</span><span class="file-box"><input id="${id}" name="foto" type="file" accept="image/jpeg,image/png,image/webp"><span class="file-button" aria-hidden="true">Elegir archivo</span><span id="${id}-nombre" class="file-name" aria-live="polite">Sin archivo seleccionado</span></span></label>`;
}
function nombreFoto(input,nombre='Sin archivo seleccionado'){
  const destino=document.getElementById(input.id+'-nombre');
  if(destino)destino.textContent=nombre;
}
