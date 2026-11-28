'use strict';

const fichasDemo=()=>leerPestana('fichas-privadas')??{};
const puedeNotasPrivadas=cuenta=>cuenta?.rol==='administracion';
function extrasFicha(c){
  const cuenta=sesionAdmin(),f=fichasDemo()[c.id]??{},privada=puedeNotasPrivadas(cuenta);
  return '<div class="board">'+caja('Preferencias', '<p>'+escapar(f.preferencias??c.notas)+'</p>')+
    (privada?caja('Notas privadas · solo dueña','<p>'+escapar(f.privadas??'Sin notas privadas de muestra.')+'</p>'):'')+
    '<form class="card stack" data-form="preferencias-ficha" data-id="'+c.id+'"><h2>Actualizar preferencias</h2><p>Solo datos ficticios, guardados en esta pestaña.</p><label>Preferencias<textarea name="preferencias" maxlength="300">'+escapar(f.preferencias)+'</textarea></label>'+
    (privada?'<label>Notas privadas<textarea name="privadas" maxlength="500">'+escapar(f.privadas)+'</textarea></label>':'')+'<button>Guardar ejemplo</button></form>'+
    caja('Fotos antes y después por visita',c.historial.map(([fecha,servicio],i)=>{
      const fotos=f.fotos?.[i]??{};
      return '<details><summary>'+escapar(fecha)+' · '+escapar(servicio)+'</summary><div class="cards">'+['antes','despues'].filter(k=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(fotos[k]??'')).map(k=>'<figure><img loading="lazy" width="320" src="'+fotos[k]+'" alt="Foto de muestra: '+k+'"><figcaption>'+k+'</figcaption></figure>').join('')+'</div><form class="stack" data-form="foto-ficha" data-id="'+c.id+'" data-visita="'+i+'"><p>No uses fotos de clientas reales.</p><label>Antes<input type="file" name="antes" accept="image/png,image/jpeg,image/webp"></label><label>Después<input type="file" name="despues" accept="image/png,image/jpeg,image/webp"></label><button>Guardar fotos de muestra</button></form></details>';
    }).join(''))+'</div>';
}
async function fotoVisitaReducida(f){
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024)throw Error('formato');
  const foto=await createImageBitmap(f);
  try{
    const escala=Math.min(1,320/Math.max(foto.width,foto.height)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(foto.width*escala));c.height=Math.max(1,Math.round(foto.height*escala));
    c.getContext('2d').drawImage(foto,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.72);
  }finally{foto.close();}
}
async function editarFicha(f){
  const cuenta=sesionAdmin(),c=clientas.find(c=>c.id===f.dataset.id),datos=new FormData(f);
  if(!puedeAbrir(cuenta,'clientes')||!c)return;
  let cambio;
  if(f.dataset.form==='preferencias-ficha')cambio={preferencias:datos.get('preferencias').trim().slice(0,300),...(puedeNotasPrivadas(cuenta)?{privadas:datos.get('privadas').trim().slice(0,500)}:{})};
  else{
    const i=Number(f.dataset.visita);
    if(!c.historial[i])return;
    const archivos=['antes','despues'].filter(k=>datos.get(k)?.size);
    if(!archivos.length){aviso('Elige al menos una foto de práctica.');return;}
    let fotos;
    try{fotos=Object.fromEntries(await Promise.all(archivos.map(async k=>[k,await fotoVisitaReducida(datos.get(k))])));}
    catch{aviso('Usa imágenes legibles JPG, PNG o WebP de hasta 8 MB.');return;}
    if(sesionAdmin()?.id!==cuenta.id||!f.isConnected)return;
    const prev=fichasDemo()[c.id]?.fotos??{};
    cambio={fotos:{...prev,[i]:{...prev[i],...fotos}}};
  }
  const lista=fichasDemo();
  if(!guardarPestana('fichas-privadas',{...lista,[c.id]:{...lista[c.id],...cambio}})){aviso('No hay espacio para guardar este ejemplo.');return;}
  render();aviso('Ficha de muestra actualizada.');
}
