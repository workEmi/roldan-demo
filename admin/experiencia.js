'use strict';

function clientes(id){
  const c=clientas.find(x=>x.id===id);
  if(!c)return titulo('Clientes','Busca por nombre, teléfono o correo y abre la ficha de cada clienta.')+
    `<section class="card stack"><form class="filters filtros-listado" role="search" id="filtros-clientas"><label>Buscar clienta<input name="busqueda" type="search" placeholder="Nombre, teléfono o correo"></label></form><div id="resultados-clientas">${resultadosClientas()}</div></section>`;
  return enlace('clientes','← Volver a clientes')+titulo('Ficha: '+c.nombre,'Perfil de muestra para recepción.')+
    `<div class="board">${caja('Notas y fórmula',`<div class="stack"><p><strong>Fórmula de tinte:</strong> ${c.formula}</p><p><strong>Notas:</strong> ${c.notas}</p></div>`)}${caja('Lealtad',`<p><strong>${c.puntos} puntos</strong> · Nivel ${[...nivelesLealtad].reverse().find(n=>c.puntos>=n.meta).nombre}</p>`,puedeAbrir(sesionAdmin(),'lealtad')?enlace('lealtad','Ajustes ↗'):'')}</div><div class="stack">${caja('Historial de citas',tabla(['Fecha','Servicio','Estilista'],c.historial))}${caja('Compras',tabla(['Pedido','Total','Estado'],pedidos.filter(p=>p.cliente===c.nombre).map(p=>[p.id,dinero(p.total),p.estado])))}</div>`+extrasFicha(c);
}
function lealtadAdmin(){
  return titulo('Programa de lealtad','Configura las reglas y recompensas de muestra.')+
    form(input('Pesos por punto (MXN)','pesos-punto','number',20,'min="1" required')+
      nivelesLealtad.map((n,i)=>`<fieldset><legend>${n.nombre}</legend><div class="form-row">${input('Puntos requeridos','meta-'+i,'number',n.meta,'min="0" required')}${input('Recompensa','recompensa-'+i,'text',n.recompensa,'required')}</div></fieldset>`).join(''));
}
function resenasAdmin(){
  return titulo('Moderación de reseñas','Aprueba u oculta reseñas de ejemplo. Los cambios de muestra solo se ven en esta pestaña.')+
    `<div class="cards">${resenasDemo().map(r=>`<article class="card stack"><span class="status">${estadoResena(r)}</span><h3>${r.nombre}</h3><p><span class="review-stars" aria-label="${r.estrellas} de 5 estrellas">${'★'.repeat(r.estrellas)}</span> · ${r.servicio}</p><p>${escapar(r.texto)}</p><div class="actions"><button class="compact" data-resena="${r.id}" value="Publicada" ${estadoResena(r)==='Publicada'?'disabled':''}>Aprobar</button><button class="secondary compact" data-resena="${r.id}" value="Oculta" ${estadoResena(r)==='Oculta'?'disabled':''}>Ocultar</button></div></article>`).join('')}</div>`;
}
const cifras=[
  {nombre:'Kary',servicios:18,ventas:8520,comision:1704},
  {nombre:'Norma',servicios:14,ventas:10640,comision:2128},
  {nombre:'Marisol',servicios:11,ventas:9340,comision:1868}
];
function reportes(){
  const metrics=[['Ventas (MXN)','ventas',dinero],['Servicios completados','servicios',n=>n],['Comisiones (MXN)','comision',dinero]];
  const seguimiento=[['Kary',48,72,9],['Norma',52,80,7],['Marisol',54,80,8]];
  const comparativo=caja('Comparativo mensual · datos ilustrativos',tabla(['Estilista','Ticket medio','Ocupación','Clientas recurrentes'],cifras.map((c,i)=>{
    const [,horas,disponibles,recurrentes]=seguimiento[i];
    return [c.nombre,dinero(c.ventas/c.servicios),Math.round(horas/disponibles*100)+'% · '+horas+'/'+disponibles+' h',recurrentes+' visitas recurrentes registradas'];
  })));
  return titulo('Reportes','Resumen ilustrativo del mes por estilista. Comisión de muestra: 20% de las ventas.')+
    `<div class="cards">${metrics.map(([t,k,f])=>caja(t,`<ul class="report-list">${cifras.map(c=>`<li><div><strong>${c.nombre}</strong><span>${f(c[k])}</span></div><div class="report-track" aria-hidden="true"><span style="width:${Math.round(c[k]/Math.max(...cifras.map(x=>x[k]))*100)}%"></span></div></li>`).join('')}</ul>`)).join('')}</div>`+comparativo;
}
