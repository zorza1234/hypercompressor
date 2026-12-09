import {loadImage,processImage,unitToPixels} from './engine.js';
import {buildZip} from './zip.js';

const $=id=>document.getElementById(id), es=document.documentElement.lang==='es';
const say=(en,sp)=>es?sp:en;
const config=JSON.parse($('tool-config').textContent);

let items=[], resultUrls=[], zipUrl=null, revision=0, busy=false;
const MAX_BATCH=20;
const bytes=n=>n>=1000000?`${(n/1000000).toFixed(2)} MB`:`${(n/1000).toFixed(2)} KB`;

function clearResults(){
  for(const u of resultUrls) URL.revokeObjectURL(u);
  resultUrls=[];
  if(zipUrl) URL.revokeObjectURL(zipUrl);
  zipUrl=null;
  $('result').hidden=true;
  $('single-result').hidden=true;
  $('batch-result').hidden=true;
  $('batch-list').innerHTML='';
  $('download').removeAttribute('href');
  $('download-zip').hidden=true;
  $('download-zip').removeAttribute('href');
}

function clearSelection(){
  for(const item of items) if(item.previewUrl) URL.revokeObjectURL(item.previewUrl);
  items=[];
  $('selected').hidden=true;
  $('process').disabled=true;
}

function invalidate(){
  revision++;
  clearResults();
  $('status').textContent=items.length?say('Settings changed. Create a new image.','Ajustes cambiados. Crea una nueva imagen.'):'';
}

function showError(message){$('error').textContent=message;$('error').hidden=false;}

function track(name){
  if(typeof window.gtag==='function') window.gtag(name==='page'?'config':'event',name==='page'?'G-SQHRL04M0S':name,{tool:config.slug||'home'});
}

function syncQuickButtons(){
  const val=String($('target').value||'').trim();
  for(const button of document.querySelectorAll('[data-kb]')){
    const active=button.dataset.kb===val;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-pressed',String(active));
  }
}

function syncFormatState(){
  const isPng=$('format').value==='image/png';
  $('quality').disabled=isPng;
  $('quality-note').textContent=isPng
    ?say('PNG is lossless; quality does not change its size.','PNG es sin pérdida; la calidad no cambia su tamaño.')
    :say('Lower quality makes smaller files.','Una calidad menor produce archivos más pequeños.');
}

async function selectFiles(fileList){
  const list=[...(fileList||[])].filter(Boolean);
  if(!list.length||busy)return;
  if(list.length>MAX_BATCH){
    showError(say(`Choose up to ${MAX_BATCH} images per batch.`,`Elige hasta ${MAX_BATCH} imágenes por lote.`));
    return;
  }
  const token=++revision;
  clearResults();
  clearSelection();
  $('error').hidden=true;
  $('status').textContent=list.length>1?say(`Reading ${list.length} images…`,`Leyendo ${list.length} imágenes…`):say('Reading image…','Leyendo imagen…');

  const loaded=[];
  let skipped=0;
  for(const selected of list){
    try{
      const decoded=await loadImage(selected);
      if(token!==revision){
        for(const x of loaded) URL.revokeObjectURL(x.previewUrl);
        return;
      }
      loaded.push({file:selected,image:decoded,previewUrl:URL.createObjectURL(selected)});
    }catch(e){
      if(list.length===1){
        if(token===revision){
          showError(es?'No se pudo abrir la imagen. Usa JPG, PNG o WebP (máximo 20 MB, 24 megapíxeles y 8.000 px por lado).':e.message);
          $('status').textContent='';
        }
        return;
      }
      skipped++;
    }
  }
  if(!loaded.length){
    showError(say('None of the selected files could be opened. Use JPG, PNG or WebP under 20 MB.','No se pudo abrir ninguna imagen. Usa JPG, PNG o WebP menores de 20 MB.'));
    $('status').textContent='';
    return;
  }

  items=loaded;
  const first=items[0];
  $('original-preview').src=first.previewUrl;
  if(items.length===1){
    $('filename').textContent=first.file.name;
    $('original-details').textContent=`${bytes(first.file.size)} · ${first.image.naturalWidth} × ${first.image.naturalHeight} px`;
  }else{
    const total=items.reduce((s,x)=>s+x.file.size,0);
    $('filename').textContent=say(`${items.length} images selected`,`${items.length} imágenes seleccionadas`);
    $('original-details').textContent=say(`${bytes(total)} total · Batch mode`,`${bytes(total)} en total · Modo lote`);
  }
  $('selected').hidden=false;
  $('process').disabled=false;
  $('process').textContent=items.length>1?say(`Create ${items.length} images`,`Crear ${items.length} imágenes`):say('Create my image','Crear mi imagen');
  $('status').textContent=skipped
    ?say(`${items.length} ready (${skipped} unsupported file skipped).`,`${items.length} listas (${skipped} archivo no compatible omitido).`)
    :say('Image ready. Check your settings below.','Imagen lista. Revisa los ajustes.');
  track('image_selected');
}

$('file-input').addEventListener('change',e=>selectFiles(e.target.files));
const drop=$('drop-zone');
for(const event of ['dragenter','dragover'])drop.addEventListener(event,e=>{e.preventDefault();drop.classList.add('dragging');});
for(const event of ['dragleave','drop'])drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('dragging');});
drop.addEventListener('drop',e=>selectFiles(e.dataTransfer.files));
window.addEventListener('dragover',e=>e.preventDefault());
window.addEventListener('drop',e=>e.preventDefault());
document.addEventListener('paste',e=>{
  if(busy)return;
  const files=[...(e.clipboardData?.items||[])].filter(x=>x.kind==='file').map(x=>x.getAsFile()).filter(Boolean);
  if(files.length){e.preventDefault();selectFiles(files);}
});

$('quality').addEventListener('input',()=>{$('quality-value').textContent=$('quality').value+'%';});
$('settings').addEventListener('input',()=>{syncQuickButtons();invalidate();});
$('format').addEventListener('change',syncFormatState);

function applyPreset(p){
  $('target').value=p.kb||'';
  $('width').value=p.w||'';
  $('height').value=p.h||'';
  $('minimum').value=p.min||'';
  syncQuickButtons();
  invalidate();
}
if(config.defaultFormat){$('format').value=config.defaultFormat;}
syncFormatState();
syncQuickButtons();
if(config.presets){
  $('preset').addEventListener('change',()=>applyPreset(config.presets[+$('preset').value]));
  applyPreset(config.presets[0]);
}

for(const button of document.querySelectorAll('[data-kb]')){
  button.addEventListener('click',()=>{
    $('target').value=button.dataset.kb;
    syncQuickButtons();
    invalidate();
    $('target').focus();
  });
}

const unitApply=$('unit-apply');
if(unitApply){
  unitApply.addEventListener('click',()=>{
    const unit=$('unit-type').value, dpi=Number($('unit-dpi').value)||300;
    const uw=Number($('unit-width').value), uh=Number($('unit-height').value);
    if(uw>0) $('width').value=unitToPixels(uw,unit,dpi);
    if(uh>0) $('height').value=unitToPixels(uh,unit,dpi);
    invalidate();
  });
}
for(const chip of document.querySelectorAll('[data-px]')){
  chip.addEventListener('click',()=>{
    const [w,h]=chip.dataset.px.split('x');
    $('width').value=w;
    $('height').value=h;
    invalidate();
  });
}

$('tool-form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!items.length||busy)return;
  $('error').hidden=true;
  clearResults();
  const token=++revision;
  const options={
    format:$('format').value,
    kb:Number($('target').value)||0,
    width:Number($('width').value)||0,
    height:Number($('height').value)||0,
    fit:$('fit').value,
    quality:Number($('quality').value)/100
  };
  const minimum=Number($('minimum').value)||0;
  if(minimum && options.kb && minimum>options.kb){
    showError(say('Minimum size must not exceed maximum size.','El mínimo no puede superar el máximo.'));
    return;
  }

  busy=true;
  $('settings').disabled=true;
  $('file-input').disabled=true;
  $('process').disabled=true;
  $('process').textContent=say('Working…','Procesando…');
  await new Promise(resolve=>setTimeout(resolve,30));

  try{
    if(items.length===1){
      const item=items[0];
      $('status').textContent=say('Processing on your device…','Procesando en tu dispositivo…');
      const result=await processImage(item.image,item.file,options);
      if(token!==revision)return;

      const outUrl=URL.createObjectURL(result.blob);
      resultUrls.push(outUrl);
      const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[result.blob.type];
      $('before-preview').src=item.previewUrl;
      $('before-stats').textContent=`${bytes(item.file.size)} · ${item.image.naturalWidth} × ${item.image.naturalHeight} px`;
      $('output-preview').src=outUrl;
      $('download').href=outUrl;
      $('download').download=(item.file.name.replace(/\.[^.]+$/,'')||'image')+'-hypercompressor.'+ext;
      $('result-size').textContent=bytes(result.blob.size);
      $('result-pixels').textContent=`${result.width} × ${result.height} px`;
      $('result-format').textContent=ext.toUpperCase();

      const savings=Math.min(99.9,Math.round((1-result.blob.size/item.file.size)*1000)/10);
      $('result-note').textContent=result.unchanged
        ?say('Already efficient — your original file is the smaller option.','Tu archivo original ya es la opción más pequeña.')
        :savings>0
          ?say(`${savings}% smaller than your original (${bytes(item.file.size)} → ${bytes(result.blob.size)}).`,`${savings}% menos que el original (${bytes(item.file.size)} → ${bytes(result.blob.size)}).`)
          :say('This conversion is not smaller than the original. Try JPG, a lower quality or smaller dimensions.','Esta conversión no es más pequeña. Prueba JPG, una calidad menor o dimensiones más pequeñas.');

      $('minimum-warning').hidden=!minimum||result.blob.size>=minimum*1000;
      $('minimum-warning').textContent=say('The result is below your minimum size. Increase quality or dimensions and check your portal requirements before submitting.','El resultado es menor que el mínimo. Aumenta la calidad o las dimensiones y revisa los requisitos.');
      $('single-result').hidden=false;
      $('result').hidden=false;
      $('status').textContent=say('Done. Compare before and after before downloading.','Listo. Compara el antes y después antes de descargar.');
      $('result').focus();
      track('image_processed');
      return;
    }

    const zipEntries=[];
    let totalBefore=0, totalAfter=0, okCount=0;
    const listEl=$('batch-list');

    for(let i=0;i<items.length;i++){
      const item=items[i];
      $('status').textContent=say(`Processing ${i+1} of ${items.length}…`,`Procesando ${i+1} de ${items.length}…`);
      const li=document.createElement('li');
      li.className='batch-item';
      try{
        const result=await processImage(item.image,item.file,options);
        if(token!==revision)return;
        const outUrl=URL.createObjectURL(result.blob);
        resultUrls.push(outUrl);
        const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[result.blob.type];
        const outName=(item.file.name.replace(/\.[^.]+$/,'')||'image')+'-hypercompressor.'+ext;
        const savings=Math.round((1-result.blob.size/item.file.size)*100);
        totalBefore+=item.file.size;
        totalAfter+=result.blob.size;
        okCount++;
        zipEntries.push({name:outName,bytes:new Uint8Array(await result.blob.arrayBuffer())});

        const thumb=document.createElement('img');
        thumb.src=outUrl;
        thumb.alt=item.file.name;
        const meta=document.createElement('div');
        const title=document.createElement('strong');
        title.textContent=outName;
        const stats=document.createElement('span');
        stats.textContent=`${bytes(item.file.size)} → ${bytes(result.blob.size)} (${savings>0?`-${savings}%`:'0%'}) · ${result.width} × ${result.height} px`;
        meta.append(title,stats);
        if(minimum && result.blob.size<minimum*1000){
          const warn=document.createElement('small');
          warn.className='check-fail';
          warn.textContent=say('Below minimum KB','Por debajo del mínimo KB');
          meta.append(warn);
        }
        const dl=document.createElement('a');
        dl.className='secondary-button';
        dl.href=outUrl;
        dl.download=outName;
        dl.textContent=say('Download','Descargar');
        li.append(thumb,meta,dl);
      }catch(err){
        const meta=document.createElement('div');
        const title=document.createElement('strong');
        title.textContent=item.file.name;
        const msg=document.createElement('span');
        msg.className='check-fail';
        msg.textContent=err.message;
        meta.append(title,msg);
        li.append(meta);
      }
      listEl.append(li);
    }

    if(!okCount){
      showError(say('Could not process any image with these settings. Increase the KB limit or clear exact pixel dimensions.','No se pudo procesar ninguna imagen con estos ajustes.'));
      $('status').textContent='';
      return;
    }

    const totalSaved=totalBefore>0?Math.round((1-totalAfter/totalBefore)*1000)/10:0;
    $('batch-summary').textContent=say(
      `${okCount} of ${items.length} ready · ${bytes(totalBefore)} → ${bytes(totalAfter)} (${totalSaved>0?totalSaved+'% smaller':'saved'})`,
      `${okCount} de ${items.length} listas · ${bytes(totalBefore)} → ${bytes(totalAfter)}`
    );
    if(zipEntries.length>1){
      const zipBlob=buildZip(zipEntries);
      zipUrl=URL.createObjectURL(zipBlob);
      $('download-zip').href=zipUrl;
      $('download-zip').download='hypercompressor-images.zip';
      $('download-zip').hidden=false;
    }
    $('batch-result').hidden=false;
    $('result').hidden=false;
    $('status').textContent=say('Batch complete. Download individually or as a ZIP.','Lote listo. Descarga individualmente o en ZIP.');
    $('result').focus();
    track('image_processed');
  }catch(e){
    showError(es?'No se pudo alcanzar el tamaño solicitado. Aumenta el límite en KB, cambia a JPG/WebP o borra las dimensiones para permitir una reducción.':e.message);
    $('status').textContent='';
  }finally{
    busy=false;
    $('settings').disabled=false;
    syncFormatState();
    $('file-input').disabled=false;
    $('process').disabled=!items.length;
    $('process').textContent=items.length>1?say(`Create ${items.length} images`,`Crear ${items.length} imágenes`):say('Create my image','Crear mi imagen');
  }
});

$('download').addEventListener('click',()=>track('image_download'));
$('download-zip')?.addEventListener('click',()=>track('image_download'));
$('reset').addEventListener('click',()=>{
  revision++;
  clearResults();
  clearSelection();
  $('file-input').value='';
  $('error').hidden=true;
  $('status').textContent='';
  $('process').textContent=say('Create my image','Crear mi imagen');
  $('file-input').focus();
});

const search=$('tool-search');
const filterBtns=[...document.querySelectorAll('[data-cat]')];
let activeCat='all';
function filterTools(){
  const q=(search?.value||'').toLowerCase().trim();
  let count=0;
  for(const card of document.querySelectorAll('#tools-grid .tool-card')){
    const matchCat=activeCat==='all'||(activeCat==='exclusive'?card.dataset.exclusive==='true':card.dataset.cat===activeCat);
    const matchText=!q||card.textContent.toLowerCase().includes(q)||(card.dataset.keywords||'').includes(q);
    card.hidden=!(matchCat&&matchText);
    if(!card.hidden)count++;
  }
  const empty=$('no-tools');
  if(empty) empty.hidden=count>0;
}
if(search) search.addEventListener('input',filterTools);
for(const btn of filterBtns){
  btn.addEventListener('click',()=>{
    activeCat=btn.dataset.cat;
    for(const b of filterBtns){
      const on=b===btn;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    }
    filterTools();
  });
}
