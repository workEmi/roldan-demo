'use strict';

const respaldoConfig=()=>leerPestana('respaldo-config')??{frecuencia:'diario',retencion:7,destino:'local'};
const copiasDemo=()=>leerPestana('copias')??[];
const clavesRespaldo=['negocio','cupones','usos-cupon','facturas','cfdi'];
function crearCopia(origen){
  if(!puedeAbrir(sesionAdmin(),'respaldos'))return false;
  const cfg=respaldoConfig(), fecha=new Date().toISOString();
  const copia={version:1,id:crypto.randomUUID(),fecha,origen,destino:cfg.destino,
    datos:Object.fromEntries(clavesRespaldo.map(k=>[k,leerPestana(k)])),caja:leerLocal('mostrador')};
  return guardarPestana('copias',[copia,...copiasDemo()].slice(0,cfg.retencion));
}
function revisarRespaldos(){
  if(!puedeAbrir(sesionAdmin(),'respaldos'))return;
  const ultima=copiasDemo()[0], f=respaldoConfig().frecuencia;
  if(!ultima||Date.now()-Date.parse(ultima.fecha)>=(f==='diario'?1:7)*86400000)crearCopia('Programado (simulación)');
}
function respaldosAdmin(){
  const cfg=respaldoConfig(), copias=copiasDemo();
  return titulo('Respaldos automáticos','En esta demo se ejecutan al abrir el panel cuando toca. No hay tarea en segundo plano ni copia externa real.')+
   '<div class="board"><form class="card stack admin-form" data-form="respaldo-config"><h2>Programación</h2>'+
    selector('Frecuencia','frecuencia',[['diario','Diaria'],['semanal','Semanal']],cfg.frecuencia)+
    input('Copias a conservar','retencion','number',cfg.retencion,'min="1" max="14" required')+
    selector('Destino previsto','destino',[['local','Carpeta local'],['externo','Carpeta local + copia externa (simulada)']],cfg.destino)+
    '<button>Guardar programación</button><button type="button" class="secondary" data-copia>Crear copia ahora</button></form>'+
    caja('Último respaldo',copias.length?'<p>Generado · '+new Date(copias[0].fecha).toLocaleString('es-MX')+' · '+copias[0].origen+'</p>':'<p>Sin respaldos.</p>')+'</div>'+
    caja('Historial de copias',tablaSi(['Fecha','Origen','Destino','Acción'],copias.map(c=>[new Date(c.fecha).toLocaleString('es-MX'),c.origen,c.destino==='externo'?'Local + externo (simulado)':'Local',`<button class="secondary compact" data-bajar-copia="${c.id}">Descargar JSON</button>`])))+
    (copias.length?'<form class="card stack admin-form" data-form="restaurar-copia"><h2>Ensayo de restauración</h2>'+
      selector('Copia','copia',copias.map(c=>[c.id,new Date(c.fecha).toLocaleString('es-MX')+' · '+c.origen]))+
      '<p>Compara el contenido antes de una restauración real. El ensayo no reemplaza datos ni sube archivos.</p><button>Simular restauración</button><p id="restaurado" role="status"></p></form>':'');
}
function gestionarRespaldo(f){
  if(!puedeAbrir(sesionAdmin(),'respaldos'))return;
  if(f.dataset.form==='restaurar-copia'){
    const c=copiasDemo().find(x=>x.id===f.elements.copia.value);
    if(c)document.querySelector('#restaurado').textContent='Copia legible: '+Object.values(c.datos).filter(x=>x!==null).length+' módulos con datos y '+(c.caja?.pendientes.length??0)+' tickets pendientes. No se reemplazó información.';
    return;
  }
  const cfg=Object.fromEntries(new FormData(f));cfg.retencion=Number(cfg.retencion);
  if(!['diario','semanal'].includes(cfg.frecuencia)||!['local','externo'].includes(cfg.destino)||!Number.isInteger(cfg.retencion)||cfg.retencion<1||cfg.retencion>14)return;
  if(guardarPestana('respaldo-config',cfg)&&guardarPestana('copias',copiasDemo().slice(0,cfg.retencion))){render(true);aviso('Programación de muestra guardada.');}
}
document.addEventListener('click',e=>{
  if(!puedeAbrir(sesionAdmin(),'respaldos'))return;
  if(e.target.closest('[data-copia]')){
    if(crearCopia('Manual')){render(true);aviso('Respaldo de muestra creado.');}else aviso('No se pudo guardar la copia de esta pestaña.');
  }
  const b=e.target.closest('[data-bajar-copia]');
  if(b){const c=copiasDemo().find(x=>x.id===b.dataset.bajarCopia);if(c)archivoDemo('roldan-demo-'+c.fecha.slice(0,10)+'.json','application/json',JSON.stringify(c,null,2));}
});
