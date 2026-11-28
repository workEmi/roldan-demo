'use strict';

const opcionesPermisos={
  recepcion:['hoy','citas','clientes','mostrador','pedidos','descargas','stock'],
  estilista:['mi-calendario','citas','descargas']
};
const permisosGuardados=rol=>leerLocal('permisos-v2')?.[rol]??permisosPanel[rol]??[];
const ajustesProteccion=()=>leerLocal('seguridad-demo')??{totp:false,minutos:15};
const sesionesActivasDemo=()=>leerLocal('sesiones-demo')??[];
const duracionDemo=()=>ajustesProteccion().minutos*60000;
const sesionVigenteDemo=()=>{
  const id=leerSesion('dispositivo-demo');
  return sesionesActivasDemo().find(s=>s.id===id&&Date.now()-s.actividad<duracionDemo());
};
const dispositivoDemo=()=>/Android|iPhone|iPad/.test(navigator.userAgent)?'Móvil':'Navegador de escritorio';
let pendienteTotp=null, temporizadorPanel, ultActividad=0;

async function codigoTotpDemo(intervalo=Math.floor(Date.now()/30000)){
  const clave=await crypto.subtle.importKey('raw',new TextEncoder().encode('12345678901234567890'),{name:'HMAC',hash:'SHA-1'},false,['sign']);
  const contador=new ArrayBuffer(8), v=new DataView(contador);
  v.setBigUint64(0,BigInt(intervalo));
  const firma=new DataView(await crypto.subtle.sign('HMAC',clave,contador));
  const pos=firma.getUint8(firma.byteLength-1)&15;
  return String((firma.getUint32(pos)&0x7fffffff)%1000000).padStart(6,'0');
}
const lectorTotp=()=>titulo('Verificación en dos pasos','Código temporal de práctica. No es un segundo factor real para esta demo.')+
  '<form class="card stack" data-form="codigo-totp"><label>Código de seis dígitos<input name="codigo" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label><button>Validar código</button><button type="button" class="secondary" data-codigo-demo>Mostrar código de práctica vigente</button><output data-totp-resultado aria-live="polite"></output><button class="secondary" type="button" data-totp-cancelar>Volver al acceso</button></form>';
const qrIlustrativo=()=>`<svg viewBox="0 0 21 21" width="100" height="100" role="img" aria-label="QR de muestra no escaneable"><rect width="21" height="21" fill="white"/>${[[1,1],[13,1],[1,13]].map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="7" height="7" fill="black"/><rect x="'+(x+1)+'" y="'+(y+1)+'" width="5" height="5" fill="white"/><rect x="'+(x+2)+'" y="'+(y+2)+'" width="3" height="3" fill="black"/>').join('')}<path d="M9 7h2v5h3v3h5v4h-5v-2h-3v3H9v-8H7v-2h2Z"/></svg>`;
function seguridadPanel(){
  const a=ajustesProteccion(), actual=leerSesion('dispositivo-demo');
  const lista=sesionesActivasDemo().filter(s=>Date.now()-s.actividad<duracionDemo());
  return titulo('Seguridad y sesiones','Simulación local. No protege datos ni verifica identidad real.')+
    '<div class="board"><form class="card stack" data-form="seguridad-demo"><h2>Segundo factor de la dueña</h2>'+qrIlustrativo()+'<p>QR de ejemplo, no escaneable. El código de práctica usa un secreto público y cambia cada 30 segundos.</p>'+
    check('Pedir código temporal después de la contraseña', 'totp',a.totp)+input('Cerrar por inactividad (minutos)','minutos','number',a.minutos,'min="1" max="120" required')+
    '<button>Guardar configuración de muestra</button></form>'+caja('Sesiones activas en este navegador',tablaSi(['Cuenta','Dispositivo','Última actividad','Acción'],lista.map(s=>[escapar(cuentasPanel.find(c=>c.id===s.cuenta)?.nombre??'Otra cuenta ficticia'),escapar(s.dispositivo),new Date(s.actividad).toLocaleString('es-MX'),s.id===actual?'Esta sesión':'<button class="secondary compact" data-revocar-sesion="'+s.id+'">Cerrar sesión</button>'])))+'</div>';
}
function permisosEditor(){
  return '<form class="card stack" data-form="permisos-v2"><h2>Permisos editables por rol</h2><p>Los módulos exclusivos de dueña no se pueden delegar. Las estilistas conservan acceso solo a sus citas.</p>'+
    Object.entries(opcionesPermisos).map(([rol,r])=>'<fieldset><legend>'+rolesPanel[rol]+'</legend>'+r.map(perm=>check(rutas.find(([k])=>k===perm)?.[1]??perm,rol+'-'+perm,permisosGuardados(rol).includes(perm))).join('')+'</fieldset>').join('')+'<button>Guardar permisos de muestra</button></form>';
}
function guardarProteccion(f){
  if(sesionAdmin()?.rol!=='administracion')return;
  const d=new FormData(f);
  if(f.dataset.form==='permisos-v2'){
    if(!guardarLocal('permisos-v2',Object.fromEntries(Object.entries(opcionesPermisos).map(([rol,ps])=>[rol,ps.filter(p=>d.has(rol+'-'+p))]))))return;
  }else{
    const minutos=Number(d.get('minutos'));
    if(!Number.isInteger(minutos)||minutos<1||minutos>120||!guardarLocal('seguridad-demo',{totp:d.has('totp'),minutos}))return;
  }
  aviso('Configuración de práctica guardada.');programarInactividad();
}
function registrarDispositivo(cuenta){
  const id=crypto.randomUUID(), ahora=Date.now();
  const lista=sesionesActivasDemo().filter(s=>ahora-s.actividad<duracionDemo());
  if(!guardarLocal('sesiones-demo',[...lista,{id,cuenta:cuenta.id,dispositivo:dispositivoDemo(),actividad:ahora}])||!escribirSesion('dispositivo-demo',id))return false;
  ultActividad=0;programarInactividad();
  return true;
}
function cerrarSesionDemo(){
  const id=leerSesion('dispositivo-demo');
  if(id)guardarLocal('sesiones-demo',sesionesActivasDemo().filter(s=>s.id!==id));
  escribirSesion('dispositivo-demo',null);escribirSesion('sesion-admin',null);
  pendienteTotp=null;clearTimeout(temporizadorPanel);
}
function programarInactividad(){
  clearTimeout(temporizadorPanel);
  if(!leerSesion('sesion-admin'))return;
  const s=sesionVigenteDemo();
  if(!s){cerrarSesionDemo();render(true);aviso('La sesión de muestra se cerró. Vuelve a iniciar sesión.');return;}
  temporizadorPanel=setTimeout(programarInactividad,Math.max(1,s.actividad+duracionDemo()-Date.now()));
}
function unaActividadPanel(){
  const id=leerSesion('dispositivo-demo'), ahora=Date.now();
  if(!id||ahora-ultActividad<2000)return;
  if(!sesionVigenteDemo()){programarInactividad();return;}
  ultActividad=ahora;
  guardarLocal('sesiones-demo',sesionesActivasDemo().map(s=>s.id===id?{...s,actividad:ahora}:s));
  programarInactividad();
}
async function validarTotp(f){
  if(!pendienteTotp||Date.now()>pendienteTotp.vence){pendienteTotp=null;render(true);aviso('El paso de verificación caducó.');return;}
  const p=pendienteTotp,c=Math.floor(Date.now()/30000),codigos=await Promise.all([codigoTotpDemo(c),codigoTotpDemo(c-1)]);
  if(p!==pendienteTotp)return;
  if(!codigos.includes(f.elements.codigo.value)){
    if(++p.intentos>=5){pendienteTotp=null;render(true);}
    aviso('Código de práctica incorrecto.');return;
  }
  pendienteTotp=null;completarEntradaPanel(p.cuenta);
}
window.addEventListener('storage',e=>{
  if(e.key===claveDemo('sesiones-demo')||e.key===claveDemo('seguridad-demo'))programarInactividad();
  if(e.key===claveDemo('permisos-v2')&&sesionAdmin())render();
});
['pointerdown','keydown'].forEach(evento=>document.addEventListener(evento,unaActividadPanel));
document.addEventListener('click',async e=>{
  const b=e.target.closest?.('[data-revocar-sesion],[data-codigo-demo],[data-totp-cancelar]');
  if(!b)return;
  if(b.hasAttribute('data-totp-cancelar')){pendienteTotp=null;render(true);return;}
  if(b.hasAttribute('data-codigo-demo')&&pendienteTotp){const r=b.form.querySelector('output');r.textContent=await codigoTotpDemo();return;}
  if(b.dataset.revocarSesion&&sesionAdmin()?.rol==='administracion'){
    guardarLocal('sesiones-demo',sesionesActivasDemo().filter(s=>s.id!==b.dataset.revocarSesion));render();aviso('Sesión de muestra cerrada.');
  }
});
