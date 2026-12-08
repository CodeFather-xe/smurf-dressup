import { APP_CONFIG } from '../config/app-config.js';
import { CATALOG, FIXED_LAYERS, EYE_COLORS, LAYER_ORDER, getItem, DEFAULT_STATE } from '../config/assets-config.js';
import { getSvg } from './svg-assets.js';
import { orderedAccessories } from './accessory-selection.js';
export const WIDTH=1080, HEIGHT=1350;
const cache = new Map();
export const assetWarnings = [];
let logo;
let illustrated;
let illustratedFailed=false;
function usesIllustrated() { return illustrated && !illustratedFailed && APP_CONFIG.characterRenderMode==='ILLUSTRATED' && ![...Object.values(FIXED_LAYERS).filter(x=>!['background','exportFrame'].includes(x.id)),...Object.entries(CATALOG).filter(([key])=>key!=='character').flatMap(([,items])=>items)].some(x=>x.imageSrc); }
async function decode(src) {
  const image = new Image();
  // Remote replacements must explicitly allow CORS; same-origin files remain offline-safe.
  image.crossOrigin = 'anonymous';
  image.src=src;
  await image.decode();
  return image;
}
async function svgImage(svg) {
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try { return await decode(url); } finally { URL.revokeObjectURL(url); }
}
export function loadLayer(item,color=EYE_COLORS[0].value,thumbnail=false,{female=false,hairColor='blonde'}={}) {
  const key=`${item.id}:${item.imageSrc||''}:${color}:${thumbnail}:${female}:${hairColor}`;
  if(!cache.has(key)) cache.set(key,(async()=>{
    if(item.imageSrc) {
      try { return {image:await decode(new URL(item.imageSrc,document.baseURI).href),source:'png'}; }
      catch { const warning=`تعذّر تحميل ${item.imageSrc}؛ استُخدمت رسمة SVG البديلة.`; if(!assetWarnings.includes(warning)) {assetWarnings.push(warning);console.warn(warning);} }
    }
    return {image:await svgImage(getSvg(thumbnail ? item.thumbnailSvgId||item.svgId : item.svgId,color,{female,hairColor})),source:'svg'};
  })());
  return cache.get(key);
}
export async function preload() {
  logo=await decode(new URL('../assets/branding/kernel-crew-logo.png',import.meta.url).href);
  if(APP_CONFIG.characterRenderMode==='ILLUSTRATED') {
    try { const {initIllustrated}=await import('./avatar-illustrated.js');illustrated=await initIllustrated(logo); }
    catch(error) {illustratedFailed=true;console.warn('Illustrated assets unavailable; using offline SVG fallback.',error);}
  }
  const items=[...Object.values(FIXED_LAYERS),...Object.entries(CATALOG).filter(([key])=>key!=='character').flatMap(([,items])=>items)];
  await Promise.all(items.flatMap(item=>item.category==='eyes'?EYE_COLORS.map(c=>loadLayer(item,c.value)):[loadLayer(item)]));
  if(document.fonts) await Promise.all([document.fonts.load('700 36px Tajawal'),document.fonts.load('800 48px Tajawal')]);
}
function brandMark(ctx,x,y,w,h) {
  const ratio=logo.naturalWidth/logo.naturalHeight;
  const dw=Math.min(w,h*ratio),dh=dw/ratio;
  ctx.drawImage(logo,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function hoodieMark(ctx){brandMark(ctx,508,746,65,70);}
function exportBackground(ctx) {
  const bg=ctx.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#F1FCFC');bg.addColorStop(.6,'#F9FCF0');bg.addColorStop(1,'#DEF2EF');ctx.fillStyle=bg;ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.fillStyle='#BDE6E3';ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(930,365,260,0,Math.PI*2);ctx.fill();ctx.fillStyle='#DDEAC1';ctx.beginPath();ctx.arc(90,970,250,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  for(let i=0;i<25;i++) {const x=65+(i*173)%950,y=240+(i*127)%870;ctx.fillStyle=i%2?'#91CDD0':'#D8BD75';ctx.globalAlpha=.55;ctx.save();ctx.translate(x,y);ctx.rotate(i);ctx.fillRect(-4,-8,8,16);ctx.restore();}ctx.globalAlpha=1;
  ctx.fillStyle='#22697720';ctx.beginPath();ctx.ellipse(540,1153,230,27,0,0,Math.PI*2);ctx.fill();
}
async function exportBackdrop(ctx,color) {
  exportBackground(ctx);
  const background=await loadLayer(FIXED_LAYERS.background,color);
  if(background.source==='png')ctx.drawImage(background.image,0,0,WIDTH,HEIGHT);
  ctx.save();ctx.shadowColor='#1e493b66';ctx.shadowBlur=22;ctx.fillStyle='#244d3930';ctx.beginPath();ctx.ellipse(540,1094,174,17,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
function text(ctx,str,x,y,maxWidth,font,color) {
  ctx.save();ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,x,y,maxWidth);ctx.restore();
}
function exportFrame(ctx,name) {
  // A soft light veil keeps the event copy legible against detailed forest leaves.
  const header=ctx.createLinearGradient(0,0,0,245);header.addColorStop(0,'#fffef3ed');header.addColorStop(.65,'#fffef3c9');header.addColorStop(1,'#fffef300');ctx.fillStyle=header;ctx.fillRect(0,0,WIDTH,245);
  ctx.strokeStyle=APP_CONFIG.brand.teal;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(30,30,1020,1290,34);ctx.stroke();
  text(ctx,'أهلًا بأحلى البدايات',540,89,920,'800 51px Tajawal','#493279');
  text(ctx,APP_CONFIG.eventTitle,540,149,940,'500 31px Tajawal','#746286');
  const footer=ctx.createLinearGradient(52,1194,1028,1302);footer.addColorStop(0,APP_CONFIG.brand.purple);footer.addColorStop(.65,'#4D3B98');footer.addColorStop(1,'#7449BC');ctx.fillStyle=footer;ctx.beginPath();ctx.roundRect(52,1194,976,108,22);ctx.fill();
  ctx.fillStyle='#F5FEF9';ctx.beginPath();ctx.roundRect(895,1207,81,81,15);ctx.fill();brandMark(ctx,901,1213,69,69);
  ctx.save();ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='700 33px Tajawal';ctx.fillStyle='#FFFDF3';ctx.fillText('Kernel Crew',871,1231);ctx.font='400 23px Tajawal';ctx.direction='rtl';ctx.fillText('رفاقك في المغامرة الجامعية',871,1270);ctx.restore();
  text(ctx,'ذكرى من أول الحكاية',282,1250,375,'700 30px Tajawal','#A5F6F7');
  if(name) {ctx.fillStyle='#FFFEF4';ctx.beginPath();ctx.roundRect(320,1100,440,68,25);ctx.fill();text(ctx,name,540,1136,400,'700 35px Tajawal','#493279');}
}
export async function render(target,state,{exporting=false,name=''}={}) {
  const color=EYE_COLORS.find(c=>c.id===state.eyeColor)?.value||EYE_COLORS[0].value;
  if(usesIllustrated()) {
    try {
      const ctx=target.getContext('2d');ctx.clearRect(0,0,WIDTH,HEIGHT);
      if(exporting)await exportBackdrop(ctx,color);
      const snapshot=illustrated.full(state,exporting);
      ctx.save();if(exporting){ctx.translate(124,160);ctx.scale(.77,.77);}ctx.drawImage(snapshot,0,0,WIDTH,HEIGHT);ctx.restore();
      if(exporting){const frame=await loadLayer(FIXED_LAYERS.exportFrame,color);if(frame.source==='png')ctx.drawImage(frame.image,0,0,WIDTH,HEIGHT);else exportFrame(ctx,name);}
      return;
    }catch(error){illustratedFailed=true;console.warn('Illustrated render failed; using SVG fallback.',error);}
  }
  const layerRequests=LAYER_ORDER.flatMap(category=>category==='accessories'?orderedAccessories(state.accessories).map(id=>({category,id})):[{category,id:state[category]}]);
  const layers=await Promise.all(layerRequests.map(async ({category,id})=>{
    if(['background','exportFrame'].includes(category)&&!exporting) return null;
    if(['backHair','frontHair'].includes(category)&&state.character!=='smurfette') return null;
    const item=getItem(category,id);
    return item?{category,item,...await loadLayer(item,color,false,{female:state.character==='smurfette',hairColor:state.hairColor})}:null;
  }));
  const ctx=target.getContext('2d');ctx.clearRect(0,0,WIDTH,HEIGHT);
  if(exporting) await exportBackdrop(ctx,color);
  for(const layer of layers) {
    if(!layer) continue;
    const {category,image,source}=layer;
    if(category==='background')continue;
    if(category==='exportFrame') {
      if(source==='png') ctx.drawImage(image,0,0,WIDTH,HEIGHT); else exportFrame(ctx,name);
      continue;
    }
    ctx.save();
    if(exporting&&category!=='background'){ctx.translate(65,100);ctx.scale(.88,.88);}
    ctx.drawImage(image,0,0,WIDTH,HEIGHT);
    if(category==='tops'&&state.tops==='top_kernel_hoodie'&&source==='svg') hoodieMark(ctx);
    ctx.restore();
  }
}
export async function thumbnail(item,state) {
  const canvas=document.createElement('canvas');canvas.width=280;canvas.height=180;
  if(usesIllustrated()) {
    try {const image=illustrated.thumb(item,state);if(image){const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,280,180);return canvas;}}
    catch(error){console.warn('Illustrated thumbnail fallback',error);}
  }
  const scratch=document.createElement('canvas');scratch.width=WIDTH;scratch.height=HEIGHT;
  if(item.category==='character') await render(scratch,{...DEFAULT_STATE,character:item.id,tops:'top_kernel_hoodie'});
  else {
    const ctx=scratch.getContext('2d');
    const color=EYE_COLORS.find(c=>c.id===state.eyeColor)?.value;
    if(['eyes','mouth'].includes(item.category)||item.id==='top_classic') {
      const base=await loadLayer(FIXED_LAYERS.baseBody);ctx.drawImage(base.image,0,0);
    }
    if(item.id==='acc_none') {
      const c=canvas.getContext('2d');c.strokeStyle='#AEBBAD';c.lineWidth=3;c.beginPath();c.arc(140,88,27,0,Math.PI*2);c.moveTo(121,107);c.lineTo(159,69);c.stroke();return canvas;
    }
    const {image,source}=await loadLayer(item,color,true,{female:state.character==='smurfette',hairColor:state.hairColor});ctx.drawImage(image,0,0);
    if(item.id==='top_kernel_hoodie'&&source==='svg') hoodieMark(ctx);
  }
  const [x,y,w,h]=item.crop;const ctx=canvas.getContext('2d');const ratio=Math.min(250/w,160/h),dw=w*ratio,dh=h*ratio;
  ctx.drawImage(scratch,x,y,w,h,(280-dw)/2,(180-dh)/2,dw,dh);return canvas;
}
export async function exportImage(state,name) {
  const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
  await render(canvas,state,{exporting:true,name});
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('تعذّر إنشاء الصورة.')),'image/jpeg',APP_CONFIG.jpegQuality));
  return {canvas,blob};
}
