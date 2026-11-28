'use strict';

const temasDisponibles=['a','b','c'];
const urlTema=new URL(location.href);
const claveTema='roldan:tema:'+new URL('.',document.currentScript.src).pathname;
let temaActivo;
function leerTema(){
  try{return sessionStorage.getItem(claveTema);}catch{return null;}
}
function aplicarTema(tema){
  temaActivo=tema;
  document.documentElement.classList.remove(...temasDisponibles.map(t=>'tema-'+t));
  document.documentElement.classList.add('tema-'+tema);
  try{sessionStorage.setItem(claveTema,tema);}catch{}
  document.querySelectorAll('[data-tema]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tema===tema)));
}
const temaPedido=urlTema.searchParams.get('tema')??leerTema();
aplicarTema(temasDisponibles.includes(temaPedido)?temaPedido:'a');
document.addEventListener('DOMContentLoaded',()=>aplicarTema(temaActivo));
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tema]');if(!b)return;
  const url=new URL(location.href);url.searchParams.set('tema',b.dataset.tema);history.replaceState(null,'',url);
  aplicarTema(b.dataset.tema);
});
