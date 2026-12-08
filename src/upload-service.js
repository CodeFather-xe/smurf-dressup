import { APP_CONFIG } from '../config/app-config.js';
async function fetchTimed(url,options,signal) {
  const controller=new AbortController();
  const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted) controller.abort();
  const timeout=setTimeout(abort,APP_CONFIG.uploadTimeoutMs);
  try {
    const r=await fetch(url,{...options,signal:controller.signal});
    if(!r.ok)throw new Error([404,405,501].includes(r.status)?'هذا الرابط لا يشغّل خدمة الصور. افتح اللعبة عبر python3 server.py، ثم أنشئ QR جديدًا.':`تعذّر رفع الصورة (${r.status}). أعد المحاولة أو استخدم التحميل المباشر.`);
    if(!r.headers.get('Content-Type')?.includes('application/json'))throw new Error('خدمة الصور غير متاحة على هذا الرابط. شغّل المشروع عبر python3 server.py.');
    return await r.json();
  }catch(error){
    if(error.name==='AbortError'&&!signal?.aborted)throw new Error('انتهت مهلة تجهيز الرابط. تحقق من اتصال السيرفر ثم أعد المحاولة.');
    if(error instanceof TypeError)throw new Error('تعذّر الاتصال بخدمة الصور. تأكد أن السيرفر ما زال يعمل ثم أعد المحاولة.');
    throw error;
  }
  finally {clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
}
export async function uploadImage(blob,signal) {
  if(APP_CONFIG.deliveryMode==='CLOUDINARY') {
    const {cloudName,uploadPreset}=APP_CONFIG.cloudinary;
    if(!cloudName||!uploadPreset)throw new Error('إعدادات Cloudinary غير مكتملة. يمكنك تحميل الصورة مباشرة.');
    const body=new FormData();body.append('file',blob,'kernel-crew-smurf.jpg');body.append('upload_preset',uploadPreset);
    const data=await fetchTimed(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,{method:'POST',body},signal);
    if(!data.secure_url)throw new Error('لم يصل رابط الصورة من Cloudinary.');
    return {url:data.secure_url,cloud:true,local:false};
  }
  const data=await fetchTimed('/api/upload',{method:'POST',body:blob,headers:{'Content-Type':'image/jpeg'}},signal);
  if(!data.url||!data.id)throw new Error('لم يصل رابط التحميل.');
  // Keep the uploaded record even if the selected LAN address needs correction.
  // The kiosk can regenerate its QR without uploading a second copy.
  return {record:data};
}
export function drawQR(container,url) {
  if(!window.QRCode)throw new Error('تعذّر تشغيل مولّد QR؛ استخدم التحميل المباشر.');
  container.replaceChildren();
  const area=document.createElement('div');container.append(area);
  new window.QRCode(area,{text:url,width:256,height:256,colorDark:'#302253',colorLight:'#FFFFFF',correctLevel:window.QRCode.CorrectLevel.M});
  const source=area.querySelector('canvas');
  if(!source)throw new Error('تعذّر رسم QR؛ استخدم التحميل المباشر.');
  // Preserve a true quiet zone even when the modal is scaled on mobile.
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=320;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,320,320);ctx.drawImage(source,32,32);
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','رمز QR لتحميل الصورة');
  canvas.style.width='256px';canvas.style.height='auto';container.replaceChildren(canvas);return canvas;
}
