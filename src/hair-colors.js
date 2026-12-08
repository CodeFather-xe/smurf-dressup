import { HAIR_COLORS } from '../config/assets-config.js';

// Recolor the golden fibers of the original Smurfette sprite at runtime.
// Luminance keeps individual painted strands; alpha and non-hair pixels stay exact.
export function recolorHairPixels(data, width, id) {
  const color=HAIR_COLORS.find(x=>x.id===id);
  if(!color||id==='blonde')return data;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fibers=new Uint8Array(data.length/4);
  for(let n=270*width;n<fibers.length;n++){
    const i=n*4,r=data[i],g=data[i+1],b=data[i+2];
    fibers[n]=data[i+3]>0&&r>=g&&g>b&&(r-b)/Math.max(r,1)>.36&&(g-b)/Math.max(r-b,1)>.46?1:0;
  }
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3]||Math.floor(i/4/width)<270)continue;
    const r=data[i],g=data[i+1],b=data[i+2];
    if(r<g||g<=b)continue;
    const saturation=(r-b)/Math.max(r,1);
    const hue=(g-b)/Math.max(r-b,1);
    let blend=clamp((saturation-.23)/.13)*clamp((hue-.34)/.12);
    // Pale highlights surrounded by gold belong to the same strand. Tint them
    // too, without extending the hair selection onto the neighboring white cap.
    const n=i/4,x=n%width;
    if(saturation>.12&&hue>.46&&x>=4&&x<width-4){
      const left=fibers[n-1]||fibers[n-2]||fibers[n-3]||fibers[n-4];
      const right=fibers[n+1]||fibers[n+2]||fibers[n+3]||fibers[n+4];
      if(left&&right)blend=1;
    }
    if(!blend)continue;
    const luminance=.2126*r+.7152*g+.0722*b;
    const t=clamp((luminance-65)/185)*2;
    const part=Math.min(1,Math.floor(t)),f=t-part;
    for(let c=0;c<3;c++){
      const target=color.tones[part][c]*(1-f)+color.tones[part+1][c]*f;
      data[i+c]=Math.round(data[i+c]*(1-blend)+target*blend);
    }
  }
  return data;
}
