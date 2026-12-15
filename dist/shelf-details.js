import * as THREE from './vendor/three.module.js';

// Bake the small fittings into one draw call per shelf, keeping the rows
// independent so each can disappear with its supporting board in cutaway.
const detailMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.79,side:THREE.DoubleSide});
function details(){
 const positions=[],normals=[],colors=[];
 function add(geo,color,x,y,z,rz=0,ry=0){
  geo.rotateZ(rz).rotateY(ry).translate(x,y,z);
  const c=new THREE.Color(color),{position:p,normal:n}=geo.attributes;
  for(let i=0;i<(geo.index?.count??p.count);i++){
   const j=geo.index?geo.index.getX(i):i;
   positions.push(p.getX(j),p.getY(j),p.getZ(j));
   normals.push(n.getX(j),n.getY(j),n.getZ(j));
   colors.push(c.r,c.g,c.b);
  }
  geo.dispose();
 }
 function block(x,y,z,w,h,d,c,angle=0){add(new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,0,angle);}
 function rod(a,b,r,c){
  const v=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const geo=new THREE.CylinderGeometry(r,r,v.length(),7);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));
  add(geo,c,mid.x,mid.y,mid.z);
 }
 function bake(){
  const g=new THREE.BufferGeometry();
  for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors}))g.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
  const mesh=new THREE.Mesh(g,detailMaterial);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
 }
 return {add,block,rod,bake};
}
const V=(...xyz)=>new THREE.Vector3(...xyz);
export function dressBookcase(group,centre,front,width){
 const palette=['#28484b','#cca15f','#ba6647','#ebdfc6','#4a596f','#853f39','#91a08e','#d1b99a','#343239','#d9d4c2'];
 let seed=812;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(const [row,y] of [.965,1.385,1.785,2.185].entries()){
  const {add,block,rod,bake}=details();
  function books(x,span,offset){
   let i=0;
   while(span>.026){
    const w=Math.min(span,.019+random()*.029),h=.176+random()*.094+(i%6===0?.033:0);
    const d=.131+random()*.036,z=-.008-random()*.022;
    const c=palette[(offset+i*3+Math.floor(random()*2))%palette.length];
    const ink=['#f0d7a1','#493529','#e9dfc7','#714735','#eed39b','#ecd8b7','#273d37','#654135','#d8b274','#373a3f'][palette.indexOf(c)];
    const mid=x+w/2;
    block(mid,.003,z-d/2,w-.005,h-.006,d-.004,'#e1d5bc');
    for(const side of [-1,1])block(mid+side*(w-.003)/2,0,z-d/2,.003,h,d,c);
    block(mid,0,z,w,h,.006,c);
    for(const dy of [.018,h-.022,h-.031])block(mid,dy,z+.0034,w*.78,.002,.001,ink);
    for(let k=0;k<4;k++)block(mid,h*.68-k*.006,z+.0035,w*(.3+random()*.44),.003,.001,ink);
    x+=w+.002;span-=w+.002;i++;
   }
  }
  function stack(x,count){
   let base=0;
   for(let i=0;i<count;i++){
    const c=palette[(row+3*i)%10],w=.262-.014*i,h=.024+random()*.014;
    const a=(random()-.5)*.15;
    block(x,base+.002,-.098,w-.006,h-.004,.15,'#eddfc7',a);
    for(const dy of [0,h-.002])block(x,base+dy,-.098,w,.002,.157,c,a);
    block(x,base,-.17,w,h,.006,c,a);
    base+=h;
   }
   return base;
  }
  function plant(x,base,size,pot){
   const z=-.106,soil=base+size*.088;
   add(new THREE.CylinderGeometry(.065*size,.047*size,.09*size,28),pot,x,base+.045*size,z);
   add(new THREE.CylinderGeometry(.068*size,.068*size,.012*size,28),pot,x,soil-.006*size,z);
   add(new THREE.CylinderGeometry(.061*size,.061*size,.004,28),'#392b22',x,soil,z);
   for(let i=0;i<18;i++){
    const a=i*2.4,r=size*(.035+.077*i/18),h=size*(.165-.12*i/18+random()*.03);
    const end=V(x+Math.cos(a)*r,soil+h,z+Math.sin(a)*r*.34);
    rod(V(x,soil,z),end,.0018*size,'#47623b');
    const leaf=new THREE.SphereGeometry(1,10,6);
    const blade=[[.022,.053],[.035,.035],[.013,.071],[.03,.042]][row];
    leaf.scale(blade[0]*size,blade[1]*size,.006*size);
    add(leaf,(row%2?['#598573','#86a35d','#416554','#99ab81']:['#365f41','#6a8742','#28513c','#91a453'])[i%4],end.x,end.y,end.z,-.26-i*.077,-a);
   }
  }
  const left=-width/2+.033,right=width/2-.033;
  if(row===0){books(left,.51,1);stack(-.175,4);plant(.176,0,1.06,'#b06043');books(.345,right-.345,6);}
  if(row===1){plant(left+.168,0,1.08,'#ded1b2');books(left+.33,-left-.37,5);books(.04,.31,0);stack(right-.2,5);}
  if(row===2){stack(left+.185,4);books(-.405,.376,2);books(.035,.38,4);plant(right-.185,0,.98,'#417072');}
  if(row===3){books(left,.29,8);plant(-.246,stack(-.246,2),.73,'#ce835a');stack(.195,3);books(.395,right-.395,3);}
  const mesh=bake();
  mesh.geometry.computeBoundingBox();
  const bounds=mesh.geometry.boundingBox,mid=(bounds.min.y+bounds.max.y)/2;
  mesh.geometry.translate(0,-mid,0);
  mesh.position.set(centre,y+mid,front);
  mesh.name='Books and plants '+(row+1);
  group.add(mesh);
 }
}

// Local +Z points out of the side unit. The front opening faces office left.
export function officeAccessories(){
 const {block,rod,add,bake}=details();
 for(const x of [-.128,.128]){
  block(x,.088,0,.241,.205,.157,'#b99973');
  block(x,.088,0,.243,.082,.159,'#75503b');
  block(x,.242,.08,.062,.015,.003,'#563c30');
  for(let i=0;i<14;i++)block(x,.18+i*.008,.079,.24,.0016,.002,'#d7bc93');
 }
 for(const [x,y,w,c] of [[-.12,1.667,.266,'#63594f'],[-.12,1.757,.266,'#7c7568'],[.139,1.667,.221,'#a1937e'],[.095,1.899,.31,'#c29b73'],[-.12,2.131,.232,'#52483f'],[.122,2.131,.23,'#a76d55']]){
  block(x,y,0,w,.085,.157,c);
  block(x,y+.075,0,w+.006,.016,.163,c);
  block(x,y+.033,.08,.052,.022,.004,'#ddcba9');
 }
 const brass='#ad8960';
 rod(V(0,1.47,0),V(0,1.65,0),.006,brass);
 for(const s of [-1,1])rod(V(0,1.51,0),V(.203*s,1.412,0),.012,'#49362c');
 // Folded coat and a quilted gilet on the central hanger.
 for(let i=0;i<10;i++)block((i-4.5)*.037,.526+.008*Math.cos(i),-.03,.038,.86,.06+.016*Math.cos(i*2),'#695144');
 for(const s of [-1,1]){
  // Quilting drawn across a continuous shell with curved armholes.
  const shell=new THREE.SphereGeometry(1,32,90);
  const pos=shell.attributes.position;
  for(let j=0;j<pos.count;j++){
   const t=(pos.getY(j)+1)/2;
   const width=.218-.069*THREE.MathUtils.smoothstep(t,.66,.94);
   const taper=Math.min(1,Math.sqrt(Math.min(t,1-t)*80));
   const phi=Math.atan2(pos.getZ(j),pos.getX(j));
   const rounded=v=>Math.sign(v)*Math.pow(Math.abs(v),.36);
   const quilt=.5-.5*Math.cos(t*18*Math.PI);
   pos.setXYZ(j,s*(width/2+.002)+rounded(Math.cos(phi))*(width/2-.003+.003*quilt)*taper,
    .82+t*.62,.026+rounded(Math.sin(phi))*(.044+.011*quilt)*taper);
  }
  shell.computeVertexNormals();
  add(shell,'#ac5b32',0,0,0);
  block(s*.075,1.417,.025,.113,.063,.078,'#944522');
  rod(V(s*.159,.957,.079),V(s*.119,.874,.079),.004,'#703819');
 }
 rod(V(0,.824,.074),V(0,1.43,.074),.004,brass);
 return bake();
}
