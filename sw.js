'use strict';

const base=new URL(self.registration.scope);
const prefijo='roldan:'+base.pathname+':';
const cacheNombre=prefijo+'v11';
const archivos=[
  'index.html','admin/index.html','style.css','admin/admin.css','datos.js','flujos.js',
  'publico.js','experiencia.js','admin/admin.js','admin/experiencia.js','admin/mostrador.js','pwa.js',
  'hero.svg','logo.svg','galeria-unas.svg','icono.svg','icono-192.png','icono-512.png','manifest.webmanifest',
  'tema.js','temas.css','fonts/inter.woff2','fonts/manrope.woff2','fonts/cormorant-garamond.woff2',
  'admin/acceso.js','admin/listados.js','admin/rapido.js','contacto.js','cotizaciones.js','asistente.js','club.js','consentimiento.js','admin/negocio.js',
  'servicios/balayage/index.html','servicios/coloracion/index.html','servicios/corte-y-peinado/index.html',
  'servicios/manicure-en-gel/index.html','servicios/unas-acrilicas/index.html',
  'movimiento.js','movimiento.css','galeria.js','galeria.css','cupones.js','legal.js','facturacion.js','impresion.css',
  'admin/cupones.js','admin/documentos.js','admin/respaldo.js','admin/hoy.js','sucursales.js','signature.js','signature.css','agenda-ayuda.js',
  'img/salon.webp','img/salon-movil.webp','img/cabello.webp','img/unas.webp','img/estudio.webp','fonts/oswald.woff2',
  'citas-avanzadas.js','contenido.js','admin/compras.js','admin/fichas.js','admin/campanas.js','admin/proteccion.js'
];
const urlArchivo=r=>new URL(r,base).href;
const rutas=new Set(archivos.map(urlArchivo));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheNombre).then(cache=>cache.addAll(archivos.map(r=>new Request(urlArchivo(r),{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefijo)&&k!==cacheNombre).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==base.origin)return;
  let clave=url.origin+url.pathname;
  if(event.request.mode==='navigate'){
    if(clave===urlArchivo('admin')){event.respondWith(Response.redirect(urlArchivo('admin/'),302));return;}
    if(clave===base.href||clave===urlArchivo('index.html'))clave=urlArchivo('index.html');
    else if([urlArchivo('admin/'),urlArchivo('admin/index.html')].includes(clave))clave=urlArchivo('admin/index.html');
    else if(clave.endsWith('/')&&rutas.has(clave+'index.html'))clave+='index.html';
    else if(!rutas.has(clave))return;
  }
  if(!rutas.has(clave))return;
  event.respondWith(caches.open(cacheNombre).then(cache=>cache.match(clave)).then(respuesta=>respuesta||fetch(event.request)));
});
