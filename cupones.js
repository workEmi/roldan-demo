'use strict';

const cuponesBase=[
 {codigo:'ROLDAN10',tipo:'porcentaje',valor:10,minimo:300,desde:'',hasta:'',maximo:30,persona:1,ambito:'producto',activo:true},
 {codigo:'CITA50',tipo:'monto',valor:50,minimo:350,desde:'',hasta:'',maximo:20,persona:1,ambito:'servicio',activo:true}
];
const cuponesDemo=()=>leerPestana('cupones')??cuponesBase;
const usosCupon=()=>leerPestana('usos-cupon')??[];
const centavos=n=>Math.round(n*100)/100;
const monedaExacta=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:2,minimumFractionDigits:0}).format(n);
function evaluarCupon(codigo,ambito,base,cliente,excluir=null){
  codigo=String(codigo??'').trim().toUpperCase();
  if(!codigo)return {descuento:0};
  const c=cuponesDemo().find(c=>c.codigo===codigo), dia=fechaClave(fechaAux(0)), usos=usosCupon().filter(u=>u.codigo===codigo&&u.id!==excluir);
  if(!c?.activo)return {error:'Cupón inválido o inactivo.'};
  if((c.desde&&dia<c.desde)||(c.hasta&&dia>c.hasta))return {error:'Cupón fuera de vigencia.'};
  if(c.invitados&&!c.invitados.includes(cliente))return {error:'Este cupón corresponde a la lista de invitación de muestra.'};
  if(c.ambito!=='ambos'&&c.ambito!==ambito)return {error:'El cupón no aplica a esta compra o cita.'};
  if(base<c.minimo)return {error:'Importe mínimo: '+monedaExacta(c.minimo)+'.'};
  if(c.maximo&&usos.length>=c.maximo)return {error:'Se alcanzó el límite de usos del cupón.'};
  if(c.persona&&usos.filter(u=>u.cliente===cliente).length>=c.persona)return {error:'Ya usaste este cupón el máximo de veces.'};
  return {codigo,descuento:centavos(Math.min(base,c.tipo==='monto'?c.valor:base*c.valor/100))};
}
function usarCupon(c,cliente,previo=null){
  if(!c.codigo&&!previo)return true;
  const id=crypto.randomUUID(), usos=usosCupon().filter(x=>x.id!==previo);
  return guardarPestana('usos-cupon',c.codigo?[...usos,{id,codigo:c.codigo,cliente}]:usos)&&(c.codigo?id:true);
}
const codigoCupon=(valor='')=>`<label>Cupón (opcional)<input name="cupon" value="${escapar(valor)}" maxlength="24" autocapitalize="characters" autocomplete="off" placeholder="Código de descuento"></label>`;
function confirmarCompra(f){
  const propina=propinaValida(f.elements.propina.value);
  if(propina===null){aviso('Revisa el importe de la propina.');return;}
  const precio=importeBolsa();
  if(!bolsa.size||precio.cupon.error){aviso(precio.cupon.error??'Agrega productos a tu bolsa.');return;}
  if(!usarCupon(precio.cupon,'sofia@example.com')){aviso('No pudimos guardar el canje de muestra.');return;}
  codigoBolsa='';bolsa.clear();render({enfocar:true});aviso('Pedido de prueba registrado. Total de muestra hoy: '+monedaExacta(precio.hoy+propina)+(propina?' (incluye '+monedaExacta(propina)+' de propina)':'')+'. No hubo cobros.');
}
let codigoBolsa='';
function importeBolsa(){
  const lineas=productos.filter(p=>bolsa.has(p.id));
  const subtotal=lineas.reduce((t,p)=>t+p.precio*bolsa.get(p.id),0), inicial=lineas.reduce((t,p)=>t+(p.anticipo||p.precio)*bolsa.get(p.id),0);
  const cupon=evaluarCupon(codigoBolsa,'producto',subtotal,'sofia@example.com'), total=centavos(subtotal-(cupon.descuento??0));
  // Preserve the pending balance when the discount fits in the amount due today.
  const hoy=Math.max(0,centavos(inicial-(cupon.descuento??0)));
  return {lineas,subtotal,cupon,total,hoy,saldo:centavos(total-hoy)};
}
function aplicarCuponBolsa(f){
  codigoBolsa=f.elements.cupon.value.trim().toUpperCase();render();
  document.querySelector('[data-form=cupon-bolsa] input')?.focus();
}
function cuponesPublicos(){
  const dia=fechaClave(fechaAux(0)), ofertas=cuponesDemo().filter(c=>!c.invitados&&c.activo&&(!c.desde||c.desde<=dia)&&(!c.hasta||c.hasta>=dia));
  return pagina(encabezado('BENEFICIOS ROLDAN','Cupones','Códigos de muestra para probar en la bolsa o en la agenda.')+
    '<div class="cards">'+(ofertas.map(c=>`<article class="card stack"><h2>${escapar(c.codigo)}</h2><strong>${c.tipo==='porcentaje'?c.valor+'%':monedaExacta(c.valor)} de descuento</strong><p>Mínimo ${monedaExacta(c.minimo)} · ${{producto:'Productos',servicio:'Servicios',ambos:'Productos y servicios'}[c.ambito]}</p><p>${c.hasta?'Vigente hasta '+escapar(c.hasta):'Sin fecha de vencimiento en esta muestra'} · ${c.persona?c.persona+' por clienta':'Sin límite por clienta'}</p><a class="button secondary" href="#${c.ambito==='servicio'?'agendar':'tienda'}">Ver ${c.ambito==='servicio'?'agenda':'tienda'}</a></article>`).join('')||'<p>Por ahora no hay códigos activos.</p>')+'</div><p><a href="#politicas">Consultar políticas de uso</a></p>');
}
