// Intersect the horizontal optical axis with the nearest wall face.
// Use the solid bay containing the hit so the image never spans a window or door.
export function projectionTarget(position,angle,walls){
 const dx=Math.sin(angle),dz=Math.cos(angle);
 let distance=Infinity,hit=null;
 for(const wall of walls){
  if(!wall.thick||wall.isFurniture||wall.h<2)continue;
  const [x,z]=wall.a,ux=wall.b[0]-x,uz=wall.b[1]-z;
  const det=dx*uz-dz*ux;
  if(Math.abs(det)<1e-8)continue;
  const length=Math.hypot(ux,uz),side=Math.sign(det),offset=side*(wall.thick/2+.006);
  const ax=x-offset*uz/length-position.x,az=z+offset*ux/length-position.z;
  const t=(ax*uz-az*ux)/det;
  const u=(ax*dz-az*dx)/det;
  if(t<=0||t>=distance||u<0||u>1)continue;
  distance=t;
  hit={wall,u,length,side,offset};
 }
 if(!hit)return null;
 const {wall,u,length,side,offset}=hit;
 let left=0,right=length;
 for(const opening of wall.openings){
  const end=opening.at+opening.width;
  if(end<=u*length)left=Math.max(left,end);
  else if(opening.at>=u*length)right=Math.min(right,opening.at);
  else return null;
 }
 const center=u*length;
 const width=Math.min(2*(Math.min(center-left,right-center)-.06),distance/1.2,2.54);
 if(width<.2)return null;
 return {wall,side,offset,center,width,distance};
}

// Tabletop heights are derived from the furniture, so saved layouts need only
// the existing horizontal coordinates. Avoid counting decorations as the top.
const supports=new Set(['oak-table','oak-side','oak-console','cupboard-low','desk','desk-wall',
 'drawer-unit','chest-storklinta','tikamoon-magda','vintage-sideboard','coffee-table',
 'side-table-lamp','dining-table','worktop']);
// Devices whose whole base must rest on the support: half width and half depth.
const bases={turntable:[.21,.18],toaster:[.15,.085]};
export const tabletopDevice=id=>id==='projector'||id in bases;
export function tabletopSupport(objects,bounds,point,ray=null,device='projector',angle=0){
 let best=null;
 for(const root of objects){
  const f=root.userData.furniture,id=f.of||f.id;
  if(f.removed||!supports.has(id))continue;
  const box=bounds(root);
  const height=root.userData.projectorTop??(id==='vintage-sideboard' ? .741 : box.max.y);
  if(best&&height<=best.height)continue;
  let x=point.x,z=point.z;
  if(ray){
   if(ray.direction.y>=-1e-6)continue;
   const t=(height-ray.origin.y)/ray.direction.y;
   if(t<0)continue;
   x=ray.origin.x+t*ray.direction.x;
   z=ray.origin.z+t*ray.direction.z;
  }
  const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
  const u=(x-root.position.x)*c-(z-root.position.z)*s;
  const v=(x-root.position.x)*s+(z-root.position.z)*c;
  if(bases[device]){
   const [halfWidth,halfDepth]=bases[device];
   if(id==='side-table-lamp'||u<box.min.x||u>box.max.x||v<box.min.z||v>box.max.z)continue;
   // Fit the rotated base on the support. Snap to centre on shallow buffets.
   const a=angle-root.rotation.y,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a));
   const w=halfWidth*ca+halfDepth*sa,d=halfWidth*sa+halfDepth*ca;
   const left=box.min.x+w,right=box.max.x-w,back=box.min.z+d,front=box.max.z-d;
   if(left>right+.00001||back>front+.00001)continue;
   const px=Math.max(left,Math.min(right,u));
   let pz=Math.max(back,Math.min(front,v));
   if(id==='dining-table'&&Math.abs(px)<w+.09&&Math.abs(pz)<d+.09)pz=(pz<0?-1:1)*(d+.09);
   if(id==='coffee-table'&&!f.of)pz=Math.min(pz,.09-d);
   if(pz<back-.00001||pz>front+.00001)continue;
   best={root,height,x:root.position.x+px*c+pz*s,z:root.position.z-px*s+pz*c};
   continue;
  }
  // Leave the entire circular foot on the top, including on rotated pieces.
  const margin=.048;
  if(u<box.min.x+margin||u>box.max.x-margin||v<box.min.z+margin||v>box.max.z-margin)continue;
  if(id==='side-table-lamp'&&Math.hypot(u,v)>.177)continue;
  // Nudge a drop away from the vase, books or lamp instead of burying the base.
  let shift=0;
  if((id==='side-table-lamp'||id==='dining-table')&&Math.hypot(u,v)<.16)shift=(u<0?-.165:.165)-u;
  if(id==='coffee-table'&&!f.of&&Math.abs(u+.04)<.18&&Math.abs(v-.2)<.15)shift=.15-u;
  x+=shift*c;
  z-=shift*s;
  if(id==='coffee-table'&&Math.abs(v)>box.max.z-.09)continue;
  best={root,height,x,z};
 }
 return best;
}
