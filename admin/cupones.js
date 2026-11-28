'use strict';

function gestionCupones(id){
  const lista=cuponesDemo(), c=lista.find(c=>c.codigo===id);
  if(c||id==='nuevo')return titulo(c?'Editar cupón':'Nuevo cupón','Los cambios viven en esta pestaña.')+enlace('cupones','← Volver a cupones')+
    `<form class="card stack admin-form" data-form="cupon-admin" data-id="${escapar(c?.codigo)}">${input('Código','codigo','text',c?.codigo,'required maxlength="24" pattern="[A-Za-z0-9_\\-]{3,24}" '+(c?'readonly':''))}${selector('Tipo','tipo',[['porcentaje','Porcentaje'],['monto','Monto fijo']],c?.tipo)}${input('Valor','valor','number',c?.valor,'min=".01" max="100000" step=".01" required')}${input('Compra mínima (MXN)','minimo','number',c?.minimo??0,'min="0" max="100000" step=".01" required')}${selector('Aplica a','ambito',[['producto','Productos'],['servicio','Servicios'],['ambos','Productos y servicios']],c?.ambito)}${input('Válido desde (opcional)','desde','date',c?.desde)}${input('Válido hasta (opcional)','hasta','date',c?.hasta)}${input('Usos máximos (0 = sin límite)','maximo','number',c?.maximo??0,'min="0" max="100000" required')}${input('Usos por clienta (0 = sin límite)','persona','number',c?.persona??1,'min="0" max="100000" required')}${check('Activo','activo',c?.activo??true)}<button>Guardar cupón</button>${c?`<button class="secondary" type="button" data-baja-cupon="${escapar(c.codigo)}">Dar de baja</button>`:''}</form>`;
  return titulo('Cupones','Crea descuentos para productos y servicios y controla su vigencia.','<a class="button" href="#cupones/nuevo">+ Nuevo cupón</a>')+
    caja('Cupones de muestra',tabla(['Código','Descuento','Mínimo','Vigencia','Usos','Estado','Acción'],lista.map(x=>[escapar(x.codigo),x.tipo==='porcentaje'?x.valor+'%':monedaExacta(x.valor),monedaExacta(x.minimo),(x.desde||'—')+' → '+(x.hasta||'—'),usosCupon().filter(u=>u.codigo===x.codigo).length+' / '+(x.maximo||'sin límite'),estatus(x.activo?'Activo':'Inactivo'),enlace('cupones/'+x.codigo,'Editar')])));
}
function guardarCuponAdmin(f){
  if(!puedeAbrir(sesionAdmin(),'cupones'))return;
  const d=new FormData(f), {tipo,ambito,desde,hasta}=Object.fromEntries(d), id=f.dataset.id, lista=cuponesDemo(), codigo=d.get('codigo').trim().toUpperCase();
  const [valor,minimo,maximo,persona]=['valor','minimo','maximo','persona'].map(k=>Number(d.get(k)));
  if(!/^[A-Z0-9_-]{3,24}$/.test(codigo)||!['porcentaje','monto'].includes(tipo)||!['producto','servicio','ambos'].includes(ambito)||valor<=0||valor>(tipo==='porcentaje'?100:100000)||minimo<0||minimo>100000||
    ![maximo,persona].every(x=>Number.isInteger(x)&&x>=0&&x<=100000)||(maximo&&persona>maximo)||(desde&&hasta&&desde>hasta)||(!id&&lista.some(c=>c.codigo===codigo))||(id&&id!==codigo)){
    aviso('Revisa código, valor, límites y fechas. El código no se puede duplicar.');return;
  }
  const c={...lista.find(x=>x.codigo===id),codigo,tipo,ambito,desde,hasta,valor,minimo,maximo,persona,activo:d.has('activo')};
  if(guardarPestana('cupones',id?lista.map(x=>x.codigo===id?c:x):[...lista,c]))location.hash='cupones';
  else aviso('No se pudo guardar el cupón.');
}
function bajaCupon(codigo){
  if(!puedeAbrir(sesionAdmin(),'cupones'))return;
  if(guardarPestana('cupones',cuponesDemo().map(c=>c.codigo===codigo?{...c,activo:false}:c)))location.hash='cupones';
}
