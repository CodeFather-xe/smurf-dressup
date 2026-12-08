// Compress only the painted nose and blend smoothly back into the cheeks.
// The original artwork stays intact; expressions are composed afterwards.
export const NOSE_SCALE = .9;
export function softenNose(image, {x, y, rx, ry}) {
  const {data,width,height}=image,source=new Uint8ClampedArray(data),reach=1.8;
  const strength=(1/NOSE_SCALE-1)/(1-(NOSE_SCALE/reach)**2)**2;
  for(let py=Math.max(0,Math.floor(y-ry*reach));py<Math.min(height,Math.ceil(y+ry*reach));py++){
    for(let px=Math.max(0,Math.floor(x-rx*reach));px<Math.min(width,Math.ceil(x+rx*reach));px++){
      const radius=((px-x)/rx)**2+((py-y)/ry)**2;
      if(radius>=reach*reach)continue;
      const factor=1+strength*(1-radius/(reach*reach))**2;
      const sx=x+(px-x)*factor,sy=y+(py-y)*factor;
      const left=Math.floor(sx),top=Math.floor(sy),fx=sx-left,fy=sy-top;
      if(left<0||top<0||left+1>=width||top+1>=height)continue;
      const out=(py*width+px)*4,a=(top*width+left)*4,b=a+4,c=a+width*4,d=c+4;
      for(let channel=0;channel<4;channel++){
        data[out+channel]=Math.round((source[a+channel]*(1-fx)+source[b+channel]*fx)*(1-fy)+(source[c+channel]*(1-fx)+source[d+channel]*fx)*fy);
      }
    }
  }
  return image;
}
