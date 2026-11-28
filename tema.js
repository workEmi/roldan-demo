'use strict';

const nombresTemas={a:'Blanco Apple',b:'Noir Editorial',c:'Rosa Nude',d:'Roldan Signature'};
const temasDisponibles=Object.keys(nombresTemas);
const rutaTema=new URL('.',document.currentScript.src).pathname;
const claveTema='roldan:tema:'+rutaTema, claveEstiloSitio='roldan:estilo-sitio:'+rutaTema;
const panelTema=location.pathname.startsWith(rutaTema+'admin/');
const raizTema=document.documentElement;
let temaActivo;

function leerEstilo(clave){
  try{return JSON.parse(localStorage.getItem(clave));}catch{return null;}
}
function guardarEstilo(clave,valor){
  try{localStorage.setItem(clave,JSON.stringify(valor));return true;}catch{return false;}
}
function estiloSitio(){
  const estilo=leerEstilo(claveEstiloSitio);
  return {predeterminado:temasDisponibles.includes(estilo?.predeterminado)?estilo.predeterminado:'d',permitir:estilo?.permitir!==false};
}
function aplicarTema(){
  const {predeterminado,permitir}=estiloSitio(), permitido=panelTema||permitir;
  const pedido=new URLSearchParams(location.search).get('tema');
  const eleccion=permitido?leerEstilo(claveTema):null;
  const anterior=temaActivo;
  temaActivo=[pedido,eleccion,predeterminado].find(t=>temasDisponibles.includes(t));
  raizTema.classList.remove(...temasDisponibles.map(t=>'tema-'+t));
  raizTema.classList.add('tema-'+temaActivo);
  raizTema.toggleAttribute('data-estilo-bloqueado',!permitido);
  document.querySelectorAll('[data-tema]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tema===temaActivo)));
  document.querySelectorAll('[data-estilo-actual]').forEach(el=>{el.textContent=nombresTemas[temaActivo];});
  if(!permitido)document.querySelectorAll('details.estilo[open]').forEach(d=>{d.open=false;});
  if(anterior&&anterior!==temaActivo)window.dispatchEvent(new Event('roldan:estilo'));
}
function cambiarEstiloSitio(predeterminado,permitir){
  if(!temasDisponibles.includes(predeterminado)||!guardarEstilo(claveEstiloSitio,{predeterminado,permitir}))return false;
  aplicarTema();
  return true;
}

aplicarTema();
window.addEventListener('pageshow',aplicarTema);
window.addEventListener('popstate',aplicarTema);
window.addEventListener('storage',e=>{if(!e.key||[claveTema,claveEstiloSitio].includes(e.key))aplicarTema();});
document.addEventListener('DOMContentLoaded',()=>{
  for(const d of document.querySelectorAll('details.estilo')){
    const lista=d.querySelector('.estilo-opciones');
    lista.insertAdjacentHTML('beforeend',temasDisponibles.map(t=>`<button class="estilo-opcion muestra-${t}" type="button" data-tema="${t}"><span class="estilo-muestra" aria-hidden="true">Aa</span><span>${nombresTemas[t]}</span><span class="estilo-marca" aria-hidden="true">✓</span></button>`).join(''));
  }
  aplicarTema();
  requestAnimationFrame(()=>requestAnimationFrame(()=>raizTema.classList.add('estilo-listo')));
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-tema], [data-tema-restablecer]');
  document.querySelectorAll('details.estilo[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});
  if(!b||raizTema.hasAttribute('data-estilo-bloqueado'))return;
  const d=b.closest('details'), nuevo=b.dataset.tema??null;
  if(nuevo&&!temasDisponibles.includes(nuevo))return;
  const url=new URL(location.href);
  // Keep the choice for this view if the browser blocks storage.
  if(guardarEstilo(claveTema,nuevo)||!nuevo)url.searchParams.delete('tema');
  else url.searchParams.set('tema',nuevo);
  history.replaceState(history.state,'',url);
  aplicarTema();
  d.open=false;d.querySelector('summary').focus();
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const d=e.target.closest?.('details.estilo[open]');
  if(d){e.preventDefault();d.open=false;d.querySelector('summary').focus();}
});
