'use strict';

const movimientoPermitido=matchMedia('(prefers-reduced-motion: no-preference)');
let transicionActiva, observadorSecciones;
const marcaRoldan=(clase='')=>`<svg class="marca-viva ${clase}" viewBox="0 0 253 88" role="img" aria-label="Roldan Salones"><g fill="currentColor" font-family="Georgia,serif" font-size="58" font-style="italic"><text x="5" y="56">R</text><text x="87" y="56">ldan</text></g><path class="espiral-roldan" d="M80 41c0-14-18-21-28-11-10 10-4 26 8 28 9 2 19-4 20-13 1-10-9-16-16-11-6 4-5 13 1 14 4 1 7-2 6-5" fill="none" stroke="var(--pink)" stroke-width="4.5" stroke-linecap="round"/><text x="18" y="78" fill="currentColor" font-family="Arial,sans-serif" font-size="11" letter-spacing="8">SALONES</text></svg>`;
function presentarSecciones(){
  observadorSecciones?.disconnect();
  if(!movimientoPermitido.matches||!('IntersectionObserver' in window))return;
  observadorSecciones=new IntersectionObserver(entradas=>{
    for(const {isIntersecting,target} of entradas){
      if(!isIntersecting)continue;
      target.classList.add('aparece');observadorSecciones.unobserve(target);
    }
  },{threshold:.1});
  document.querySelectorAll('main > section:not(.hero), .hero + .ticker, main .card.tile, main .signature-servicio').forEach((el,i)=>{
    if(el.getBoundingClientRect().top>=innerHeight){el.style.setProperty('--retraso',i%3*40+'ms');observadorSecciones.observe(el);}
  });
}
function transitarVista(actualizar){
  if(!movimientoPermitido.matches){actualizar();return;}
  transicionActiva?.skipTransition();
  if(document.startViewTransition&&document.visibilityState==='visible'){
    const vista=document.startViewTransition(actualizar);transicionActiva=vista;
    vista.ready.catch(()=>{});
    vista.finished.finally(()=>{if(transicionActiva===vista)transicionActiva=null;}).catch(()=>{});
  }else{
    actualizar();
    document.querySelector('main').animate([{opacity:.85,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
  }
}
if(movimientoPermitido.matches&&document.readyState!=='complete'){
  let velo;
  const espera=setTimeout(()=>{
    velo=document.createElement('div');velo.className='velo-marca';velo.setAttribute('role','status');
    velo.innerHTML=marcaRoldan()+'<p>Cargando Roldan Salones…</p>';document.body.append(velo);
  },140);
  const cerrar=()=>{clearTimeout(espera);velo?.remove();};
  window.addEventListener('load',cerrar,{once:true});setTimeout(cerrar,800);
}
