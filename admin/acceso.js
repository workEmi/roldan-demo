'use strict';

const clavePublica='RoldanDemo2026';
const reglaClave='Mínimo 10 caracteres, con al menos una letra y un número.';
const rolesPanel={administracion:'Dueña / administración',recepcion:'Recepción',estilista:'Estilista'};
const cuentasIniciales=[
  {id:'duena',nombre:'Dueña',email:'duena@roldan.example',rol:'administracion',activa:true},
  {id:'recepcion',nombre:'Recepción',email:'recepcion@roldan.example',rol:'recepcion',activa:true},
  ...estilistas.map(e=>({id:e.id,nombre:e.nombre,email:e.email,rol:'estilista',estilista:e.id,activa:true}))
];
const permisosPanel={recepcion:['hoy','citas','clientes','mostrador','pedidos','descargas'],estilista:['mi-calendario','citas','descargas']};
const inicioPanel={administracion:'inicio',recepcion:'citas',estilista:'mi-calendario'};
const leerSesion=nombre=>{
  try{return JSON.parse(sessionStorage.getItem(claveDemo(nombre)));}catch{return null;}
};
const escribirSesion=(nombre,valor)=>{
  try{
    if(valor===null)sessionStorage.removeItem(claveDemo(nombre));
    else sessionStorage.setItem(claveDemo(nombre),JSON.stringify(valor));
    return true;
  }catch{return false;}
};
let cuentasPanel=leerSesion('cuentas')??cuentasIniciales;
function sesionAdmin(){
  const id=leerSesion('sesion-admin');
  return sesionVigenteDemo()?.cuenta===id?cuentasPanel.find(c=>c.activa&&c.id===id):undefined;
}
function puedeAbrir(cuenta,ruta,id){
  if(!cuenta)return false;
  if(cuenta.rol==='administracion')return true;
  if(ruta==='mi-calendario'&&id&&cuenta.estilista!==id)return false;
  return permisosGuardados(cuenta.rol).includes(ruta);
}
function accesoPanel(){
  return titulo('Inicia sesión en el panel','Selecciona un perfil ficticio para explorar los permisos del salón.')+
    `<div class="board acceso-panel"><form class="card stack admin-form" data-form="ingreso">
      <label>Correo de muestra<input name="correo" type="email" autocomplete="off" required></label>
      <label>Contraseña de muestra<input name="password" type="password" autocomplete="off" required></label>
      <p class="note">La clave pública es <strong>${clavePublica}</strong>. No uses una contraseña real. La demo no verifica identidad ni protege datos.</p>
      <button>Entrar al panel</button>
    </form><section class="card stack"><h2>Perfiles de prueba</h2><p>Al elegir uno se completan sus datos de muestra.</p><div class="stack perfiles-demo">${cuentasPanel.filter(c=>c.activa).map(c=>`<button type="button" class="secondary" data-perfil="${c.id}">${escapar(c.nombre)}${c.rol==='estilista'?' · Estilista':''}</button>`).join('')}</div></section></div>`;
}
function ingresarPanel(f){
  const d=new FormData(f), correo=d.get('correo').trim().toLowerCase(), cuenta=cuentasPanel.find(c=>c.activa&&c.email===correo);
  if(!cuenta||d.get('password')!==clavePublica){aviso('Correo o contraseña de muestra incorrectos.');return;}
  f.reset();
  if(cuenta.rol==='administracion'&&ajustesProteccion().totp){pendienteTotp={cuenta,vence:Date.now()+120000,intentos:0};render(true);return;}
  completarEntradaPanel(cuenta);
}
function completarEntradaPanel(cuenta){
  if(!registrarDispositivo(cuenta)||!escribirSesion('sesion-admin',cuenta.id)){aviso('El navegador no permite guardar la sesión de muestra.');return;}
  programarInactividad();aviso('');
  if(puedeAbrir(cuenta,'mostrador'))simularSync();
  if(!location.hash||['#ingresar','#acceso-estilista'].includes(location.hash))location.hash=inicioPanel[cuenta.rol];
  else render(true);
}
function usuariosPanel(id){
  const u=cuentasPanel.find(c=>c.id===id);
  if(u||id==='nuevo'){
    const propio=u?.id===sesionAdmin()?.id;
    return enlace('usuarios','← Volver a usuarios')+titulo(u?'Editar usuario':'Nuevo usuario','Los cambios de ejemplo duran solo en esta pestaña.')+
      `<form class="card stack admin-form" data-form="usuario" data-usuario="${u?.id??''}">
        ${input('Nombre','nombre','text',u?.nombre,'required maxlength="80"')}
        ${input('Correo de muestra','correo','email',u?.email,'required maxlength="120"')}
        ${propio?`<p>Tu perfil conserva el rol ${rolesPanel[u.rol]} y permanece activo.</p>`:selector('Rol','rol',Object.entries(rolesPanel),u?.rol??'recepcion')+selector('Agenda de estilista (solo si aplica)','estilista',[['','Elegir agenda'],...estilistas.map(e=>[e.id,e.nombre])],u?.estilista)+check('Usuario activo','activa',u?.activa??true)}
        <p class="note">${reglaClave} En la demo se usa la clave pública para todos los perfiles; no se guardan contraseñas personales.</p>
        <button>Guardar usuario de muestra</button>
      </form>`;
  }
  const matriz=tabla(['Permiso',...Object.values(rolesPanel)],[
    ['Citas','Todas','Todas','Solo las suyas'],
    ['Calendario','Todos','—','Solo el suyo'],
    ['Clientas, mostrador y pedidos','Sí','Sí','—'],
    ['Inventario, reportes, operación, configuración y usuarios','Sí','—','—'],
    ['Descargas','Todas','Solo sus módulos','Solo sus citas']
  ]);
  return titulo('Usuarios y roles','Da de alta, desactiva y asigna permisos a cuentas de muestra.','<a class="button" href="#usuarios/nuevo">+ Nuevo usuario</a>')+
    `<div class="stack">${caja('Cuentas',tabla(['Usuario','Correo','Rol','Estado','Acción'],cuentasPanel.map(c=>[escapar(c.nombre),escapar(c.email),rolesPanel[c.rol],estatus(c.activa?'Activa':'Inactiva'),enlace('usuarios/'+c.id,'Editar')])))}${caja('Permisos base por rol',matriz)}${permisosEditor()}</div>`;
}
function guardarUsuarioPanel(f){
  const actual=sesionAdmin();
  if(actual?.rol!=='administracion')return;
  const d=new FormData(f), id=f.dataset.usuario, existente=cuentasPanel.find(c=>c.id===id),
    nombre=d.get('nombre').trim(),email=d.get('correo').trim().toLowerCase(),propio=actual.id===id,
    rol=propio?actual.rol:d.get('rol'),estilista=rol==='estilista'?d.get('estilista'):undefined;
  if(!nombre||!email||!Object.hasOwn(rolesPanel,rol))return;
  if(cuentasPanel.some(c=>c.id!==id&&c.email===email)){aviso('Ya existe una cuenta con ese correo.');return;}
  if(rol==='estilista'&&!estilistas.some(e=>e.id===estilista)){aviso('Selecciona la agenda para este perfil de estilista.');return;}
  const nueva={id:existente?.id??crypto.randomUUID(),nombre,email,rol,estilista,activa:propio||d.has('activa')};
  const cuentas=existente?cuentasPanel.map(c=>c.id===id?nueva:c):[...cuentasPanel,nueva];
  if(!escribirSesion('cuentas',cuentas)){aviso('No se pudo guardar esta cuenta de muestra.');return;}
  cuentasPanel=cuentas;location.hash='usuarios';
}
