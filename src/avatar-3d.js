// Offline, local 3D wardrobe. One WebGL context; renders only after a user action.
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { SoftwareRenderer } from './software-renderer.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const materials=new Map();
function mat(color,roughness=.65){const key=color+':'+roughness;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness:0}));return materials.get(key);}
const skin=mat('#269FE3',.47),skinLight=mat('#36ACEC',.47),white=mat('#FFFDF7',.74),dark=mat('#123845',.8),gold=mat('#F6C847',.53),hairShade=mat('#DEA526',.62);
const sphereGeometry=new THREE.SphereGeometry(1,40,28);
function ell(group,material,position,scale,rotation){const mesh=new THREE.Mesh(sphereGeometry,material);mesh.position.set(...position);mesh.scale.set(...scale);if(rotation)mesh.rotation.set(...rotation);group.add(mesh);return mesh;}
function line(group,points,material,radius=.025){const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(18,points.length*9),radius,8,false),material);group.add(mesh);return mesh;}
function segment(group,a,b,r1,r2,material){const start=V(...a),end=V(...b),delta=end.clone().sub(start);const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,delta.length(),24),material);m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());group.add(m);ell(group,material,a,[r1,r1,r1]);ell(group,material,b,[r2,r2,r2]);return m;}
function lathe(group,profile,material,zScale=1,thetaStart=0,thetaLength=Math.PI*2){const geom=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48,thetaStart,thetaLength);const mesh=new THREE.Mesh(geom,material);mesh.scale.z=zScale;group.add(mesh);return mesh;}
function loop(group,rx,rz,y,material,radius=.025,z=0){const pts=Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return [Math.sin(a)*rx,y,Math.cos(a)*rz+z];});return line(group,pts,material,radius);}
function patch(group,shape,material,position,scale=[1,1,1]){const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,32),material);mesh.position.set(...position);mesh.scale.set(...scale);group.add(mesh);return mesh;}
function roundedBox(group,w,h,d,r,material,position){const shape=new THREE.Shape();const x=-w/2,y=-h/2;shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:Math.min(r/3,.025),bevelThickness:.018,bevelSegments:3,steps:1});const m=new THREE.Mesh(g,material);m.position.set(...position);group.add(m);return m;}
function swept(group,points,radii,material,depth=1){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));const rings=64,sides=40,pos=[],indices=[],uv=[];
  for(let i=0;i<=rings;i++){
    const t=i/rings,c=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
    const u=new THREE.Vector3().crossVectors(tangent,V(0,0,1)).normalize(),v=new THREE.Vector3().crossVectors(u,tangent).normalize();
    const q=t*(radii.length-1),j=Math.min(Math.floor(q),radii.length-2),f=q-j,r=radii[j]*(1-f)+radii[j+1]*f;
    for(let k=0;k<=sides;k++){const a=k/sides*Math.PI*2,p=c.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r*depth);pos.push(p.x,p.y,p.z);uv.push(k/sides,t);if(i<rings&&k<sides){const n=i*(sides+1)+k;indices.push(n,n+sides+1,n+1,n+1,n+sides+1,n+sides+2);}}
  }
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals();const mesh=new THREE.Mesh(geom,material);mesh.material.side=THREE.DoubleSide;group.add(mesh);return mesh;
}
const group=()=>new THREE.Group();
const arm={left:[[.48,2.30,0],[.77,1.98,.02],[.99,1.55,.16]],right:[[-.48,2.30,0],[-.77,1.98,.02],[-.99,1.55,.16]]};
function hand(parent,s){
  ell(parent,skin,[s*1.02,1.40,.19],[.21,.24,.17],[0,0,s*.20]);
  for(let i=0;i<3;i++)ell(parent,skin,[s*(.90+i*.115),1.23+i*.026,.24],[.073,.14,.092],[0,0,-s*.14]);
  ell(parent,skin,[s*.85,1.44,.29],[.105,.15,.105],[0,0,-s*.55]);
  for(let i=0;i<2;i++)line(parent,[[s*(.956+i*.10),1.23,.321],[s*(.95+i*.10),1.30,.34]],mat('#2080BF'),.008);
}
function baseBody(){
  const root=group(),torso=group(),upperArms=group(),forearms=group(),lower=group(),head=group();
  ell(torso,skin,[0,1.95,0],[.62,.73,.43]);ell(root,skin,[0,2.61,.02],[.30,.30,.29]);
  for(const pts of Object.values(arm)){segment(upperArms,pts[0],pts[1],.225,.175,skin);segment(forearms,pts[1],pts[2],.176,.145,skin);}
  hand(root,1);hand(root,-1);
  ell(lower,skin,[0,1.25,0],[.57,.39,.39]);for(const s of [-1,1])ell(lower,skin,[s*.29,.76,0],[.235,.47,.26]);
  ell(root,skin,[.58,1.10,-.29],[.17,.17,.20]);
  // Broad cheeks, low projecting nose, adjoining eyes and a short neck make the classic silhouette.
  ell(head,skin,[0,3.43,.015],[.79,.75,.63]);
  ell(head,skin,[0,3.13,.39],[.66,.40,.39]);
  ell(head,skinLight,[0,3.07,.49],[.55,.27,.30]);
  for(const s of [-1,1]){ell(head,skin,[s*.77,3.43,-.035],[.22,.30,.17],[0,0,s*-.13]);ell(head,mat('#2384BF'),[s*.83,3.43,.106],[.105,.19,.034],[0,0,s*-.13]);ell(head,skin,[s*.84,3.43,.134],[.065,.12,.020]);}
  ell(head,skinLight,[0,3.37,.91],[.32,.245,.30]);
  root.add(torso,upperArms,forearms,lower,head);return {root,torso,upperArms,forearms,lower,head};
}
function implicitGeometry(field,bounds,steps){
 const [x0,y0,z0,x1,y1,z1]=bounds,[nx,ny,nz]=steps,dx=(x1-x0)/nx,dy=(y1-y0)/ny,dz=(z1-z0)/nz;
 const corners=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
 const positions=[],normals=[];
 const normalAt=p=>{const e=.001;return V(field(p.x+e,p.y,p.z)-field(p.x-e,p.y,p.z),field(p.x,p.y+e,p.z)-field(p.x,p.y-e,p.z),field(p.x,p.y,p.z+e)-field(p.x,p.y,p.z-e)).normalize();};
 const triangle=(a,b,c)=>{const n=normalAt(a.clone().add(b).add(c).multiplyScalar(1/3));if(b.clone().sub(a).cross(c.clone().sub(a)).dot(n)<0)[b,c]=[c,b];for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);const n=normalAt(p);normals.push(n.x,n.y,n.z);}};
 for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
  const ps=corners.map(([a,b,c])=>V(x0+(ix+a)*dx,y0+(iy+b)*dy,z0+(iz+c)*dz)),fs=ps.map(p=>field(p.x,p.y,p.z));if(fs.every(f=>f>0)||fs.every(f=>f<0))continue;
  for(const tet of tets){const hits=[];for(const [e0,e1]of edges){const a=tet[e0],b=tet[e1];if((fs[a]<0)===(fs[b]<0))continue;hits.push(ps[a].clone().lerp(ps[b],fs[a]/(fs[a]-fs[b])));}
   if(hits.length===3)triangle(...hits);else if(hits.length===4){const center=hits.reduce((sum,p)=>sum.add(p),V(0,0,0)).multiplyScalar(.25),n=normalAt(center),u=hits[0].clone().sub(center).normalize(),v=n.clone().cross(u);hits.sort((a,b)=>Math.atan2(a.clone().sub(center).dot(v),a.clone().sub(center).dot(u))-Math.atan2(b.clone().sub(center).dot(v),b.clone().sub(center).dot(u)));triangle(hits[0],hits[1],hits[2]);triangle(hits[0],hits[2],hits[3]);}
  }
 }
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geom.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));return geom;
}
function hat(){const root=group();
 const sd=(x,y,z,cx,cy,cz,rx,ry,rz)=>(Math.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2)-1)*Math.min(rx,ry,rz);
 const join=(a,b)=>{const k=.20,t=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-t*t*k*.25;};
 const field=(x,y,z)=>Math.max(3.995-y,join(sd(x,y,z,-.10,4.34,-.06,.74,.58,.62),join(sd(x,y,z,-.03,4.82,.0,.47,.30,.42),join(sd(x,y,z,.38,4.85,.10,.46,.25,.36),sd(x,y,z,.62,4.63,.25,.23,.27,.24)))));
 root.add(new THREE.Mesh(implicitGeometry(field,[-.90,3.97,-.74,.97,5.24,.71],[44,36,34]),white));
 lathe(root,[[.76,3.98],[.80,4.00],[.82,4.055],[.80,4.13],[.76,4.15]],mat('#F7F7EF'),.81);
 loop(root,.79,.64,4.008,mat('#E3E6DE'),.012,-.015);return root;
}
function hair(){const back=group(),front=group();
  for(const s of [-1,1]){
    swept(back,[[s*.55,3.96,-.29],[s*.75,3.60,-.35],[s*.76,3.05,-.35],[s*.87,2.52,-.30],[s*.92,2.03,-.17],[s*.76,1.96,-.16]],[.30,.31,.28,.28,.20,.008],gold,.6);
    for(let i=0;i<3;i++)line(back,[[s*(.55+i*.075),3.75,-.12],[s*(.66+i*.075),3.23,-.15],[s*(.74+i*.075),2.7,-.1],[s*(.80+i*.06),2.13,-.01]],hairShade,.012);
  }
  ell(back,gold,[0,3.4,-.49],[.76,.70,.25]);
  // Side-swept fringe stays above both eye sockets and below the cap's rim.
  swept(front,[[.55,3.99,.44],[.29,3.97,.59],[-.03,3.91,.65],[-.34,3.89,.59],[-.58,3.83,.46],[-.65,3.66,.38]],[.18,.19,.17,.14,.09,.006],gold,.46);
  swept(front,[[.59,3.98,.38],[.66,3.84,.38],[.67,3.65,.34]],[.13,.11,.005],gold,.5);
  line(front,[[.48,4.035,.52],[.20,4.00,.68],[-.1,3.96,.70],[-.42,3.94,.56]],hairShade,.012);
  return {back,front};
}
function sleeves(parent,color,long=true){for(const pts of Object.values(arm)){segment(parent,pts[0],pts[1],.27,.217,color);if(long){segment(parent,pts[1],pts[2],.217,.18,color);const d=V(...pts[2]).sub(V(...pts[1])).normalize();const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.186,.186,.11,24),color);cuff.position.copy(V(...pts[2]));cuff.quaternion.setFromUnitVectors(V(0,1,0),d);parent.add(cuff);}}}
function shirtShell(parent,color){lathe(parent,[[0,1.23],[.43,1.23],[.60,1.27],[.67,1.48],[.675,1.79],[.63,2.12],[.51,2.38],[.32,2.53],[.28,2.54]],color,.75);}
function planeTexture(parent,texture,x,y,z,w,h){const m=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
function textTexture(value,color='#FFFAEB',font='bold 135px Georgia'){const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,256,128,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function teeTexture(){const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.strokeStyle='#FFF2D7';ctx.lineWidth=24;ctx.lineCap='round';for(const y of [100,155]){ctx.beginPath();ctx.moveTo(75,y+15);ctx.quadraticCurveTo(255,y-80,437,y+15);ctx.stroke();}const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;}
function tops(logo){const all={top_classic:group()};
  for(const id of ['top_kernel_hoodie','top_uni_hoodie','top_varsity','top_tee','top_vest']){
    const root=group();const color=mat(id==='top_kernel_hoodie'?'#EAE3D0':id==='top_uni_hoodie'?'#779A82':id==='top_varsity'?'#8C3F48':id==='top_tee'?'#DBA658':'#AC8458');
    if(id==='top_vest'){
      // Open vest: deliberate exposed front; all closed tops use a complete shell.
      lathe(root,[[.45,1.28],[.66,1.38],[.67,1.85],[.58,2.22],[.37,2.49]],color,.79,.38,Math.PI*2-.76);
      for(const s of [-1,1]){ell(root,color,[s*.43,2.13,.23],[.17,.39,.22],[0,0,s*-.18]);roundedBox(root,.24,.20,.025,.03,mat('#C7A77D'),[s*.44,1.73,.45]);}
    }else{
      shirtShell(root,color);sleeves(root,id==='top_varsity'?mat('#EAE0C8'):color,id!=='top_tee');
      loop(root,.285,.225,2.525,mat(id==='top_uni_hoodie'?'#577961':'#C9C1AB'),.038);
      if(id.includes('hoodie')){
        ell(root,color,[0,2.43,-.25],[.44,.25,.28]);
        roundedBox(root,.64,.22,.035,.07,mat(id==='top_kernel_hoodie'?'#D4CCB7':'#678A72'),[0,1.55,.477]);
        for(const s of [-1,1]){line(root,[[s*.19,2.50,.20],[s*.23,2.30,.39],[s*.22,2.19,.47]],white,.013);ell(root,white,[s*.22,2.18,.47],[.020,.035,.020]);}
        if(id==='top_kernel_hoodie')planeTexture(root,logo,0,2.04,.486,.36,.36);
        else planeTexture(root,textTexture('UNI'),0,2.035,.49,.63,.32);
      }
      if(id==='top_varsity'){
        line(root,[[0,2.52,.25],[0,2.35,.37],[0,2.05,.482],[0,1.75,.52],[0,1.29,.47]],mat('#E5D4AF'),.027);
        for(const y of [2.22,1.96,1.70,1.44])ell(root,mat('#CBB994'),[.055,y,y<1.6?.48:.515],[.025,.025,.012]);
        planeTexture(root,textTexture('K'),-.31,2.08,.45,.24,.26);
      }
      if(id==='top_tee')planeTexture(root,teeTexture(),0,2.03,.49,.48,.23);
    }
    all[id]=root;
  }return all;
}
function shoes(root,color=white){for(const s of [-1,1]){ell(root,color,[s*.36,.285,.22],[.34,.245,.58],[0,s*-.16,0]);ell(root,color,[s*.36,.43,-.025],[.235,.20,.29]);}}
// Smoothly fuse the hips and short legs, avoiding the stacked-sphere/underwear seam.
let pantsGeometry;
function smoothPants(root,material){
 if(!pantsGeometry){
  const sd=(x,y,z,cx,cy,rx,ry,rz)=>{const a=x-cx,b=y-cy;return (Math.sqrt(a*a/(rx*rx)+b*b/(ry*ry)+z*z/(rz*rz))-1)*Math.min(rx,ry,rz);};
  const join=(a,b,k=.12)=>{const t=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-t*t*k*.25;};
  const field=(x,y,z)=>join(sd(x,y,z,0,1.27,.57,.31,.39),join(sd(x,y,z,-.29,.84,.25,.48,.28),sd(x,y,z,.29,.84,.25,.48,.28)));
  const nx=38,ny=36,nz=28,x0=-.68,y0=.32,z0=-.48,dx=1.36/nx,dy=1.32/ny,dz=.96/nz;
  const corners=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const positions=[],normals=[];
  const normalAt=p=>{const e=.001;return V(field(p.x+e,p.y,p.z)-field(p.x-e,p.y,p.z),field(p.x,p.y+e,p.z)-field(p.x,p.y-e,p.z),field(p.x,p.y,p.z+e)-field(p.x,p.y,p.z-e)).normalize();};
  const triangle=(a,b,c)=>{const n=normalAt(a.clone().add(b).add(c).multiplyScalar(1/3)),cross=b.clone().sub(a).cross(c.clone().sub(a));if(cross.dot(n)<0)[b,c]=[c,b];for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);const normal=normalAt(p);normals.push(normal.x,normal.y,normal.z);}};
  for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++){
   const ps=corners.map(([a,b,c])=>V(x0+(ix+a)*dx,y0+(iy+b)*dy,z0+(iz+c)*dz)),fs=ps.map(p=>field(p.x,p.y,p.z));
   if(fs.every(f=>f>0)||fs.every(f=>f<0))continue;
   for(const tet of tets){const hits=[];for(const [e0,e1]of edges){const a=tet[e0],b=tet[e1];if((fs[a]<0)===(fs[b]<0))continue;hits.push(ps[a].clone().lerp(ps[b],fs[a]/(fs[a]-fs[b])));}
    if(hits.length===3)triangle(...hits);else if(hits.length===4){const center=hits.reduce((sum,p)=>sum.add(p),V(0,0,0)).multiplyScalar(.25),n=normalAt(center),u=hits[0].clone().sub(center).normalize(),v=n.clone().cross(u);hits.sort((a,b)=>Math.atan2(a.clone().sub(center).dot(v),a.clone().sub(center).dot(u))-Math.atan2(b.clone().sub(center).dot(v),b.clone().sub(center).dot(u)));triangle(hits[0],hits[1],hits[2]);triangle(hits[0],hits[2],hits[3]);}
   }
  }
  pantsGeometry=new THREE.BufferGeometry();pantsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));pantsGeometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 }
 const mesh=new THREE.Mesh(pantsGeometry,material);root.add(mesh);
}
function bottoms(){const all={};
 for(const id of ['bottom_white','bottom_jeans','bottom_sweats','bottom_skirt','bottom_shorts']){
  const root=group(),color=mat(id==='bottom_white'?'#FCFCF4':id==='bottom_jeans'?'#426D9A':id==='bottom_sweats'?'#677A77':id==='bottom_skirt'?'#DA92A0':'#C6B490');
  if(id==='bottom_skirt'){
    for(const s of [-1,1])ell(root,skin,[s*.29,.78,0],[.235,.47,.26]);
    lathe(root,[[.57,1.52],[.58,1.46],[.68,1.23],[.77,.92],[.75,.89]],color,.71);
    for(let i=0;i<7;i++){const a=-1.2+i*.4;line(root,[[Math.sin(a)*.58,1.44,Math.cos(a)*.42],[Math.sin(a)*.74,.92,Math.cos(a)*.54]],mat('#C37A8B'),.012);}
  }else{
    if(id==='bottom_shorts'){ell(root,color,[0,1.21,0],[.60,.37,.42]);for(const s of [-1,1]){ell(root,skin,[s*.29,.72,0],[.23,.43,.26]);ell(root,color,[s*.29,1.01,.01],[.285,.37,.31]);}}
    else smoothPants(root,color);
    if(id==='bottom_jeans'){line(root,[[0,1.49,.32],[0,1.24,.42],[0,1.02,.33]],mat('#AAC1CE'),.012);for(const s of [-1,1])line(root,[[s*.23,1.48,.34],[s*.30,1.31,.38],[s*.49,1.35,.27]],mat('#8CA8BE'),.012);}
    if(id==='bottom_sweats')for(const s of [-1,1])line(root,[[s*.08,1.48,.38],[s*.09,1.34,.44],[s*.11,1.26,.43]],white,.015);
  }
  loop(root,.555,.385,1.49,color,.035);shoes(root,id==='bottom_skirt'?mat('#FFF3E6'):white);all[id]=root;
 }return all;
}
const irisMaterial=mat('#258AC4',.28);
function eyes(){const all={};
 for(let index=0;index<6;index++){
  const root=group();
  for(const s of [-1,1]){
   const x=s*.257;
   if(index===4||(index===3&&s===-1)){
    line(root,[[x-.19,3.57,.66],[x-.11,3.65,.735],[x,3.68,.75],[x+.11,3.65,.735],[x+.19,3.57,.66]],dark,.025);
   }else{
    const y=index===5?3.65:3.645;
    ell(root,white,[x,y,.565],[index===5?.27:.25,index===5?.35:.33,.15],[0,s*.11,0]);
    ell(root,irisMaterial,[x+.035,y-.01,.711],[index===5?.095:.105,index===5?.13:.145,.035]);
    ell(root,dark,[x+.044,y-.012,.741],[.050,.091,.017]);
    ell(root,mat('#FFFFFF',.2),[x+.020,y+.041,.759],[.028,.037,.009]);
    ell(root,mat('#FFFFFF',.2),[x+.068,y-.045,.759],[.012,.015,.005]);
    if(index===2)ell(root,skin,[x,3.83,.66],[.26,.18,.14]);
   }
   const browY=index===1?4.025:index===5?4.045:3.99;
   line(root,[[x-.15,browY-.025,.52],[x-.02,browY+.025,.57],[x+.12,browY,.54]],mat('#156DAA'),.021);
  }
  all[`eyes_${index}`]=root;
 }return all;
}
function eyelashes(){const root=group();for(const s of [-1,1])for(let i=0;i<3;i++)line(root,[[s*(.40+i*.035),3.84-i*.035,.64],[s*(.48+i*.042),3.93-i*.04,.65]],dark,.014);return root;}
function mouth(){const all={};
 for(let i=0;i<6;i++){
  const root=group();
  if([0,2,4].includes(i)){
   const points=i===4?[[-.36,3.01,.70],[-.18,2.955,.78],[.06,2.97,.80],[.26,3.04,.745],[.39,3.13,.66]]:[[-.39,3.10,.66],[-.23,2.98,.765],[0,2.94,.80],[.23,2.98,.765],[.39,3.10,.66]];
   if(i===2)points.forEach(p=>p[1]+=.035);
   line(root,points,mat('#155B82'),i===0?.022:.017);
   for(const s of [-1,1])line(root,[[s*.40,3.08,.66],[s*.40,3.135,.65],[s*.35,3.15,.68]],mat('#1B80B4'),.011);
  }else if(i===3){
   ell(root,mat('#244D63'),[0,2.985,.80],[.095,.125,.012]);ell(root,mat('#CA6C7C'),[0,2.93,.815],[.056,.035,.006]);
  }else{
   const shape=new THREE.Shape();shape.moveTo(-.32,.08);shape.quadraticCurveTo(0,-.01,.32,.08);shape.quadraticCurveTo(.24,-.18,0,-.19);shape.quadraticCurveTo(-.24,-.18,-.32,.08);
   patch(root,shape,mat('#194B63'),[0,3.03,.805]);
   const teeth=new THREE.Shape();teeth.moveTo(-.292,.065);teeth.quadraticCurveTo(0,-.018,.292,.065);teeth.lineTo(.245,-.003);teeth.quadraticCurveTo(0,-.07,-.245,-.003);teeth.closePath();patch(root,teeth,white,[0,3.03,.815]);
   if(i===1)ell(root,mat('#E48396'),[0,2.885,.819],[.125,.035,.008]);
  }
  all[`mouth_${i}`]=root;
 }return all;
}
function ellipseXY(root,cx,cy,z,rx,ry,material,r=.02){return line(root,Array.from({length:41},(_,i)=>{const a=i/40*Math.PI*2;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,z];}),material,r);}
function accessories(){const all={acc_none:group()};
 for(const id of ['acc_glasses','acc_sunglasses']){
  const root=group(),frame=mat('#3B3D36',.35);
  for(const s of [-1,1]){
   ellipseXY(root,s*.28,3.65,.825,.265,.295,frame,.026);
   line(root,[[s*.54,3.73,.81],[s*.75,3.73,.55],[s*.87,3.66,.12]],frame,.022);
   if(id==='acc_sunglasses')ell(root,mat('#183946',.2),[s*.28,3.65,.82],[.244,.273,.022]);
  }
  line(root,[[-.025,3.72,.85],[0,3.74,.95],[.025,3.72,.85]],frame,.025);all[id]=root;
 }
 const beard=group();const beardShape=lathe(beard,[[0,2.27],[.10,2.34],[.23,2.48],[.37,2.72],[.47,2.97],[.41,3.14],[.26,3.18]],white,.57);beardShape.position.z=.50;
 for(const s of [-1,1]){ell(beard,white,[s*.43,3.05,.55],[.16,.20,.13],[0,0,s*-.3]);ell(beard,white,[s*.17,3.15,.78],[.20,.065,.075],[0,0,-s*.12]);}
 all.acc_beard=beard;
 const phones=group();const band=mat('#263D4D'),pads=mat('#E0B76C');
 line(phones,[[-.99,3.36,-.02],[-1.02,3.96,-.05],[-.69,4.45,-.07],[0,4.58,-.08],[.69,4.45,-.07],[1.02,3.96,-.05],[.99,3.36,-.02]],band,.075);
 for(const s of [-1,1]){ell(phones,band,[s*1.00,3.45,.02],[.13,.29,.23]);ell(phones,pads,[s*1.10,3.45,.04],[.045,.22,.16]);}all.acc_headphones=phones;
 const coffee=group();const cupMat=mat('#FBEDCE');lathe(coffee,[[0,0],[.115,0],[.15,.37],[.15,.40],[.13,.41]],cupMat);
 lathe(coffee,[[.126,.13],[.137,.14],[.145,.28],[.134,.29]],mat('#A98762'));
 const top=new THREE.Mesh(new THREE.CylinderGeometry(.152,.152,.04,40),mat('#3F2F24'));top.position.y=.405;coffee.add(top);
 loop(coffee,.16,.16,.425,mat('#7B644A'),.023);coffee.position.set(1.0,1.29,.47);all.acc_coffee=coffee;
 const notebook=group();roundedBox(notebook,.37,.57,.07,.025,mat('#548F80'),[.89,1.34,.39]);roundedBox(notebook,.32,.52,.035,.01,mat('#F4E9CE'),[.89,1.36,.47]);roundedBox(notebook,.37,.57,.02,.015,mat('#548F80'),[.89,1.34,.515]);
 for(let i=0;i<5;i++)line(notebook,[[.73,1.42+i*.08,.55],[.70,1.42+i*.08,.54],[.70,1.42+i*.08,.42],[.74,1.42+i*.08,.41]],mat('#D1B479'),.012);
 line(notebook,[[.81,1.72,.55],[.99,1.72,.55]],mat('#E5D7A9'),.012);all.acc_notebook=notebook;
 return all;
}
let engine;
export async function initAvatar3D(logoImage,backend='AUTO'){if(engine)return engine;
 const canvas=document.createElement('canvas');
 let renderer;
 try{if(backend==='CANVAS')throw new Error('Canvas selected');renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'});}
 catch{renderer=new SoftwareRenderer(document.createElement('canvas'));}
 const renderCanvas=renderer.domElement;
 renderer.setPixelRatio(1);renderer.setSize(1080,1350,false);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#E5F8FF','#A69476',2.15));
 const key=new THREE.DirectionalLight('#FFF5E4',3.4);key.position.set(-4,7,7);scene.add(key);
 const fill=new THREE.DirectionalLight('#CEEFFF',1.8);fill.position.set(5,3,5);scene.add(fill);
 const rim=new THREE.DirectionalLight('#FFFFFF',2.8);rim.position.set(2,5,-5);scene.add(rim);
 const camera=new THREE.OrthographicCamera(-2.1,2.1,2.625,-2.625,.1,100);camera.position.set(4.4,2.63,18);camera.lookAt(0,2.00,0);
 const logo=new THREE.Texture(logoImage);logo.needsUpdate=true;logo.colorSpace=THREE.SRGBColorSpace;logo.anisotropy=4;
 const base=baseBody(),hatGroup=hat(),hairGroups=hair(),topGroups=tops(logo),bottomGroups=bottoms(),eyeGroups=eyes(),mouthGroups=mouth(),accGroups=accessories(),lashes=eyelashes();
 const avatar=group();
 // The head occupies more than half the silhouette; keep the short, rounded Smurf body.
 base.root.remove(base.head);base.root.scale.y=.78;
 for(const object of [...Object.values(topGroups),...Object.values(bottomGroups)])object.scale.y=.78;
 for(const object of [base.head,hatGroup,hairGroups.back,hairGroups.front,lashes,...Object.values(eyeGroups),...Object.values(mouthGroups)])object.position.y=-.67;
 for(const [id,object]of Object.entries(accGroups)){if(['acc_coffee','acc_notebook'].includes(id))object.scale.y=.78;else object.position.y=-.67;}
 avatar.add(base.root,base.head,hatGroup,hairGroups.back,hairGroups.front,lashes,...Object.values(topGroups),...Object.values(bottomGroups),...Object.values(eyeGroups),...Object.values(mouthGroups),...Object.values(accGroups));
 scene.add(avatar);
 let lost=false;canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;});canvas.addEventListener('webglcontextrestored',()=>{lost=false;});
 function select(state){
   const classic=state.tops==='top_classic',vest=state.tops==='top_vest',short=state.tops==='top_tee';
   base.torso.visible=classic||vest;base.upperArms.visible=classic||vest;base.forearms.visible=classic||vest||short;base.lower.visible=false;
   hairGroups.back.visible=hairGroups.front.visible=lashes.visible=state.character==='smurfette';
   for(const [category,collection]of Object.entries({tops:topGroups,bottoms:bottomGroups,eyes:eyeGroups,mouth:mouthGroups,accessories:accGroups}))for(const [id,object]of Object.entries(collection))object.visible=state[category]===id;
   const colors={blue:'#258AC4',brown:'#72503D',green:'#4F9160',hazel:'#B58A37',gray:'#81909E'};irisMaterial.color.set(colors[state.eyeColor]||colors.blue);
 }
 function snapshot(w,h,cam=camera){if(lost)throw new Error('WebGL context lost');renderer.setSize(w,h,false);renderer.render(scene,cam);const out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').drawImage(renderCanvas,0,0);return out;}
 function full(state,exporting=false){select(state);avatar.visible=true;const w=renderer.isSoftwareRenderer&&!exporting?720:1080;return snapshot(w,w*1.25);}
 function thumb(item,state){
   if(item.category==='character')return full({...state,character:item.id,tops:'top_kernel_hoodie',bottoms:'bottom_white',accessories:'acc_none'});
   select(state);avatar.visible=false;const display=group();scene.add(display);
   let focus;
   const add=source=>{const c=source.clone(true);if(source===base.torso||source===base.upperArms)c.scale.y*=.78;c.visible=true;c.traverse(n=>{if(n!==c)n.visible=true;});display.add(c);return c;};
   if(item.category==='tops'){
     if(item.id==='top_classic'){add(base.torso);add(base.upperArms);focus=display;}
     else {add(topGroups[item.id]);focus=display;}
   }else if(item.category==='bottoms'){add(bottomGroups[item.id]);focus=display;}
   else if(item.category==='accessories'){
     if(item.id==='acc_none'){scene.remove(display);avatar.visible=true;return null;}
     add(accGroups[item.id]);focus=display;
   }else if(item.category==='eyes'){add(base.head);const eye=add(eyeGroups[item.id]);focus=eye;}
   else if(item.category==='mouth'){add(base.head);const mouth=add(mouthGroups[item.id]);focus=mouth;}
   const box=new THREE.Box3().setFromObject(focus),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
   const aspect=280/180;let height=Math.max(size.y,size.x/aspect)*1.35;
   if(item.category==='eyes')height=1.05;if(item.category==='mouth')height=.73;
   const cam=new THREE.OrthographicCamera(-height*aspect/2,height*aspect/2,height/2,-height/2,.1,100);
   const dir=item.category==='eyes'||item.category==='mouth'?V(.10,.04,1):V(.28,.14,1);cam.position.copy(center.clone().addScaledVector(dir,12));cam.lookAt(center);
   try{return snapshot(280,180,cam);}finally{scene.remove(display);avatar.visible=true;}
 }
 engine={full,thumb,renderer,select};
 select({character:'smurf',tops:'top_classic',bottoms:'bottom_white',eyes:'eyes_0',mouth:'mouth_0',accessories:'acc_none',eyeColor:'blue'});
 renderer.compile(scene,camera);return engine;
}
