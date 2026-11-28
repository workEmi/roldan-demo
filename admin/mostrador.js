'use strict';

function estadoCaja(){
  return leerLocal('mostrador')??{pendientes:[],sincronizadas:[],conflictos:[]};
}
function mostrador(){
  const {pendientes,sincronizadas,conflictos}=estadoCaja();
  const productosPorId=new Map(productos.map(p=>[p.id,p]));
  return titulo('Ventas de mostrador','Caja de muestra con cola local. No se cobra ni se descuenta stock real.')+
    `<div class="stack"><section class="card stack"><div class="panel-title"><h2>Estado de la recepción</h2><span class="status" data-conexion></span></div>
    <p><strong id="pos-pendientes">${pendientes.length}</strong> pendientes de sincronizar · <strong id="pos-sincronizadas">${sincronizadas.length}</strong> sincronizados (simulación)</p>
    <p class="note">El inventario web es la fuente de verdad. En producción, separa un cupo de mostrador antes de perder conexión. Aquí los tickets son de prueba y cualquier conflicto de stock de muestra se marca para administración.</p>
    <div class="actions"><button type="button" class="secondary" data-instalar>Instalar en la PC de recepción</button></div><p data-instalacion>Abre esta demo con internet antes de usarla sin conexión.</p></section>
    <form class="card stack admin-form" data-form="venta">
      ${selector('Producto','producto',productos.map(p=>[p.id,p.nombre+' · '+dinero(p.precio)]))}
      ${input('Cantidad','cantidad','number',1,'min="1" max="99" step="1" required')}
      ${selector('Método de cobro','metodo',[['efectivo','Efectivo'],['terminal','Terminal externa (solo registro)']])}
      ${campoPropina()}<button>${navigator.onLine?'Simular registro de venta':'Guardar ticket en esta PC'}</button>
    </form>
    ${pendientes.length?caja('Tickets pendientes',tabla(['Folio','Producto','Unidades'],pendientes.map(t=>[t.folio,productosPorId.get(t.producto).nombre,t.cantidad]))):''}
    ${conflictos.length?caja('Conflictos para administración',tabla(['Folio','Producto','Unidades','Acción requerida'],conflictos.map(t=>[t.folio,productosPorId.get(t.producto).nombre,t.cantidad,'Revisar stock de muestra']))):''}</div>`;
}
function simularSync(){
  if(!navigator.onLine)return false;
  const caja=estadoCaja();
  if(!caja.pendientes.length)return false;
  const unidades=new Map(productos.map(p=>[p.id,p.stock]));
  for(const t of caja.sincronizadas)unidades.set(t.producto,unidades.get(t.producto)-t.cantidad);
  let ok=0,nuevosConflictos=0;
  for(const t of caja.pendientes){
    if(unidades.get(t.producto)>=t.cantidad){
      unidades.set(t.producto,unidades.get(t.producto)-t.cantidad);
      caja.sincronizadas.push(t);ok++;
    }else{caja.conflictos.push(t);nuevosConflictos++;}
  }
  caja.pendientes=[];
  if(!guardarLocal('mostrador',caja)){aviso('No se pudo guardar la sincronización simulada. Los tickets siguen en la cola local.');return false;}
  aviso(`Sincronización simulada. Tickets registrados: ${ok}.${nuevosConflictos?' Conflictos para administración: '+nuevosConflictos+'.':''}`);
  return true;
}
function registrarVenta(f){
  const {producto,cantidad,metodo,propina:valorPropina}=Object.fromEntries(new FormData(f)), unidades=Number(cantidad), propina=propinaValida(valorPropina);
  if(!productos.some(p=>p.id===producto)||!Number.isInteger(unidades)||unidades<1||unidades>99||propina===null)return;
  const caja=estadoCaja();
  caja.pendientes.push({folio:crypto.randomUUID(),producto,cantidad:unidades,metodo,propina,fecha:fechaClave(fechaAux(0)),total:productos.find(p=>p.id===producto).precio*unidades});
  if(!guardarLocal('mostrador',caja)){aviso('No se pudo guardar el ticket en esta PC. Comprueba que el navegador permita almacenamiento local.');return;}
  if(navigator.onLine)simularSync();else aviso('Ticket de muestra guardado en esta PC. Se sincronizará al volver internet.');
  render(true);
}
