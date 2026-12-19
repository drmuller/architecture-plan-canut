import {createPartDieu} from './part-dieu.js?v=c515787553ab';
import * as THREE from './vendor/three.module.js';
import {LYON} from './lyon-data.js?v=c515787553ab';

// +Z faces the street. Panorama columns run from +Z towards +X.
const scale=8192/(2*Math.PI);
export function skylineLight([x,y,z]){
 const n=LYON.horizon.length;
 const column=Math.floor(n*(1+Math.atan2(x,z)/(2*Math.PI)))%n;
 const height=LYON.horizon[column]/scale;
 return THREE.MathUtils.smoothstep(y/Math.max(.0001,Math.hypot(x,z))-height,-.005,.005);
}

function mapUV(x,z){
 const angle=Math.PI/90,c=Math.cos(angle),s=Math.sin(angle);
 x-=13.18;z-=9.30;
 return [.5+(x*c-z*s)/340,.5-(x*s+z*c)/340];
}

function roadsAndRoofs(){
 const positions=[],uv=[],indices=[];
 function add(x,y,z){positions.push(x,y,z);uv.push(...mapUV(x,z));}
 for(let i=0;i<LYON.terrain.length;i++){
  const column=i%101,row=Math.floor(i/101);
  add(10+(column-50)*3,LYON.terrain[i]/10,7+(row-50)*3);
  if(column&&row)indices.push(i-102,i-1,i,i-102,i,i-101);
 }
 for(const [,top,rings] of LYON.blocks){
  const paths=rings.map(r=>r.map(([x,z])=>new THREE.Vector2(x,-z)));
  const start=positions.length/3;
  const triangles=THREE.ShapeUtils.triangulateShape(paths[0],paths.slice(1));
  for(const path of paths)for(const p of path)add(p.x,top,-p.y);
  for(const [a,b,c] of triangles)indices.push(start+a,start+b,start+c);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 return geometry;
}

// Batch the walls into two draws. Bay spacing and lit rooms are illustrative.
function facades(tall){
 const positions=[],uv=[],indices=[],colors=[];
 const shades=['#eee5d3','#e6ceaf','#f1e4dc','#ded6c9','#f6efdb'];
 for(const [i,[base,top,rings]] of LYON.blocks.entries()){
  if((top-base>30)!==tall)continue;
  const shade=new THREE.Color(tall?'#f6f5f0':shades[i%shades.length]);
  const floors=Math.max(1,Math.round((top-base)/(tall?2.85:3.7)));
  for(const ring of rings)for(let j=0;j<ring.length;j++){
   const [x,z]=ring[j],[a,b]=ring[(j+1)%ring.length],length=Math.hypot(a-x,b-z);
   const start=positions.length/3,bays=Math.max(1,Math.round(length/2.7));
   const low=base-3;
   positions.push(x,low,z,a,low,b,a,top,b,x,top,z);
   const v=-3*floors/(top-base);
   uv.push(0,v,bays,v,bays,floors,0,floors);
   for(let k=0;k<4;k++)colors.push(shade.r,shade.g,shade.b);
   indices.push(start,start+1,start+2,start,start+2,start+3);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 return geometry;
}

function panorama(){
 const positions=[],uv=[],indices=[];
 for(let i=0;i<=512;i++){
  const theta=i*Math.PI/256,x=138*Math.sin(theta),z=138*Math.cos(theta);
  positions.push(x,138*340/scale,z,x,-138*460/scale,z);
  uv.push(i/512,1,i/512,0);
  const a=i*2;
  if(i)indices.push(a-2,a-1,a,a,a-1,a+1);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return geometry;
}

export function createCity(materials,invalidate){
 const group=new THREE.Group(),loader=new THREE.TextureLoader();
 function texture(source){
  const map=loader.load(source,()=>invalidate());
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
 }
 const ground=new THREE.Mesh(roadsAndRoofs(),new THREE.MeshStandardMaterial({
  map:texture(LYON.aerial),side:THREE.DoubleSide,roughness:1
 }));
 ground.castShadow=ground.receiveShadow=true;
 const neighbourhood=new THREE.Group();
 group.add(neighbourhood);
 neighbourhood.add(ground);
 for(const [i,material] of materials.entries()){
  const mesh=new THREE.Mesh(facades(i===1),material);
  mesh.castShadow=mesh.receiveShadow=true;
  neighbourhood.add(mesh);
 }
 const sky=new THREE.Mesh(panorama(),new THREE.MeshBasicMaterial({
  map:texture(LYON.skyline),side:THREE.DoubleSide,alphaTest:.35,fog:false
 }));
 sky.userData.noAO=true;
 group.add(sky);
 const towers=createPartDieu();
 group.add(towers.group);
 const tint=new THREE.Color();
 const lights=new THREE.Mesh(sky.geometry,new THREE.MeshBasicMaterial({
  map:texture(LYON.lights),side:THREE.BackSide,transparent:true,depthWrite:false,
  blending:THREE.AdditiveBlending,fog:false
 }));
 group.add(lights);
 function update(camera,light,sink=0){
  // Lower the streets with the adjoining blocks while the apartment opens.
  neighbourhood.position.y=-55*sink;
  neighbourhood.scale.y=1-.99*sink;
  sky.position.copy(camera.position);
  lights.position.copy(camera.position);lights.scale.setScalar(.999);
  lights.visible=light.lamps>.01;
  lights.material.opacity=light.lamps;
  towers.update(camera.position,light);
  tint.setRGB(...light.sunColor);
  sky.material.color.setRGB(.7,.82,1).lerp(tint,.55).multiplyScalar(light.ambient**1.6*1.35);
  for(const material of materials)material.emissiveIntensity=light.lamps*.85;
 }
 return {group,update};
}
