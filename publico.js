'use strict';

const main = document.querySelector('main');
const bolsa = new Map();
document.querySelector('#whatsapp-flotante').href=enlaceWhatsApp();
const encabezado = (tag,titulo,detalle='') => `<header class="page-head"><span class="eyebrow">${tag}</span><h1>${titulo}</h1>${detalle?'<p>'+detalle+'</p>':''}</header>`;
const pagina = contenido => `<div class="wrap section">${contenido}</div>`;
const productoVisual = p => `<div class="product-visual ${p.tono}" aria-hidden="true"><div class="bottle ${p.id}"><span>${p.marca}</span></div></div>`;
const contacto = (tipo,boton,extra='') => `<form class="stack" data-form="${tipo}"><label>Nombre completo<input name="nombre" type="text" autocomplete="name" required></label><label>Correo electrónico<input name="correo" type="email" autocomplete="email" required></label><label>Teléfono <small>(opcional)</small><input name="telefono" type="tel" autocomplete="tel"></label>${extra}${casillaLegal()}<button>${boton}</button></form>`;

function inicio(){
  if(temaActivo==='d')return inicioSignature();
  return `<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><div class="marca-portada">${marcaRoldan()}</div><span class="eyebrow light">CDMX · ESTUDIO DE BELLEZA <span class="badge">Demo</span></span><h1>Tu estilo,<br>a tu <em>manera.</em></h1><p>Cabello y uñas para sentirte bien contigo. Encuentra tu servicio, elige quién te atiende y agenda en minutos.</p><div class="actions"><a class="button pink" href="#agendar">Agendar cita <span aria-hidden="true">↗</span></a><a class="button outline-light" href="#cotizar">Explorar cotizaciones</a></div></div><div class="hero-art"><img src="hero.svg" alt="Composición abstracta de seda y luz en rosa empolvado"><span>01 / ROLDAN SALONES</span></div></div></section>
  <div class="ticker"><div class="wrap"><span>✦ COLOR &amp; PEINADO</span><span>✦ UÑAS &amp; DISEÑO</span><span>✦ CUIDADO EN CASA</span></div></div>
  <section class="wrap section"><div class="section-head"><div><span class="eyebrow">LO QUE HACEMOS</span><h2>Un espacio para ti.</h2></div><a class="text-link" href="#agendar">Ver disponibilidad ↗</a></div><div class="cards">
  <article class="card tile"><h3>Cabello</h3><p>Un corte fresco, un color nuevo o el cambio que llevas tiempo imaginando.</p><a class="text-link" href="#cotizar/cabello">Cotizar cabello ↗</a></article>
  <article class="card tile"><h3>Uñas</h3><p>De un manicure en gel a un diseño personalizado con vista previa.</p><a class="text-link" href="#cotizar/unas">Cotizar uñas ↗</a></article>
  <article class="card tile"><h3>Tienda</h3><p>Cuida tu cabello y tus uñas entre visitas con nuestra selección.</p><a class="text-link" href="#tienda">Ver productos ↗</a></article></div></section>${resenasInicio()}`;
}
function tienda(id){
  const p=productos.find(x=>x.id===id);
  if(p) return pagina(`<a class="crumb" href="#tienda">← Volver a la tienda</a><div class="detail-grid">${productoVisual(p)}<div>${encabezado(p.categoria,p.nombre,p.detalle)}<p class="price">${dinero(p.precio)}</p>${p.anticipo?`<p class="note">Aparta con ${dinero(p.anticipo)}. El saldo de ${dinero(p.precio-p.anticipo)} queda pendiente.</p>`:''}<button data-add="${p.id}">Agregar a la bolsa</button> <a class="text-link" href="#carrito">Ver bolsa ↗</a></div></div>${resenasProductoVista(p)}`);
  return pagina(encabezado('ROLDAN CARE','Tienda','Cuida tu estilo en casa. Precios de muestra en pesos mexicanos.')+`<div class="cards">${productos.map(x=>`<article class="card product"><a href="#tienda/${x.id}" aria-label="Ver ${x.nombre}">${productoVisual(x)}</a><div class="product-copy"><span class="eyebrow">${x.categoria}</span><h3><a href="#tienda/${x.id}">${x.nombre}</a></h3><p class="price">${dinero(x.precio)}</p>${x.anticipo?`<p>Anticipo: ${dinero(x.anticipo)}</p>`:''}<button data-add="${x.id}">Agregar a la bolsa</button></div></article>`).join('')}</div>`);
}
function carrito(pago){
  const {lineas,subtotal,cupon,total,hoy,saldo}=importeBolsa();
  if(!lineas.length) return pagina(encabezado('TIENDA','Tu bolsa','Todavía no has agregado productos.')+'<a class="button" href="#tienda">Explorar la tienda</a>');
  return pagina(encabezado('TIENDA',pago?'Finalizar pedido':'Tu bolsa',pago?'Simulación: no ingreses datos bancarios ni hagas transferencias reales.':'Revisa tu selección antes de continuar.')+`<div class="detail-grid"><div class="card stack">${lineas.map(p=>`<div class="order-line"><div><strong>${p.nombre}</strong><br><small>${bolsa.get(p.id)} × ${dinero(p.precio)}${p.anticipo?` · Aparta con ${dinero(p.anticipo)} por unidad`:''}</small></div>${pago?'':`<button type="button" class="secondary compact" data-remove="${p.id}" aria-label="Quitar una unidad de ${p.nombre}">Quitar</button>`}</div>`).join('')}</div><div class="card stack"><div class="order-line"><span>Subtotal</span><strong>${dinero(subtotal)}</strong></div><form class="stack" data-form="cupon-bolsa">${codigoCupon(codigoBolsa)}<button class="secondary compact">Aplicar o quitar cupón</button>${cupon.error?`<p class="note" role="status">${cupon.error}</p>`:cupon.codigo?`<p role="status">Descuento ${escapar(cupon.codigo)}: −${monedaExacta(cupon.descuento)} · Total ${monedaExacta(total)}</p>`:''}<a href="#cupones">Ver cupones ↗</a></form>${saldo?`<div class="order-line"><span>Saldo pendiente</span><strong>${monedaExacta(saldo)}</strong></div>`:''}<div class="order-line"><span>Total a pagar hoy</span><strong>${monedaExacta(hoy)}</strong></div>${pago?`<form class="stack" data-form="checkout"><fieldset><legend>Método de pago</legend><label class="check"><input type="radio" name="pago" value="tarjeta" checked> Tarjeta de crédito o débito</label><label class="check"><input type="radio" name="pago" value="transferencia"> Transferencia SPEI</label><label class="check"><input type="radio" name="pago" value="oxxo"> Efectivo en OXXO</label><label class="check"><input type="radio" name="pago" value="msi"> Tarjeta · meses sin intereses (si aplica)</label></fieldset><label>Entrega<select name="entrega"><option>Recoger en el salón</option><option>Envío a domicilio (muestra)</option></select></label><p id="metodo" class="note">Pantalla de pago alojada por el proveedor (simulada). No se solicitan números de tarjeta.</p>${cfdiDisponible()?'<label class="check"><input type="checkbox" name="cfdi"> Solicitar factura CFDI (muestra)</label>':''}${campoPropina()}<button>Simular pago</button></form>`:'<a class="button" href="#pago">Continuar al pago</a>'}</div></div>`);
}
function sesion(registro){
  return pagina(encabezado('TU CUENTA',registro?'Crear cuenta':'Inicia sesión','Demostración sin autenticación. No uses tu contraseña real.')+`<div class="card narrow stack"><form class="stack" data-form="demo">${registro?'<label>Nombre<input autocomplete="name" required></label>':''}<label>Correo electrónico<input type="email" autocomplete="email" required></label><label>Contraseña de muestra<input type="password" autocomplete="${registro?'new-password':'current-password'}" ${registro?'minlength="10" pattern="(?=.*[a-zA-Z])(?=.*[0-9]).{10,}" title="Mínimo 10 caracteres con letras y números"':''} required></label>${registro?'<small>Usa al menos 10 caracteres, con letras y números. No escribas una contraseña real.</small>'+casillaLegal():''}<button>${registro?'Crear cuenta':'Ingresar'}</button></form><a class="text-link" href="#${registro?'sesion':'registro'}">${registro?'Ya tengo cuenta':'Crear una cuenta'} ↗</a><a href="admin/#acceso-estilista">Acceso para estilistas (demo)</a></div>`);
}
function misCitas(){
  return pagina(encabezado('TU AGENDA','Mis citas','Ejemplo de cómo se mostrarán tus próximas citas.')+notaSinConexion()+`<div class="detail-grid"><article class="card stack"><span class="status">Pendiente</span><h2>Manicure en gel</h2><p>${resumenCitaDemo()}</p>${navigator.onLine?accionesCita():''}<a class="text-link" href="#recordatorio">Ver recordatorios ↗</a><a class="button secondary" href="#agendar/repetir">Repetir última cita ↗</a><a class="text-link" href="#encuesta">Contar cómo me fue en una visita ↗</a><a class="text-link" href="#consentimiento">Consentimiento para servicio químico ↗</a><a class="text-link" href="#retoque">Ver ejemplo de aviso de retoque ↗</a><a class="text-link" href="#cumple">Ver ejemplo de cupón de cumpleaños ↗</a></article><div class="stack">${tarjetaLealtad()}<a class="text-link" href="#lealtad">Ver niveles y beneficios ↗</a></div></div>${saldoPaquetes()}${citasEstimadas()}${citasLocalesVista()}`);
}
function render({enfocar=false}={}){
  const [ruta,id]=location.hash.slice(1).split('/');
  const vistas={'tienda':()=>tienda(id),'carrito':()=>carrito(false),'pago':()=>carrito(true),'sesion':()=>sesion(false),'registro':()=>sesion(true),'mis-citas':misCitas,'agendar':()=>agendar(id),'cotizar':()=>cotizar(id),
    servicios:()=>beneficios('servicios'),invita:()=>beneficios('invita'),regalos:()=>beneficios('regalos'),temporada:()=>beneficios('temporada'),membresias:()=>beneficios('membresias'),retoque:()=>correoClub('retoque'),cumple:()=>correoClub('cumple'),consentimiento,cupones:cuponesPublicos,privacidad:()=>paginaLegal("privacidad"),terminos:()=>paginaLegal("terminos"),politicas:()=>paginaLegal("politicas"),autofactura,contacto:contactoPublico,llamada:vistaLlamada,consejos:()=>vistaConsejos(id),anticipo:()=>pagoAnticipo(id),ubicacion:()=>id?vistaSucursal(id):paginaSignature("ubicacion"),nosotros:()=>paginaSignature("nosotros"),testimonios:()=>paginaSignature("testimonios"),espera:listaEspera,encuesta,recordatorio,confirmar:()=>gestionarCita(ruta),reprogramar:()=>gestionarCita(ruta,id),cancelar:()=>gestionarCita(ruta),lealtad,galeria:()=>galeria(id)};
  main.innerHTML=(Object.hasOwn(vistas,ruta)?vistas[ruta]:inicio)();
  main.dataset.entrada=['galeria','tienda','servicios','temporada'].includes(ruta)?'imagen':['agendar','cotizar','autofactura','consentimiento','sesion','registro'].includes(ruta)?'linea':['lealtad','regalos','membresias','carrito','pago','cupones'].includes(ruta)?'cifra':'texto';
  publicarSchema(ruta,id);
  presentarSecciones();
  document.querySelector('#bolsa').textContent='Bolsa'+(bolsa.size?' ('+[...bolsa.values()].reduce((a,b)=>a+b,0)+')':'');
  document.querySelectorAll('.topbar nav a').forEach(a=>{if(a.hash==='#'+ruta)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(ruta==='cotizar' && id==='unas') prepararLienzo();
  if(ruta==='consentimiento') prepararFirma();
  if(enfocar){
    const h=main.querySelector('h1');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  if(ruta==='galeria')prepararExpo();
}
function actualizarCitasConRed(){
  if(['mis-citas','agendar','confirmar','reprogramar','cancelar'].includes(location.hash.slice(1).split('/')[0]))render();
}
window.addEventListener('online',actualizarCitasConRed);
window.addEventListener('offline',actualizarCitasConRed);
document.addEventListener('click', e=>{
  if(e.target.closest('.skip')){e.preventDefault();main.focus();return;}
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.club){accionClub(b.dataset.club,b.value);return;}
  if(b.hasAttribute("data-compartir")){compartirTrabajo(b);return;}
  if(b.hasAttribute("data-limpiar-firma")){reiniciarFirma();return;}
  if(b.hasAttribute("data-teclado-firma")){firmaTeclado();return;}
  if(b.dataset.add){
    const id=b.dataset.add,p=productos.find(x=>x.id===id);
    if((bolsa.get(id)||0)>=p.stock){aviso('No hay más unidades disponibles en esta muestra.');return;}
    bolsa.set(id,(bolsa.get(id)||0)+1);
    document.querySelector('#bolsa').textContent='Bolsa ('+[...bolsa.values()].reduce((a,b)=>a+b,0)+')';
    aviso('Producto agregado a la bolsa de muestra.');
  }
  if(b.dataset.remove){
    const id=b.dataset.remove,n=bolsa.get(id);
    if(n>1)bolsa.set(id,n-1);else bolsa.delete(id);
    render({enfocar:true});
  }
  if(b.dataset.paso?.startsWith('gestion-')) avanzarGestion(b.dataset.paso,b.value);
  else if(b.dataset.paso) pasoCita(b.dataset.paso,b.value);
  if(b.dataset.gestion) avanzarGestion(b.dataset.gestion);
  if(b.hasAttribute('data-cot-atras')) retrocederCotizacion();
  if(b.hasAttribute('data-editar-cot')) editarCotizacion(Number(b.dataset.editarCot));
  if(b.hasAttribute('data-personalizar')) personalizarEstimado();
  if(b.hasAttribute('data-guardar-cot'))guardarEstimado();
});
document.addEventListener('submit', e=>{
  const f=e.target;if(!f.dataset.form)return;e.preventDefault();
  if(f.dataset.form==='reserva') reservar(f);
  else if(f.dataset.form==='pedir-llamada') solicitarLlamada(f);
  else if(f.dataset.form==='cupon-bolsa') aplicarCuponBolsa(f);
  else if(f.dataset.form==='checkout') confirmarCompra(f);
  else if(f.dataset.form==='anticipo-simulado') pagarAnticipo(f);
  else if(f.dataset.form==='resena-producto') registrarResenaProducto(f);
  else if(f.dataset.form==='factura') emitirFactura(f,false);
  else if(f.dataset.form==='cotizacion') avanzarCotizacion(f);
  else if(f.dataset.form==='personal') abrirCotizacionPersonal(f);
  else if(f.dataset.form==='canje') canjearRegalo(f);
  else if(f.dataset.form==='consentir') guardarConsentimiento(f);
  else if(f.dataset.form==='encuesta') enviarEncuesta(f);
  else if(f.dataset.form==='espera'&&navigator.onLine){f.reset();aviso('Inscripción de muestra. Si se liberara un horario, recibirías un aviso. No se envió nada.');}
  else aviso();
});
document.addEventListener('change',e=>{
  if(e.target.name==='pago')document.querySelector('#metodo').textContent=e.target.value==='oxxo'?'Aquí aparecería una referencia de OXXO. No se generó una ficha real.':e.target.value==='msi'?'El proveedor mostraría bancos, plazos y mínimo elegible. No todos los cobros admiten meses sin intereses.':e.target.value==='tarjeta'?'Pantalla de pago alojada por el proveedor (simulada). No se solicitan números de tarjeta.':'En la versión final verás la referencia y las instrucciones bancarias; aquí no se muestran cuentas reales.';
  if(e.target.name==='estilista_cot'){cot.estilista=e.target.value;render();}
  actualizarFoto(e.target);
});
window.addEventListener('hashchange',()=>{
  const ruta=location.hash.slice(1);
  if(ruta.split('/')[0]==='agendar') reiniciarCita();
  gestion={};
  prepararCotizacion(ruta.split('/')[1]);
  if(ruta!=='cotizar/personalizada')solicitudPersonal='';
  prepararZoomExpo(ruta);
  aviso('');transitarVista(()=>render({enfocar:true}));
});
window.addEventListener('roldan:estilo',()=>{if(['','#inicio'].includes(location.hash))render();});
menuSignature();
prepararCotizacion(location.hash.slice(1).split('/')[1]);
render();
