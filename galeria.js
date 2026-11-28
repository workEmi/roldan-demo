'use strict';

const salasExpo=[['','Todas las salas'],['color','Color'],['cortes','Cortes'],['unas','Uñas'],['novias','Novias']];
const trabajos=[
  {id:'balayage-calido',nombre:'Balayage cálido',sala:'color',arte:'hero.svg',tono:'calido',detalle:'Veladuras de luz sobre una base cálida.',tecnica:'Balayage pintado a mano',estilista:'Norma',duracion:'3 h'},
  {id:'ondas-ciruela',nombre:'Ondas ciruela',sala:'color',arte:'hero.svg',tono:'ciruela',detalle:'Un matiz ciruela en ondas suaves.',tecnica:'Color y ondas suaves',estilista:'Marisol',duracion:'2 h'},
  {id:'corte-contorno',nombre:'Contorno en movimiento',sala:'cortes',arte:'hero.svg',tono:'contorno',detalle:'Capas que enmarcan el rostro sin perder cuerpo.',tecnica:'Corte en capas largas',estilista:'Norma',duracion:'1 h'},
  {id:'rosa-almendra',nombre:'Rosa almendra',sala:'unas',arte:'galeria-unas.svg',tono:'rosa',detalle:'Esmalte rosa con brillo discreto.',tecnica:'Gel con forma almendra',estilista:'Kary',duracion:'1 h'},
  {id:'noche-lila',nombre:'Noche lila',sala:'unas',arte:'galeria-unas.svg',tono:'lila',detalle:'Una lectura fría con detalles perlados.',tecnica:'Gel perlado',estilista:'Kary',duracion:'1 h 20 min'},
  {id:'novia-seda',nombre:'Seda para el gran día',sala:'novias',arte:'hero.svg',tono:'seda',detalle:'Recogido con textura suave y acabado pulido.',tecnica:'Recogido de novia',estilista:'Marisol',duracion:'2 h'}
];
let salaVisitada='';
const fichaje=t=>'<dl class="ficha-museo"><div><dt>Técnica</dt><dd>'+t.tecnica+'</dd></div><div><dt>Estilista</dt><dd>'+t.estilista+'</dd></div><div><dt>Duración</dt><dd>'+t.duracion+' aprox.</dd></div></dl>';
const marcaArte=t=>'<img src="'+t.arte+'" alt="Ilustración abstracta de '+t.nombre+'" width="660" height="630">';
const botonCompartir=t=>'<button class="secondary compact" type="button" data-compartir value="'+t.id+'">Compartir antes y después</button><a class="compartir-enlace text-link" hidden>Abrir enlace para copiar ↗</a>';
const tarjetaExpo=t=>`<article class="work-card obra-marco ${t.tono}" data-obra="${t.id}"><a class="marco-arte" href="#galeria/${t.id}" aria-label="Ver obra: ${t.nombre}">${marcaArte(t)}</a><div class="placa stack"><span class="eyebrow">Obra ${String(trabajos.indexOf(t)+1).padStart(2,'0')}</span><h3>${t.nombre}</h3><p>${t.detalle}</p>${fichaje(t)}${botonCompartir(t)}</div></article>`;
function galeria(filtro){
  const t=trabajos.find(x=>x.id===filtro), sala=filtro==='cabello'?'color':salasExpo.some(([id])=>id===filtro)?filtro:'';
  if(!t)salaVisitada=sala;
  const obras=trabajos.filter(x=>!sala||x.sala===sala);
  const regreso='#galeria'+(salaVisitada?'/'+salaVisitada:'');
  const nav='<nav aria-label="Salas de exposición" class="actions gallery-filters">'+salasExpo.map(([id,n])=>'<a href="#galeria'+(id?'/'+id:'')+'" class="button '+(sala===id?'':'secondary')+'" '+(sala===id?'aria-current="page"':'')+'>'+n+'</a>').join('')+'</nav>';
  if(t){
    const grupo=(salaVisitada&&t.sala===salaVisitada)?trabajos.filter(x=>x.sala===salaVisitada):trabajos;
    const i=grupo.indexOf(t), anterior=grupo[(i+grupo.length-1)%grupo.length], siguiente=grupo[(i+1)%grupo.length];
    return pagina(encabezado('EXPOSICIÓN ROLDAN','Galería de trabajos')+
      `<dialog class="expo-obra" aria-labelledby="nombre-obra" data-salida="${regreso}" data-prev="${anterior.id}" data-next="${siguiente.id}" data-obra="${t.id}">
        <article class="work-card expo-detalle ${t.tono}"><div class="expo-controles actions"><a href="${regreso}" class="button secondary">Cerrar obra</a><a href="#galeria/${anterior.id}" class="button secondary" aria-label="Obra anterior">←</a><a href="#galeria/${siguiente.id}" class="button secondary" aria-label="Obra siguiente">→</a></div>
        <div class="expo-composicion"><div class="expo-comparar"><div class="marco-arte comparador" style="view-transition-name:obra-roldan">${marcaArte(t)}<div class="antes-obra" aria-hidden="true">${marcaArte(t)}</div></div>
        <label>Antes ↔ Después · ilustrativo<input id="revelar-obra" type="range" min="0" max="100" value="50" aria-label="Proporción visible del antes"></label></div>
        <div class="placa stack"><span class="eyebrow">Exposición Roldan · ${i+1} de ${grupo.length}</span><h2 id="nombre-obra">${t.nombre}</h2><p>${t.detalle}</p>${fichaje(t)}${botonCompartir(t)}<a class="text-link" href="#${t.sala==='unas'?'cotizar/unas':'cotizar/cabello'}">Cotizar un acabado inspirado en esta obra ↗</a></div></div></article>
      </dialog>`);
  }
  return pagina(encabezado('EXPOSICIÓN ROLDAN','Galería de trabajos','Cuatro salas. Un recorrido por el color, la forma y el detalle. Las obras son ilustraciones, no fotos de resultados reales.')+nav+
    '<div class="expo-pasillo" role="region" tabindex="0" aria-label="Recorrido horizontal de obras">'+obras.map(tarjetaExpo).join('')+'</div><p class="expo-indicacion">Desliza para recorrer la sala. Abre una obra para compararla en detalle.</p>');
}
function prepararExpo(){
  const modal=document.querySelector('.expo-obra'), pasillo=document.querySelector('.expo-pasillo');
  if(modal){
    modal.showModal();
    modal.addEventListener('cancel',e=>{e.preventDefault();location.hash=modal.dataset.salida;});
    const desplazar=delta=>{
      const otro=modal.dataset[delta>0?'next':'prev'];
      if(otro!==modal.dataset.obra)location.hash='galeria/'+otro;
    };
    modal.addEventListener('keydown',e=>{
      if(e.target.type==='range'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();desplazar(e.key==='ArrowRight'?1:-1);
    });
    const cuadro=modal.querySelector('.comparador');
    let inicio;
    cuadro.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')inicio=[e.clientX,e.clientY];});
    cuadro.addEventListener('pointerup',e=>{
      if(inicio){const dx=e.clientX-inicio[0],dy=e.clientY-inicio[1];if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)desplazar(dx<0?1:-1);}
      inicio=null;
    });
    cuadro.addEventListener('pointercancel',()=>{inicio=null;});
    modal.querySelector('input').addEventListener('input',e=>cuadro.style.setProperty('--antes',e.target.value+'%'));
  }else if(pasillo&&movimientoPermitido.matches){
    const obras=[...pasillo.querySelectorAll('.obra-marco')];
    let frame;
    pasillo.addEventListener('scroll',()=>{
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        const centro=pasillo.scrollLeft+pasillo.clientWidth/2, origen=obras[0].offsetLeft;
        for(const obra of obras){
          const distancia=(obra.offsetLeft-origen+obra.clientWidth/2-centro)/pasillo.clientWidth;
          obra.style.setProperty('--profundidad',Math.max(-7,Math.min(7,distancia*10))+'px');
        }frame=0;
      });
    },{passive:true});
  }
}
function prepararZoomExpo(ruta){
  if(!movimientoPermitido.matches)return;
  const [,id]=ruta.split('/'), nodo=[...document.querySelectorAll('.obra-marco')].find(w=>w.dataset.obra===id);
  if(nodo)nodo.querySelector('.marco-arte').style.viewTransitionName='obra-roldan';
}
