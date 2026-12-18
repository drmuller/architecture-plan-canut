// Intersect the horizontal optical axis with the nearest wall centreline.
// Use the solid bay containing the hit so the image never spans a window or door.
export function projectionTarget(position,angle,walls){
 const dx=Math.sin(angle),dz=Math.cos(angle);
 let distance=Infinity,hit=null;
 for(const wall of walls){
  if(!wall.thick||wall.isFurniture||wall.h<2)continue;
  const [x,z]=wall.a,ux=wall.b[0]-x,uz=wall.b[1]-z;
  const det=dx*uz-dz*ux;
  if(Math.abs(det)<1e-8)continue;
  const t=((x-position.x)*uz-(z-position.z)*ux)/det;
  const u=((x-position.x)*dz-(z-position.z)*dx)/det;
  if(t<=0||t>=distance||u<0||u>1)continue;
  distance=t;
  hit={wall,u,length:Math.hypot(ux,uz),side:Math.sign(det)};
 }
 if(!hit)return null;
 const {wall,u,length,side}=hit;
 let left=0,right=length;
 for(const opening of wall.openings){
  const end=opening.at+opening.width;
  if(end<=u*length)left=Math.max(left,end);
  else if(opening.at>=u*length)right=Math.min(right,opening.at);
  else return null;
 }
 const width=Math.min(right-left-.12,distance/1.2,2.54);
 if(width<.2)return null;
 return {wall,side,center:(left+right)/2,width,distance};
}
