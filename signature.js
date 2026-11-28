'use strict';
const fotosSignature={salon:['salon','Interior ilustrativo de un salón de belleza'],cabello:['cabello','Trabajo de cabello en un estudio de belleza'],unas:['unas','Detalle de un manicure en el salón'],estudio:['estudio','Sillones y espejos en un estudio de belleza']};
const fotoSignature=(tipo,hero=false)=>{
  const [archivo,alt]=fotosSignature[tipo];
  return `<img src="img/${archivo}.webp" ${hero?'srcset="img/salon-movil.webp 720w, img/salon.webp 1680w" sizes="100vw" fetchpriority="high"':'loading="lazy" decoding="async"'} alt="${hero?'':alt}">`;
};
const iconosSignature={nosotros:'<path d="M12 3v18M3 12h18M5 5l14 14M19 5 5 19"/>',servicios:'<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><path d="m7 8 13 12M7 16 20 4"/>',ubicacion:'<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',testimonios:'<path d="M20 4H4v13h4l4 4 4-4h4V4Z"/>'};
const iconoSignature=id=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">'+iconosSignature[id]+'</svg>';
const enlacesSignature=[['nosotros','Nosotros'],['servicios','Servicios'],['ubicacion','Ubicación'],['testimonios','Testimonios']];
const redesSignature=()=>'<div class="signature-redes"><a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram, enlace de muestra">◎</a><a href="https://www.tiktok.com/" target="_blank" rel="noopener" aria-label="TikTok, enlace de muestra">♪</a><a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook, enlace de muestra">f</a></div>';
function menuSignature(){
  const d=document.querySelector('#menu-signature');
  d.querySelector('nav').innerHTML=enlacesSignature.map(([id,t])=>'<a href="#'+id+'">'+iconoSignature(id)+t+'</a>').join('')+
    '<a href="#tienda">Tienda</a><a href="#galeria">Exposición</a><a href="#cotizar">Cotizaciones</a><a href="#carrito">Bolsa</a><a href="#mis-citas">Mis citas</a>';
  d.querySelector('[data-redes]').innerHTML=redesSignature();
  document.querySelector('[data-abrir-signature]').onclick=()=>d.showModal();
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('a,[data-instalar]'))d.close();});
  window.addEventListener('roldan:estilo',()=>{if(temaActivo!=='d'&&d.open)d.close();});
}
function nosotrosSignature(){
  return `<section class="signature-seccion wrap signature-nosotros"><div><span class="eyebrow">01 / El estudio</span><h2>La belleza empieza por escucharte.</h2><p>En Roldan reunimos <strong>color, corte y diseño de uñas</strong> en un solo espacio. Antes de empezar, hablamos del resultado que buscas y cómo cuidarlo en casa.</p><ul>${[['nosotros','Atención a tu medida'],['servicios','Especialistas en cabello y uñas'],['testimonios','Acompañamiento antes y después']].map(([k,t])=>'<li><span>'+iconoSignature(k)+'</span>'+t+'</li>').join('')}</ul></div><figure>${fotoSignature('estudio')}<figcaption>Ambiente de referencia · fotografía ilustrativa</figcaption></figure></section>`;
}
function testimoniosSignature(){
  return `<section class="signature-seccion wrap reviews"><span class="eyebrow">04 / Experiencias</span><h2>Lo que cuentan nuestras clientas.</h2><p>Reseñas ficticias para ilustrar la presentación.</p><div class="cards">${resenasDemo().filter(r=>estadoResena(r)==='Publicada').map(r=>`<figure class="card signature-testimonio"><span aria-hidden="true">“</span><blockquote>${escapar(r.texto)}</blockquote><figcaption>${escapar(r.nombre)} · ${escapar(r.servicio)}</figcaption></figure>`).join('')}</div></section>`;
}
function inicioSignature(){
  return `<section class="hero signature-hero">${fotoSignature('salon',true)}<div class="wrap signature-hero-copy"><div class="marca-portada">${marcaRoldan()}</div><span class="eyebrow">CDMX · ESTUDIO DE BELLEZA <span class="badge">Demo</span></span><h1>Tu estilo,<br>a tu manera.</h1><p>Color, corte y uñas en un espacio para ti. Elige el servicio y agenda a tu ritmo.</p><div class="actions"><a class="button signature-rosa" href="#agendar">Agendar cita ↗</a><a class="button signature-borde" href="#servicios">Ver servicios</a></div></div></section>
  ${nosotrosSignature()}<section class="signature-seccion signature-oscuro"><div class="wrap"><span class="eyebrow">02 / Servicios</span><h2>Tu próxima visita.</h2><div class="cards">${['color','manicure','corte'].map((id,i)=>{const s=servicios.find(x=>x.id===id);return `<article class="signature-servicio">${fotoSignature(i===1?'unas':i===2?'estudio':'cabello')}<a href="#agendar/${s.id}"><h3>${s.nombre}</h3><strong>Desde ${dinero(s.precio)}</strong><p>${s.minutos} min · Precio de muestra</p></a></article>`;}).join('')}</div><a class="button signature-rosa" href="#servicios">Ver todos los servicios</a> <a class="button signature-borde" href="#tienda">Ver productos</a></div></section>
  <section class="signature-seccion wrap"><span class="eyebrow">03 / Ubicación</span><h2>Te esperamos.</h2>${ubicacionContenido()}</section>
  <section class="signature-evento"><div class="wrap"><h2>¿Tienes un evento especial?</h2><p>XV, bodas y celebraciones. Planeamos tu look contigo.</p><a class="button" href="#agendar">Agendar cita</a> <a class="button" href="#cotizar/personalizada">Pedir cotización</a></div></section>
  ${testimoniosSignature()}<section class="signature-seccion wrap"><span class="eyebrow">05 / Inspiración</span><h2>Amor a primera vista.</h2><div class="signature-carrusel" tabindex="0" role="region" aria-label="Recorrido fotográfico de muestra">${['cabello','unas','estudio','salon'].map(tipo=>'<figure>'+fotoSignature(tipo)+'</figure>').join('')}</div><p>Fotografías ilustrativas; no corresponden a trabajos ni a instalaciones reales del salón.</p><a class="button secondary" href="#galeria">Ver exposición completa ↗</a></section>
  <section class="signature-seccion signature-oscuro"><div class="wrap"><h2>Tu nueva cita empieza aquí.</h2><a class="button signature-rosa" href="#agendar">Elegir día y horario ↗</a></div></section>`;
}
function paginaSignature(ruta){
  if(ruta==='ubicacion')return pagina(encabezado('ROLDAN SALONES','Ubicación','Consulta dirección, horario y teléfono de muestra.')+ubicacionContenido());
  return ruta==='nosotros'?pagina(encabezado('ROLDAN SALONES','Nosotros')+nosotrosSignature()):pagina(encabezado('ROLDAN SALONES','Testimonios')+testimoniosSignature());
}
