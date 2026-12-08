// A small CPU triangle rasterizer for kiosks without WebGL. No animation loop.
// Uses the same geometry, camera, materials, depth test and textures as the GPU path.
import * as THREE from '../assets/vendor/three/three.module.min.js';
const texturePixels=new WeakMap();
function textureData(texture){
 const image=texture?.image;if(!image)return null;
 if(!texturePixels.has(image)){
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth||image.width;canvas.height=image.naturalHeight||image.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);texturePixels.set(image,ctx.getImageData(0,0,canvas.width,canvas.height));
 }return texturePixels.get(image);
}
function srgb(value){return value<=.0031308?value*12.92:1.055*Math.pow(value,1/2.4)-.055;}
export class SoftwareRenderer{
 constructor(canvas){this.domElement=canvas;this.width=1080;this.height=1350;this.isSoftwareRenderer=true;}
 setPixelRatio(){}setClearColor(){}compile(){}
 setSize(w,h){this.width=w;this.height=h;if(this.domElement.width!==w)this.domElement.width=w;if(this.domElement.height!==h)this.domElement.height=h;}
 render(scene,camera){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const w=this.width,h=this.height,ctx=this.domElement.getContext('2d'),frame=ctx.createImageData(w,h),rgba=frame.data;
  const depth=new Float32Array(w*h);depth.fill(Infinity);
  const pv=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const temp=new THREE.Vector3(),normal=new THREE.Vector3(),worldNormal=new THREE.Matrix3(),mvp=new THREE.Matrix4();
  const key=new THREE.Vector3(-4,7,7).normalize(),fill=new THREE.Vector3(5,3,5).normalize(),view=camera.position.clone().normalize();
  const half=key.clone().add(view).normalize();
  const meshes=[];scene.traverseVisible(object=>{if(object.isMesh&&object.material?.visible!==false)meshes.push(object);});
  for(const mesh of meshes){
   const geometry=mesh.geometry,position=geometry.attributes.position,normals=geometry.attributes.normal,uv=geometry.attributes.uv,index=geometry.index?.array;
   const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
   const tex=textureData(material.map),color=material.color||new THREE.Color('white');
   const base=[srgb(color.r)*255,srgb(color.g)*255,srgb(color.b)*255];
   mvp.multiplyMatrices(pv,mesh.matrixWorld);worldNormal.getNormalMatrix(mesh.matrixWorld);
   const count=position.count,screen=new Float32Array(count*3),shade=new Float32Array(count*3);
   for(let i=0;i<count;i++){
    temp.fromBufferAttribute(position,i).applyMatrix4(mvp);screen[i*3]=(temp.x*.5+.5)*w;screen[i*3+1]=(-temp.y*.5+.5)*h;screen[i*3+2]=temp.z;
    normal.fromBufferAttribute(normals,i).applyMatrix3(worldNormal).normalize();
    const diff=Math.max(0,normal.dot(key)),secondary=Math.max(0,normal.dot(fill));
    const light=material.isMeshBasicMaterial?1:.44+diff*.55+secondary*.18;
    const spec=material.isMeshBasicMaterial?0:Math.pow(Math.max(0,normal.dot(half)),30)*(1-(material.roughness??.65))*.25;
    shade[i*3]=base[0]*light+255*spec;shade[i*3+1]=base[1]*(light+.008)+255*spec;shade[i*3+2]=base[2]*(light+.02)+255*spec;
   }
   const total=index?index.length:count;
   for(let t=0;t<total;t+=3){
    const ia=index?index[t]:t,ib=index?index[t+1]:t+1,ic=index?index[t+2]:t+2;
    const a=ia*3,b=ib*3,c=ic*3,x0=screen[a],y0=screen[a+1],x1=screen[b],y1=screen[b+1],x2=screen[c],y2=screen[c+1];
    const area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(Math.abs(area)<.002)continue;
    // Orthographic front faces have negative screen-space area (screen Y points down).
    if(area>0&&material.side!==THREE.DoubleSide)continue;
    const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxX=Math.min(w-1,Math.ceil(Math.max(x0,x1,x2))),minY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxY=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2)));
    if(minX>maxX||minY>maxY)continue;
    const inv=1/area;
    const waX=(y1-y2)*inv,waY=(x2-x1)*inv,wbX=(y2-y0)*inv,wbY=(x0-x2)*inv;
    let rowA=((x1-(minX+.5))*(y2-(minY+.5))-(y1-(minY+.5))*(x2-(minX+.5)))*inv;
    let rowB=((x2-(minX+.5))*(y0-(minY+.5))-(y2-(minY+.5))*(x0-(minX+.5)))*inv;
    for(let y=minY;y<=maxY;y++){
     let wa=rowA,wb=rowB;
     for(let x=minX;x<=maxX;x++,wa+=waX,wb+=wbX){
      const wc=1-wa-wb;if(wa<-.0001||wb<-.0001||wc<-.0001)continue;
      const z=wa*screen[a+2]+wb*screen[b+2]+wc*screen[c+2],pixel=y*w+x;
      if(z<-1||z>1||z>depth[pixel]+.000001)continue;
      let r=wa*shade[a]+wb*shade[b]+wc*shade[c],g=wa*shade[a+1]+wb*shade[b+1]+wc*shade[c+1],bl=wa*shade[a+2]+wb*shade[b+2]+wc*shade[c+2],alpha=material.opacity??1;
      if(tex&&uv){
       const u=wa*uv.getX(ia)+wb*uv.getX(ib)+wc*uv.getX(ic),v=wa*uv.getY(ia)+wb*uv.getY(ib)+wc*uv.getY(ic);
       const tx=Math.max(0,Math.min(tex.width-1,Math.round(u*(tex.width-1)))),ty=Math.max(0,Math.min(tex.height-1,Math.round((material.map.flipY?1-v:v)*(tex.height-1))));
       const offset=(ty*tex.width+tx)*4;alpha*=tex.data[offset+3]/255;if(alpha<.02)continue;
       r*=tex.data[offset]/255;g*=tex.data[offset+1]/255;bl*=tex.data[offset+2]/255;
      }
      const p=pixel*4;
      if(alpha<.99){const old=rgba[p+3]/255,result=alpha+old*(1-alpha);rgba[p]=(r*alpha+rgba[p]*old*(1-alpha))/result;rgba[p+1]=(g*alpha+rgba[p+1]*old*(1-alpha))/result;rgba[p+2]=(bl*alpha+rgba[p+2]*old*(1-alpha))/result;rgba[p+3]=result*255;}
      else{rgba[p]=r;rgba[p+1]=g;rgba[p+2]=bl;rgba[p+3]=255;}
      if(material.depthWrite!==false)depth[pixel]=z;
     }
     rowA+=waY;rowB+=wbY;
    }
   }
  }
  ctx.putImageData(frame,0,0);
 }
}
