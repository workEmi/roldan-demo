'use strict';

const baseDemo=new URL('.',document.currentScript.src);
const claveDemo=nombre=>'roldan:'+baseDemo.pathname+':'+nombre;
function leerLocal(nombre){
  try{return JSON.parse(localStorage.getItem(claveDemo(nombre)));}catch{return null;}
}
function guardarLocal(nombre,valor){
  try{localStorage.setItem(claveDemo(nombre),JSON.stringify(valor));return true;}catch{return false;}
}
function muestraCitas(){
  if(navigator.onLine){guardarLocal('citas',citas);return citas;}
  return leerLocal('citas')??citas;
}
const notaSinConexion=()=>navigator.onLine?'':'<p class="note aviso-conexion">Sin conexión. Mostramos la última copia disponible de las citas de muestra. Para agendar o cambiar una cita necesitas internet.</p>';
const modoApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let solicitudInstalacion, instalada=false;
function estadoConexion(){
  document.querySelectorAll('[data-conexion]').forEach(el=>{
    el.textContent=navigator.onLine?'En línea':'Sin conexión';
    el.classList.toggle('offline',!navigator.onLine);
  });
}
if('serviceWorker' in navigator){
  navigator.serviceWorker.register(new URL('sw.js',baseDemo)).catch(()=>{
    document.querySelectorAll('[data-instalacion]').forEach(el=>{el.textContent='El modo sin conexión requiere HTTPS o localhost y una primera visita con internet.';});
  });
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  solicitudInstalacion=e;
});
window.addEventListener('appinstalled',()=>{
  instalada=true;
  document.querySelectorAll('[data-instalacion]').forEach(el=>{el.textContent='Demo instalada en esta PC.';});
});
async function instalarDemo(){
  if(instalada||modoApp()){aviso('La demo ya está instalada en esta PC.');return;}
  if(!solicitudInstalacion){aviso('Si tu navegador lo permite, abre su menú y elige «Instalar aplicación». Necesitas una primera visita con internet.');return;}
  const evento=solicitudInstalacion;solicitudInstalacion=null;
  try{await evento.prompt();}catch{aviso('No se pudo abrir la instalación. Inténtalo desde el menú del navegador.');}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-instalar]'))instalarDemo();});
window.addEventListener('online',estadoConexion);
window.addEventListener('offline',estadoConexion);
estadoConexion();
