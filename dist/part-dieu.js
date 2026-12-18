import * as THREE from './vendor/three.module.js';
import {FLOOR_ALTITUDE} from './lyon-data.js?v=2b991af16ba0';

// East and south offsets from SITE in metres, then roof altitude (NGF).
// IGN LiDAR HD for the older towers, MNS for To-Lyon. Incity's mast
// extends another 30 m above the surveyed roof.
export const LANDMARKS=[
 ['Incity',1086,1538,334,32,42],
 ['Le Crayon',1298,1794,332,44,44],
 ['Oxygène',1559,1659,284,42,32],
 ['Tour Silex²',1452,2048,279,34,32],
 ['To-Lyon',1700,2010,338,51,40]
];
export function landmarkPosition(east,south,altitude){
 const a=Math.PI/90,c=Math.cos(a),s=Math.sin(a);
 return [13.18+east*c+south*s,altitude-FLOOR_ALTITUDE,9.3-east*s+south*c];
}

function curtainWall(name,width,height){
 const clay=name==='Le Crayon',dark=name==='To-Lyon';
 const columns=Math.round(width/(clay?1.95:1.55)),rows=Math.round(height/3.6);
 const canvas=document.createElement('canvas'),lit=document.createElement('canvas');
 canvas.width=lit.width=columns*8;
 canvas.height=lit.height=rows*12;
 const paint=canvas.getContext('2d'),glow=lit.getContext('2d');
 paint.fillStyle=clay?'#c27954':dark?'#465461':'#b8ced7';
 paint.fillRect(0,0,canvas.width,canvas.height);
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
  const n=(x*173+y*283+x*y*71)%103;
  paint.fillStyle=clay?'#514947':dark?'#293846':n<50?'#648197':'#7190a4';
  const w=clay?4:7,h=clay?8:10;
  paint.fillRect(x*8+1,y*12+1,w,h);
  if(n<15){
   glow.fillStyle=n<8?'#ffe6b0':'#edb877';
   glow.fillRect(x*8+1,y*12+1,w,h);
  }
 }
 const map=new THREE.CanvasTexture(canvas),emissiveMap=new THREE.CanvasTexture(lit);
 map.colorSpace=emissiveMap.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map,emissiveMap,emissive:0xffffff,roughness:.45});
}

export function createPartDieu(){
 const group=new THREE.Group(),layers=[];
 const steel=new THREE.MeshStandardMaterial({color:'#d7dce0',roughness:.5});
 const glass=new THREE.MeshStandardMaterial({color:'#577184',roughness:.3});
 for(const [name,east,south,roof,w,d] of LANDMARKS){
  const origin=new THREE.Vector3(...landmarkPosition(east,south,168));
  const tower=new THREE.Group();
  tower.name=name;
  group.add(tower);
  const height=roof-168,clay=name==='Le Crayon',body=height-(clay?23:0);
  const facade=curtainWall(name,clay?Math.PI*w:w,body);
  function add(shape,material,y,x=0,z=0){
   const mesh=new THREE.Mesh(shape,material);
   mesh.position.set(x,y,z);
   tower.add(mesh);
   return mesh;
  }
  if(clay){
   add(new THREE.CylinderGeometry(w/2,w/2,body,64),facade,body/2);
   add(new THREE.CylinderGeometry(w/2+.1,w/2+.1,2,64),glass,body-1);
   add(new THREE.ConeGeometry(w/2,23,48),glass,body+11.5);
  }else{
   tower.rotation.y=name==='Incity'? .05 : -.105;
   const shape=new THREE.BoxGeometry(w,body,d);
   // LiDAR shows Incity's crown rising roughly 20 m toward the south.
   if(name==='Incity'){
    const vertices=shape.attributes.position;
    for(let i=0;i<vertices.count;i++){
     if(vertices.getY(i)>0)vertices.setY(i,body/2-20*(.5-vertices.getZ(i)/d));
    }
    shape.computeVertexNormals();
   }
   add(shape,facade,body/2);
   if(name==='Incity'){
    add(new THREE.CylinderGeometry(.42,1.05,31,8),steel,height+14.5,0,d*.46);
    add(new THREE.BoxGeometry(3,body,2),steel,body/2-10,-w*.35,-d/2);
    add(new THREE.BoxGeometry(w,3,1),steel,height-1.5,0,d/2);
   }
   if(name==='Tour Silex²')add(new THREE.BoxGeometry(3,body,3),steel,body/2,w/2,-d/2);
  }
  // Compress distance and size equally, behind the panorama's depth mask.
  // Updating the offset with the eye retains the original angular parallax.
  const scale=(142+origin.length()*.008)/origin.length();
  tower.scale.setScalar(scale);
  layers.push({tower,origin,scale,facade});
 }
 function update(eye,light){
  for(const {tower,origin,scale,facade} of layers){
   tower.position.lerpVectors(eye,origin,scale);
   facade.emissiveIntensity=light.lamps*.85;
  }
 }
 return {group,update};
}
