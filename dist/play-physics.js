import * as THREE from './vendor/three.module.js';
// Contact for the walking figure. Every solid in the model is reduced to an upright box
// (centre, half sizes, heading, bottom and top); the figure is a circle on the plan that
// is pushed out of any box standing in its way, and steps onto anything low.
const corner=new THREE.Vector3(),centre=new THREE.Vector3(),axis=new THREE.Vector3();
// The upright box of one mesh, from its geometry bounds and world matrix.
export function footprintOf(mesh){
const geometry=mesh.isInstancedMesh?mesh:mesh.geometry;if(!geometry.boundingBox)geometry.computeBoundingBox();const b=geometry.boundingBox,m=mesh.matrixWorld,e=m.elements;
let y0=Infinity,y1=-Infinity,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){corner.set(x,y,z).applyMatrix4(m);y0=Math.min(y0,corner.y);y1=Math.max(y1,corner.y);x0=Math.min(x0,corner.x);x1=Math.max(x1,corner.x);z0=Math.min(z0,corner.z);z1=Math.max(z1,corner.z);}
// Upright meshes keep their own heading; tilted ones fall back to their world bounds.
const sy=Math.hypot(e[4],e[5],e[6]);
if(sy>0&&Math.abs(e[5]/sy)>.995){const sx=Math.hypot(e[0],e[2]),sz=Math.hypot(e[8],e[10]);b.getCenter(centre).applyMatrix4(m);
return {x:centre.x,z:centre.z,hx:(b.max.x-b.min.x)/2*sx,hz:(b.max.z-b.min.z)/2*sz,cos:e[0]/(sx||1),sin:e[2]/(sx||1),y0,y1,r:Math.hypot((b.max.x-b.min.x)/2*sx,(b.max.z-b.min.z)/2*sz)};}
return {x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,cos:1,sin:0,y0,y1,r:Math.hypot((x1-x0)/2,(z1-z0)/2)};
}
// Sort boxes into what blocks a body (anything between shin and shoulder height) and what
// is low enough to step on. Heights are measured from the floor the figure stands on.
export function sortBoxes(boxes,{step=.26,shoulder=1.45}={}){
const blocking=[],low=[];for(const box of boxes){if(box.hx<1e-4&&box.hz<1e-4)continue;if(box.y1<=step){if(box.y1>.03)low.push(box);}else if(box.y0<shoulder){
// Below hip height a body can turn sideways and squeeze past: such pieces hold it 7 cm closer.
if(box.y1<1.0&&box.pad===undefined)box.pad=-.07;blocking.push(box);}}return {blocking,low};
}
// Push a circle out of every box it overlaps. Returns the corrected position and whether
// anything was touched. A few passes settle corners where two boxes meet.
export function resolveCircle(x,z,radius,boxes,passes=4){
let touched=false;
for(let pass=0;pass<passes;pass++){let moved=false;
for(const b of boxes){const reach=radius+(b.pad||0),dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>b.r+reach||Math.abs(dz)>b.r+reach)continue;
// Into the box's own frame: u runs along its width, v along its depth.
const u=dx*b.cos+dz*b.sin,v=-dx*b.sin+dz*b.cos,cu=Math.max(-b.hx,Math.min(b.hx,u)),cv=Math.max(-b.hz,Math.min(b.hz,v));let pu=u-cu,pv=v-cv;const distance=Math.hypot(pu,pv);
if(distance>=reach)continue;let push;
if(distance>1e-7){push=(reach-distance)/distance;pu*=push;pv*=push;}
// The centre is inside the box: leave by the nearest face.
else{const left=b.hx-Math.abs(u),front=b.hz-Math.abs(v);if(left<front){pu=(u<0?-1:1)*(left+reach);pv=0;}else{pu=0;pv=(v<0?-1:1)*(front+reach);}}
x+=pu*b.cos-pv*b.sin;z+=pu*b.sin+pv*b.cos;moved=touched=true;}
if(!moved)break;}
return {x,z,touched};
}
// How far a circle reaches into the boxes it overlaps (0 when it is free).
export function overlap(x,z,radius,boxes){let worst=0;
for(const b of boxes){const reach=radius+(b.pad||0),dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>b.r+reach||Math.abs(dz)>b.r+reach)continue;const u=dx*b.cos+dz*b.sin,v=-dx*b.sin+dz*b.cos,pu=u-Math.max(-b.hx,Math.min(b.hx,u)),pv=v-Math.max(-b.hz,Math.min(b.hz,v)),d=Math.hypot(pu,pv);
const depth=d>1e-9?reach-d:reach+Math.min(b.hx-Math.abs(u),b.hz-Math.abs(v));if(depth>worst)worst=depth;}return worst;}
// The nearest place where a circle stands free, searching outwards in rings; preferred
// directions (radians, 0 along +z) are tried first in each ring. Null if none within reach.
export function freeSpot(x,z,radius,boxes,{reach=1.6,step=.05,prefer=null}={}){
if(overlap(x,z,radius,boxes)<1e-4)return {x,z};
for(let d=step;d<=reach+1e-9;d+=step){const count=Math.max(8,Math.round(2*Math.PI*d/step)),start=prefer??0;
for(let k=0;k<count;k++){const i=k%2?Math.ceil(k/2):-Math.ceil(k/2),a=start+i*2*Math.PI/count,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;if(overlap(px,pz,radius,boxes)<1e-4)return {x:px,z:pz};}}
return null;}
// Height of the floor under a point: the top of the highest low box that contains it.
export function floorHeight(x,z,low,margin=.05){
let height=0;for(const b of low){const dx=x-b.x,dz=z-b.z,u=dx*b.cos+dz*b.sin,v=-dx*b.sin+dz*b.cos;if(Math.abs(u)<=b.hx+margin&&Math.abs(v)<=b.hz+margin)height=Math.max(height,b.y1);}return height;
}
// Shortest way to turn from one heading to another, in radians.
export function turnToward(from,to,maxStep){const d=Math.atan2(Math.sin(to-from),Math.cos(to-from));return from+Math.max(-maxStep,Math.min(maxStep,d));}
// Where the third-person camera sits: behind and above the figure, at a distance.
export function chaseCamera(target,yaw,pitch,distance){axis.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));return {x:target.x+axis.x*distance,y:target.y+axis.y*distance,z:target.z+axis.z*distance};}

// ---- Third-person camera helpers (plan coordinates x, z).
export function insidePolygon(x,z,polygon){let inside=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [xi,zi]=polygon[i],[xj,zj]=polygon[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;}return inside;}
// Inside, with a margin all round.
export function wellInside(x,z,polygon,margin){return [[0,0],[margin,0],[-margin,0],[0,margin],[0,-margin]].every(([dx,dz])=>insidePolygon(x+dx,z+dz,polygon));}
// How far along the line from a point inside to a wanted camera position the camera may go
// and stay within the outline (0-1). The outer walls stop the camera; inner ones are hidden.
export function reachInside(from,to,polygon,margin=.22,steps=40){if(!wellInside(from.x,from.z,polygon,margin))return 1;let best=0;
for(let i=1;i<=steps;i++){const t=i/steps;if(!wellInside(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t,polygon,margin))break;best=t;}return best;}
export function distanceToSegment(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/l)):0;return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz);}
export function segmentsCross(a,b,c,d){const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;}

// Work from the uncut solids so lowering a wall cannot clear its own sight test.
// Leave openings empty and ignore trim, glazing and thin handles.
export function wallSightBoxes(w,height,includeSkin=false){
 // Cabinets are enclosed volumes even when the panels are only 18 mm thick.
 if(w.isFurniture){
  const bounds=new THREE.Box3().setFromObject(w.g);
  bounds.min.y=0;
  bounds.max.y=height;
  return [bounds];
 }
 const boxes=[];
 for(const part of w.parts){
  const {mesh}=part;
  if(mesh.material.transparent||mesh.geometry.type==='PlaneGeometry')continue;
  const {width,depth}=mesh.geometry.parameters;
  if(mesh.geometry.type==='BoxGeometry'&&((!includeSkin&&Math.min(width,depth)<.045)||part.height<.06))continue;
  const box=new THREE.Box3().setFromObject(mesh);
  const delta=height-w.h;
  box.min.y=part.bottom+(part.topAnchored?delta:0);
  box.max.y=part.top+(part.followsCeiling?delta:0);
  boxes.push(box);
 }
 return boxes;
}

const sightRay=new THREE.Ray(),intersection=new THREE.Vector3();
// A covered head and torso or a camera inside a solid requires immediate clearance.
// A single obscured point must persist before we lower anything.
export function sightLevel(boxes,lens,head,torso){
 let mask=0;
 for(const box of boxes){
  if(box.containsPoint(lens))return 2;
  for(let i=0;i<2;i++){
   const point=i?torso:head;
   sightRay.set(lens,intersection.subVectors(point,lens).normalize());
   if(sightRay.intersectBox(box,intersection)&&lens.distanceTo(intersection)<lens.distanceTo(point)-.12)mask|=1<<i;
  }
  if(mask===3)return 2;
 }
 return mask?1:0;
}
export function needsClearance(state,level,now){
 if(level){
  state.since??=now;
  if(level===2||now-state.since>=110||now<state.until)state.until=now+260;
 }else state.since=null;
 return now<state.until;
}

// Shorten the boom before cutting scenery. In very tight spaces keep enough
// distance for a third-person view and let the sight test clear that obstruction.
export function limitBoom(origin,lens,sections){
 const length=origin.distanceTo(lens);
 if(length<1.25)return;
 sightRay.set(origin,intersection.subVectors(lens,origin).normalize());
 let allowed=length;
 for(const {boxes} of sections)for(const box of boxes){
  if(!sightRay.intersectBox(box,intersection))continue;
  const distance=origin.distanceTo(intersection)-.16;
  if(distance>=1.15)allowed=Math.min(allowed,distance);
 }
 if(allowed<length)sightRay.at(allowed,lens);
}

// Both pointer and stick deltas use positive values for right and down.
export function turnPlayCamera(play,right,down){
 const direction=play.pov?-1:1;
 play.yaw-=right;
 play.pitch=THREE.MathUtils.clamp(play.pitch+direction*down,play.pov?-1.35:-.15,1.35);
}

// Radial dead zone preserves diagonal direction and removes stick drift.
export function gameStick(x=0,y=0){
 const r=Math.hypot(x,y);
 if(r<=.16)return {x:0,y:0};
 const scale=Math.min(1,(r-.16)/.84)/r;
 return {x:x*scale,y:y*scale};
}

export function walkVector(yaw,right,forward){
 const r=Math.hypot(right,forward),s=Math.sin(yaw),c=Math.cos(yaw);
 return {amount:Math.min(1,r),x:(s*forward-c*right)/(r||1),z:(c*forward+s*right)/(r||1)};
}

// Prefer what is ahead, then use vertical aim to distinguish a chair from the table.
export function actionScore(origin,target,yaw,pitch,reach,barriers){
 const delta=target.clone().sub(origin),distance=Math.hypot(delta.x,delta.z);
 if(distance>reach)return Infinity;
 const facing=(delta.x*Math.sin(yaw)+delta.z*Math.cos(yaw))/(distance||1);
 if(distance>.15&&facing<.28)return Infinity;
 const length=delta.length();
 const ray=new THREE.Ray(origin,delta.normalize()),hit=new THREE.Vector3();
 for(const box of barriers){
  if(ray.intersectBox(box,hit)&&hit.distanceTo(origin)<length-.04)return Infinity;
 }
 return 1-facing+.42*Math.abs(Math.atan2(origin.y-target.y,distance)-pitch)+.22*distance;
}

// Camera-only volumes. Keep the collision and interaction bounds unchanged.
export function cutawayBoxes(w,height){
 const boxes=wallSightBoxes(w,height,w.lowBox&&w.thick<.045);
 if(!w.lowBox)return boxes;
 if(w.bookcase){
  // Ignore grazing the top or either end. Keep the full shelf depth.
  for(const box of boxes){
   box.min.x+=.12;box.max.x-=.12;box.max.y-=.14;
  }
 }else{
  // Allow for the width of the focal area and the edge of the low ceiling.
  for(const box of boxes)box.expandByVector(new THREE.Vector3(.16,.22,.16));
 }
 return boxes;
}
