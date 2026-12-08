import { APP_CONFIG } from '../config/app-config.js';
import { CATEGORIES, CATALOG, EYE_COLORS, HAIR_COLORS, DEFAULT_STATE } from '../config/assets-config.js';
import { preload, render, thumbnail, exportImage, WIDTH, HEIGHT } from './renderer.js';
import { uploadImage, drawQR } from './upload-service.js';
import { resolveLocalDelivery } from './delivery-url.js';
import { accessorySelected, selectedAccessories, toggleAccessory } from './accessory-selection.js';
const $=id=>document.getElementById(id);
const icons={
  sparkles:'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM20 3v4M18 5h4',
  smile:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 14q4 5 8 0M8 9h.1M16 9h.1',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  mouth:'M3 9q9 4 18 0-2 11-9 11T3 9ZM5 12q7 3 14 0',
  shirt:'M8 3 3 5 1 11l5 2 1-3v11h10V10l1 3 5-2-2-6-5-2q-4 5-8 0Z',
  pants:'M6 3h12l2 18h-7l-1-10-1 10H4L6 3ZM6 6h12',
  glasses:'M3 10h7v7H3v-7ZM14 10h7v7h-7v-7ZM10 12q2-2 4 0M3 10 4 6M21 10l-1-4',
  camera:'M8 6 9 3h6l1 3h5v14H3V6h5ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  shuffle:'M3 6h3q3 0 6 6t6 6h3M17 14l4 4-4 4M3 18h3q3 0 6-6t6-6h3M17 2l4 4-4 4',
  reset:'M3 10a9 9 0 1 1 1 8M3 4v6h6',
  magic:'m4 20 12-12 4 4L8 24M14 10l4 4M5 3v6M2 6h6M19 1v4M17 3h4',
  pencil:'m3 17 12-12 4 4L7 21H3v-4ZM15 5l2-2q1-1 2 0l2 2q1 1 0 2l-2 2M13 7l4 4',
  qr:'M3 3h6v6H3V3ZM15 3h6v6h-6V3ZM3 15h6v6H3v-6ZM15 15h2v2h-2v-2ZM21 14v4h-3v3M14 21v-3M21 21h.1',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM10 5h4M11 19h2',
  download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
  close:'M5 5l14 14M19 5 5 19',
  expand:'M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5',
  alert:'M12 3 2 21h20L12 3ZM12 9v5M12 17h.1',
};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]||icons.sparkles}"/></svg>`;}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
let state={...DEFAULT_STATE};let currentCategory='tops';let renderId=0;let gridId=0;let ready=false;
let lastActivity=Date.now();let toastTimeout;let exportJob=0;let uploadController;let exportUrl;let currentBlob;
let currentDelivery;
let phoneOrigin='';
try {phoneOrigin=localStorage.getItem('kernel-crew-phone-origin')||'';}catch {}
$('phone-origin').value=phoneOrigin;
$('event-title').textContent=APP_CONFIG.eventTitle;
$('student-name').maxLength=APP_CONFIG.maxNameLength;
const headings={character:'اختر شخصيتك',eyes:'نظرة على ذوقك',mouth:'اختَر ابتسامتك',tops:'اختَر كنزتك',bottoms:'كمّل إطلالتك',accessories:'جمّع لمساتك'};
const number=new Intl.NumberFormat('ar');
function toast(message,permanent=false){clearTimeout(toastTimeout);$('toast').textContent=message;$('toast').hidden=false;if(!permanent)toastTimeout=setTimeout(()=>$('toast').hidden=true,4000);}
function activity(){lastActivity=Date.now();if($('toast').dataset.countdown){$('toast').hidden=true;delete $('toast').dataset.countdown;}}
for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,activity,{passive:true});
async function updatePreview(){
  const id=++renderId;
  try{
    const buffer=document.createElement('canvas');buffer.width=WIDTH;buffer.height=HEIGHT;
    await render(buffer,{...state});if(id!==renderId)return;
    const canvas=$('character-canvas');const ctx=canvas.getContext('2d');ctx.clearRect(0,0,WIDTH,HEIGHT);ctx.drawImage(buffer,0,0);
    $('character-label').textContent=state.character==='smurfette'?'سنفورتك، بطريقتك':'سنفورك، بطريقتك';
    const extras=selectedAccessories(state.accessories).map(id=>CATALOG.accessories.find(x=>x.id===id).label);
    canvas.setAttribute('aria-label',`${state.character==='smurfette'?'سنفورة':'سنفور'}${state.character==='smurfette'?'، شعر '+HAIR_COLORS.find(x=>x.id===state.hairColor).label:''} مع ${CATALOG.tops.find(x=>x.id===state.tops).label} و${CATALOG.bottoms.find(x=>x.id===state.bottoms).label}${extras.length?'، '+extras.join('، '):''}`);
  }catch(error){console.error(error);toast('تعذّر عرض الإطلالة. جرّب سنفور جديد.');}
}
function updateSelectedCards(){
  $('item-grid').querySelectorAll('button').forEach(card=>card.setAttribute('aria-pressed',String(currentCategory==='accessories'?accessorySelected(state.accessories,card.dataset.item):card.dataset.item===state[currentCategory])));
  const summary=$('accessory-selection');summary.hidden=currentCategory!=='accessories';
  summary.replaceChildren();
  if(currentCategory==='accessories'){
    const selected=selectedAccessories(state.accessories);
    if(selected.length){
      for(const id of selected){const button=document.createElement('button');button.type='button';const label=CATALOG.accessories.find(x=>x.id===id).label;button.textContent=label+' ×';button.setAttribute('aria-label','إزالة '+label);button.addEventListener('click',()=>{state.accessories=toggleAccessory(state.accessories,id);updateSelectedCards();updatePreview();});summary.append(button);}
    }else{const text=document.createElement('span');text.textContent='يمكنك جمع النظارات والساعة واللحية وغيرها.';summary.append(text);}
  }
  $('hair-color-options').hidden=currentCategory!=='character'||state.character!=='smurfette';
  $('hair-swatches').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.color===state.hairColor)));
  $('eye-swatches').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.color===state.eyeColor)));
}
async function showCategory(category,focus=false){
  currentCategory=category;const id=++gridId;
  for(const tab of $('category-tabs').children){const active=tab.dataset.category===category;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus();}
  const info=CATEGORIES.find(x=>x.id===category);
  $('options-panel').setAttribute('aria-labelledby',`tab-${category}`);
  $('category-heading').textContent=headings[category];$('category-hint').textContent=info.hint;
  const optionCount=CATALOG[category].length;
  $('selection-counter').textContent=optionCount===2?'خياران':`${number.format(optionCount)} ${optionCount<=10?'خيارات':'خياراً'}`;
  $('eye-swatches').hidden=category!=='eyes';
  const grid=$('item-grid');grid.classList.toggle('character-grid',category==='character');grid.classList.toggle('accessory-grid',category==='accessories');grid.classList.toggle('expanded-grid',CATALOG[category].length>6);grid.replaceChildren();grid.scrollTop=0;
  for(const item of CATALOG[category]){
    const card=document.createElement('button');card.type='button';card.className='item-card'+(category==='character'?' character-card':'');card.dataset.item=item.id;
    card.setAttribute('aria-pressed',String(category==='accessories'?accessorySelected(state.accessories,item.id):state[category]===item.id));card.setAttribute('aria-label',item.label);
    const check=document.createElement('span');check.className='item-check';check.setAttribute('aria-hidden','true');check.textContent='✓';
    const label=document.createElement('span');label.className='item-name';label.textContent=item.label;
    const detail=document.createElement('span');detail.className='item-detail';detail.textContent=item.detail;
    card.append(check,label,detail);grid.append(card);
    card.addEventListener('click',()=>{if(!ready)return;state[category]=category==='accessories'?toggleAccessory(state.accessories,item.id):item.id;updateSelectedCards();updatePreview();});
    thumbnail(item,{...state}).then(canvas=>{if(id!==gridId)return;canvas.setAttribute('aria-hidden','true');card.insertBefore(canvas,label);}).catch(error=>console.error('Thumbnail',error));
  }
  updateSelectedCards();
}
for(const cat of CATEGORIES){
  const tab=document.createElement('button');tab.type='button';tab.className='category-tab';tab.id=`tab-${cat.id}`;tab.dataset.category=cat.id;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','options-panel');tab.setAttribute('aria-selected',String(cat.id===currentCategory));tab.tabIndex=cat.id===currentCategory?0:-1;tab.innerHTML=icon(cat.icon)+`<span>${cat.label}</span>`;tab.addEventListener('click',()=>showCategory(cat.id));
  tab.addEventListener('keydown',event=>{const index=CATEGORIES.findIndex(x=>x.id===currentCategory);let next;if(event.key==='ArrowLeft')next=(index+1)%CATEGORIES.length;else if(event.key==='ArrowRight')next=(index-1+CATEGORIES.length)%CATEGORIES.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=CATEGORIES.length-1;if(next!==undefined){event.preventDefault();showCategory(CATEGORIES[next].id,true);}});
  $('category-tabs').append(tab);
}
for(const color of EYE_COLORS){const button=document.createElement('button');button.type='button';button.className='swatch';button.style.setProperty('--swatch',color.value);button.dataset.color=color.id;button.title=color.label;button.setAttribute('aria-label',`عيون ${color.label}`);button.setAttribute('aria-pressed',String(state.eyeColor===color.id));button.addEventListener('click',()=>{state.eyeColor=color.id;updateSelectedCards();updatePreview();if(currentCategory==='eyes')showCategory('eyes');});$('eye-swatches').append(button);}
for(const color of HAIR_COLORS){
 const button=document.createElement('button');button.type='button';button.className='hair-color';button.style.setProperty('--swatch',color.value);button.dataset.color=color.id;
 button.textContent=color.label;button.setAttribute('aria-label',`شعر ${color.label}`);button.setAttribute('aria-pressed',String(state.hairColor===color.id));
 button.addEventListener('click',()=>{if(!ready)return;state.hairColor=color.id;updateSelectedCards();updatePreview();});$('hair-swatches').append(button);
}
function cleanupExport(){exportJob++;uploadController?.abort();uploadController=null;currentBlob=null;currentDelivery=null;if(exportUrl){URL.revokeObjectURL(exportUrl);exportUrl=null;}$('export-preview').removeAttribute('src');$('direct-download').removeAttribute('href');$('direct-download').hidden=true;$('download-link').hidden=true;$('retry-upload').hidden=true;$('qr-container').replaceChildren();$('export').disabled=!ready;}
$('export-dialog').addEventListener('close',cleanupExport);
function closeModal(){if($('export-dialog').open)$('export-dialog').close();}
function reset(){closeModal();state={...DEFAULT_STATE};$('student-name').value='';activity();updatePreview();showCategory(currentCategory);}
$('randomize').addEventListener('click',()=>{if(!ready)return;for(const [category,items]of Object.entries(CATALOG)){if(category==='accessories')continue;state[category]=items[Math.floor(Math.random()*items.length)].id;}state.accessories=[];for(let i=0,n=Math.floor(Math.random()*4);i<n;i++)state.accessories=toggleAccessory(state.accessories,CATALOG.accessories[1+Math.floor(Math.random()*(CATALOG.accessories.length-1))].id);state.hairColor=HAIR_COLORS[Math.floor(Math.random()*HAIR_COLORS.length)].id;state.eyeColor=EYE_COLORS[Math.floor(Math.random()*EYE_COLORS.length)].id;updatePreview();showCategory(currentCategory);toast('إطلالة جديدة… شو رأيك؟');});
$('reset').addEventListener('click',reset);$('next-student').addEventListener('click',()=>{reset();$('student-name').focus();});$('close-modal').addEventListener('click',closeModal);
$('export-dialog').addEventListener('click',event=>{if(event.target===$('export-dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeModal();}});
function safeName(){return $('student-name').value.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'-]/gu,'').trim().slice(0,APP_CONFIG.maxNameLength);}
function displayDelivery(result) {
  const {url,local}=result;
  const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw new Error('رابط تحميل غير صالح.');
  drawQR($('qr-container'),url);$('upload-status').textContent='امسح، حمّل… وخلي الذكرى معك!';
  $('retry-upload').hidden=true;
  $('network-note').textContent=local?'صِل هاتفك بنفس شبكة Wi-Fi أو نقطة اتصال اللابتوب، ثم امسح الرمز واضغط «تنزيل الصورة». أبقِ السيرفر شغالاً.':'افتح الرابط على هاتفك واحفظ الصورة. يلزم اتصال إنترنت.';
  $('download-link').href=url;$('download-link').textContent=url;$('download-link').dir='ltr';$('download-link').hidden=false;
  $('phone-settings').hidden=!result.record;
  $('phone-test-link').href=new URL('/connect',url).href;$('phone-test-link').hidden=!result.record;
}
$('phone-network').addEventListener('change',()=>{$('phone-origin').value=$('phone-network').value;});
$('apply-phone-origin').addEventListener('click',()=>{
  if(!currentDelivery?.record){$('phone-setting-status').textContent='جهّز الصورة أولاً، ثم أعد المحاولة.';return;}
  const override=$('phone-origin').value.trim();
  try {
    const result={...resolveLocalDelivery(currentDelivery.record,{origin:window.location.origin,override:override||APP_CONFIG.localBaseUrl}),record:currentDelivery.record};
    displayDelivery(result);phoneOrigin=override;
    try {if(override)localStorage.setItem('kernel-crew-phone-origin',override);else localStorage.removeItem('kernel-crew-phone-origin');}catch {}
    $('phone-setting-status').textContent='تم تحديث الرمز للصورة نفسها. امسحه من جديد. نجاح الوصول يتأكد من الهاتف.';
  }catch(error){$('phone-setting-status').textContent=error.message;}
});
async function deliver(job){
  if(!currentBlob||job!==exportJob)return;
  uploadController?.abort();uploadController=new AbortController();
  $('retry-upload').hidden=true;$('download-link').hidden=true;$('qr-container').innerHTML='<span class="spinner" aria-label="جارٍ تجهيز الرابط"></span>';$('upload-status').textContent='عم نجهّز رابط صورتك…';
  try{
    const result=await uploadImage(currentBlob,uploadController.signal);if(job!==exportJob||!$('export-dialog').open)return;
    currentDelivery=result;
    const select=$('phone-network');select.replaceChildren(new Option('اختيار تلقائي',''));
    for(const adapter of result.record?.networkCandidates||[])select.add(new Option(`${adapter.name} — ${adapter.baseUrl}`,adapter.baseUrl));
    select.value=phoneOrigin;$('phone-origin').value=phoneOrigin;$('phone-setting-status').textContent='';
    displayDelivery(result.record?{...resolveLocalDelivery(result.record,{origin:window.location.origin,override:phoneOrigin||APP_CONFIG.localBaseUrl}),record:result.record}:result);
  }catch(error){
    if(job!==exportJob||!$('export-dialog').open)return;
    console.warn('Delivery failed',error);
    $('qr-container').innerHTML=`<div class="qr-error">${icon('alert')}<span>تعذّر تجهيز رابط QR<br>صورتك جاهزة للتحميل المباشر</span></div>`;
    $('upload-status').textContent=error.message||'تحقّق من تشغيل السيرفر، ثم أعد المحاولة.';
    $('network-note').textContent='التحميل المباشر يحفظ الصورة على هذا الجهاز.';
    $('retry-upload').hidden=false;
  }
}
$('export').addEventListener('click',async()=>{
  if(!ready)return;const job=++exportJob;$('export').disabled=true;
  currentDelivery=null;$('phone-settings').open=false;$('phone-settings').hidden=APP_CONFIG.deliveryMode!=='LOCAL_LAN';$('phone-test-link').hidden=true;$('phone-setting-status').textContent='';
  $('export-preview').removeAttribute('src');$('direct-download').hidden=true;$('download-link').hidden=true;$('retry-upload').hidden=true;
  $('qr-container').innerHTML='<span class="spinner" aria-label="جارٍ إنشاء الصورة"></span>';$('upload-status').textContent='عم نرسم آخر تفاصيل الذكرى…';
  $('export-dialog').showModal();
  try{
    const {blob}=await exportImage({...state},safeName());if(job!==exportJob||!$('export-dialog').open)return;
    currentBlob=blob;exportUrl=URL.createObjectURL(blob);$('export-preview').src=exportUrl;$('direct-download').href=exportUrl;$('direct-download').hidden=false;
    await deliver(job);
  }catch(error){if(job!==exportJob)return;console.error(error);$('upload-status').textContent='تعذّر إنشاء الصورة. أغلق النافذة وجرّب مجدداً.';$('qr-container').innerHTML=icon('alert');}
});
$('retry-upload').addEventListener('click',()=>deliver(exportJob));
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('يمكنك استخدام وضع ملء الشاشة من قائمة المتصفح.');}catch{toast('يمكنك استخدام F11 لملء الشاشة.');}});
document.addEventListener('fullscreenchange',()=>{$('fullscreen').querySelector('span').textContent=document.fullscreenElement?'إنهاء ملء الشاشة':'ملء الشاشة';});
setInterval(()=>{
  if(!ready||APP_CONFIG.inactivitySeconds<=0||!Number.isFinite(APP_CONFIG.inactivitySeconds))return;
  const remaining=Math.ceil(APP_CONFIG.inactivitySeconds-(Date.now()-lastActivity)/1000);
  if(remaining<=0){reset();$('toast').hidden=true;delete $('toast').dataset.countdown;}
  else if(remaining<=APP_CONFIG.countdownSeconds){toast(`سنبدأ لسنفور جديد خلال ${number.format(remaining)} ثوانٍ… المس الشاشة للمتابعة.`,true);$('toast').dataset.countdown='true';}
},500);
try{
  await preload();ready=true;await updatePreview();await showCategory(currentCategory);$('stage-loading').hidden=true;$('export').disabled=false;activity();
}catch(error){console.error('Startup failed',error);$('stage-loading').textContent='تعذّر فتح الخزانة. أعد تحميل الصفحة بعد التحقق من الملفات.';toast('شغّل اللعبة عبر python3 server.py، ثم افتح رابط localhost.',true);}
