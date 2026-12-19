const MAX=150_000;
const name='sv-wish-photo-v1';
let opening;
function db(){
 return opening??=new Promise((ok,fail)=>{
  const request=indexedDB.open(name,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('photos');
  request.onsuccess=()=>ok(request.result);
  request.onerror=()=>{opening=null;fail(request.error)};
 });
}
async function store(mode,method,...args){
 const database=await db();
 return new Promise((ok,fail)=>{
  const tx=database.transaction('photos',mode);
  const request=tx.objectStore('photos')[method](...args);
  tx.oncomplete=()=>ok(request.result);
  tx.onabort=tx.onerror=()=>fail(tx.error||request.error||Error('storage'));
 });
}
export const savePhoto=(id,blob)=>store('readwrite','put',blob,id);
export const readPhoto=id=>store('readonly','get',id);
export const dropPhoto=id=>store('readwrite','delete',id);

export async function compressPhoto(file){
 if(!file||!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type))
  throw Error('JPG, PNG, WebP 또는 AVIF 사진을 골라 주세요.');
 if(file.size>15_000_000)throw Error('원본은 15MB 이하로 골라 주세요.');
 let source,url;
 try{
  if('createImageBitmap' in window){try{source=await createImageBitmap(file)}catch{}}
  if(!source){url=URL.createObjectURL(file);source=new Image();source.src=url;await source.decode();}
  const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
  if(!w||!h||w*h>58_000_000)throw Error('사진 해상도가 너무 커요.');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  for(const maxSide of [720,600,480,360]){
   const scale=Math.min(1,maxSide/Math.max(w,h));
   canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
   ctx.fillStyle='#fbf3df';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(source,0,0,canvas.width,canvas.height);
   for(const quality of [.84,.72,.60,.48]){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(blob?.size&&blob.size<=MAX)return blob;
   }
  }
  throw Error('사진을 150KB 이하로 줄이지 못했어요.');
 }finally{
  if(url)URL.revokeObjectURL(url);
  source?.close?.();
 }
}

export function mountPostcardUI(onRemove){
const $=id=>document.getElementById(id);
let photoBlob=null,photoPreviewURL='',photoCardURL='',photoPickRun=0,photoReadRun=0,photoBusy=false,photoSaving=false;

const phDialog=$('wishPostcard'),phImg=$('wishPostcardImg'),phStatus=$('wishPostcardStatus');
function clearWishPhoto(){
 photoPickRun++;photoBusy=false;photoBlob=null;
 if(photoPreviewURL)URL.revokeObjectURL(photoPreviewURL);photoPreviewURL='';
 $('wishPhotoPreview').hidden=true;$('wishPhotoPreview').removeAttribute('src');
 $('wishPhotoFile').value='';$('wishPhotoStatus').textContent='';
 $('wishPhotoClear').hidden=true;
}
async function pickWishPhoto(getFile){
 if(photoSaving)return;
 clearWishPhoto();const run=photoPickRun;photoBusy=true;
 $('wishPhotoStatus').textContent='사진을 줄이는 중…';$('wishPhotoClear').hidden=false;
 try{
  const file=await getFile();
  const blob=await compressPhoto(file);
  if(run!==photoPickRun)return;
  photoBlob=blob;photoPreviewURL=URL.createObjectURL(blob);
  $('wishPhotoPreview').src=photoPreviewURL;$('wishPhotoPreview').hidden=false;
  $('wishPhotoStatus').textContent='첨부할 사진 · '+Math.ceil(blob.size/1000)+'KB';
 }catch(e){if(run===photoPickRun)$('wishPhotoStatus').textContent=e.message||'사진을 읽지 못했어요.';}
 finally{if(run===photoPickRun)photoBusy=false;}
}
function closePhotoImage(){
 if(photoCardURL)URL.revokeObjectURL(photoCardURL);photoCardURL='';
 phImg.hidden=true;phImg.removeAttribute('src');
}
async function openWishPostcard(w){
 const turn=++photoReadRun;closePhotoImage();
 $('wishPostcardText').textContent=w.t+'  ·  '+(w.n||'눈송이');phStatus.textContent='사진을 여는 중…';
 const del=$('wishPostcardRemove');del.disabled=true;del.textContent='사진 삭제';
 phDialog.showModal();
 try{
  const blob=await readPhoto(w.id);
  if(turn!==photoReadRun||!phDialog.open)return;
  if(blob){photoCardURL=URL.createObjectURL(blob);phImg.src=photoCardURL;phImg.hidden=false;}
  phStatus.textContent=blob?'':'이 기기에 사진이 없어요.';
  del.disabled=false;
  del.onclick=async()=>{
   if(del.textContent==='사진 삭제'){del.textContent='사진만 삭제 확인';return;}
   del.disabled=true;
   try{
    await dropPhoto(w.id);
    w.photo=false;onRemove(w);phDialog.close();
    $('wlHint').textContent='사진을 삭제했어요. 소원 글은 그대로예요.';
   }catch(e){if(phDialog.open){del.disabled=false;phStatus.textContent='삭제하지 못했어요. 다시 눌러 주세요.';}}
  };
 }catch(e){if(turn===photoReadRun)phStatus.textContent='사진을 열지 못했어요.';}
}
{
 $('wishPhotoBox').hidden=false;
 $('wishPhotoPick').onclick=()=>$('wishPhotoFile').click();
 $('wishPhotoClear').onclick=clearWishPhoto;
 $('wishPhotoFile').onchange=e=>{const file=e.target.files?.[0];if(file)pickWishPhoto(()=>file)};
 $('wishPhotoSample').onclick=()=>pickWishPhoto(async()=>{const r=await fetch('./snow-plaza-dusk.webp');if(!r.ok)throw Error('예시 사진을 불러오지 못했어요.');return new Blob([await r.arrayBuffer()],{type:'image/webp'})});
 $('wishPostcardClose').onclick=()=>phDialog.close();
 phDialog.addEventListener('close',()=>{photoReadRun++;closePhotoImage();});
}

 return {open:openWishPostcard,clear:clearWishPhoto,get pending(){return photoBusy},get blob(){return photoBlob},get saving(){return photoSaving},set saving(v){photoSaving=v}};
}

