// The guided visit of the apartment, shot by shot. The Present button plays it live in the
// app; scripts/tour-video.cjs films the same shots into an MP4.
// Cameras and people are in metres, x from the west wall, z from the north wall, y up;
// times of day are minutes after midnight in Lyon.
export const TOUR_DATE='2026-09-22';
const DAY=15*60,DUSK=20*60+5;

// People stand still at a point [x,z,heading in degrees] or walk a path [[x,z],...] at 0.9 m/s.
const still=(id,x,z,heading)=>({id,at:[x,z,heading]});
const walk=(id,points,delay=0,speed=.9)=>({id,path:points,delay,speed});
const away=id=>({id,hidden:true});
const SOPHIA='person',NATHAN='person-nathan';

// One entry per shot. camera and target each run from the first to the second point.
export const TOUR_SHOTS=[
 {id:'building',seconds:9,intro:[0,10.4],title:'Atelier Canut',text:'Un appartement canut sur les pentes de la Croix-Rousse, à Lyon'},
 {id:'overview',seconds:7,fov:40,walls:'auto',ceiling:'auto',minutes:DAY,
  orbit:{centre:[7.2,.6,4.8],radius:[16,13.5],height:[12.5,9.5],angle:[26,62]},
  title:'90 m² au premier étage',text:'Deux chambres, un bureau, deux salles d’eau et un séjour de 5 m de large exposé au sud',
  people:[still(SOPHIA,10.75,6.7,25),still(NATHAN,12.2,4.4,200)]},
 {id:'living',seconds:9,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[9.3,1.65,4.5],[10.1,1.6,5.1]],target:[[12.4,1.35,7.4],[12.9,1.3,7.9]],
  title:'Séjour',text:'4 m sous solives apparentes, deux grandes fenêtres sur rue et un coin salon spacieux',
  people:[walk(SOPHIA,[[12.6,4.6],[13.3,5.6],[13.3,6.6]],1.5),still(NATHAN,12.2,3.75,180)]},
 {id:'dining',seconds:7,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[13.3,1.6,8.0],[12.6,1.6,8.2]],target:[[10.2,1.3,4.2],[9.8,1.3,4.0]],
  title:'Coin repas et bibliothèque',text:'Une table extensible pour quatre à huit personnes devant une bibliothèque en chêne qui masque l’entrée',
  people:[still(SOPHIA,10.6,5.6,200),walk(NATHAN,[[12.4,4.2],[11.2,5.3]],1)]},
 {id:'skyline',seconds:5,fov:15,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[8.84,1.62,8.48],[8.84,1.62,8.48]],target:[[10.42,1.62,10.48],[10.54,1.62,10.48]],
  title:'Vue du séjour',text:'Les tours de la Part-Dieu au sud-est de la Croix-Rousse',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'kitchen',seconds:7,fov:62,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[11.5,1.62,5.0],[11.9,1.58,4.4]],target:[[13.2,1.15,1.4],[13.3,1.1,1.0]],
  title:'Cuisine',text:'Meubles en chêne, plan de travail en inox brossé et îlot avec trois tabourets, ouverts sur le séjour',
  people:[still(NATHAN,12.3,1.75,20),still(SOPHIA,11.5,2.3,100)]},
 {id:'office',seconds:6,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[6.2,1.62,5.2],[6.5,1.58,5.7]],target:[[7.3,1.1,8.3],[7.5,1.05,8.4]],
  title:'Bureau',text:'Une pièce calme avec un bureau sous la fenêtre et un canapé convertible en lit de 140 cm',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bedroom-2',seconds:7,fov:66,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[5.25,1.62,5.15],[5.0,1.58,5.6]],target:[[3.9,.95,7.5],[4.1,.85,7.6]],
  title:'Chambre d’enfant',text:'Lit bébé, commode, tapis de jeu et citrouille de Kusama près d’une grande fenêtre',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bedroom-1',seconds:8,fov:66,walls:'full',ceiling:'full',minutes:DUSK-35,
  camera:[[2.55,1.62,5.2],[2.45,1.58,6.0]],target:[[.7,1.15,7.4],[.6,1.1,7.9]],
  title:'Chambre principale',text:'Lit double en percale rayée vert émeraude, appliques et 1,75 m de rangements',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'shower',seconds:6,fov:68,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[2.7,1.62,4.35],[2.45,1.6,4.32]],target:[[.4,1.15,3.9],[.3,1.1,3.85]],
  title:'Salle d’eau',text:'Douche à l’italienne, long meuble vasque et carrelage terre cuite',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bathroom',seconds:5,fov:70,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[9.26,1.61,2.72],[9.3,1.6,2.58]],target:[[10.35,1.12,.95],[10.4,1.1,.9]],
  title:'Salle de bains',text:'Une seconde salle de bains avec baignoire près de l’entrée jaune',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'evening',seconds:8,fov:62,walls:'full',ceiling:'full',minutes:DUSK,
  camera:[[12.9,1.65,4.9],[12.5,1.62,5.3]],target:[[9.9,1.5,7.0],[9.7,1.45,7.2]],
  title:'Le soir',text:'Suspensions en lin au-dessus de la table et lumières de la Croix-Rousse derrière les rideaux',
  people:[still(SOPHIA,10.55,6.0,150),walk(NATHAN,[[10.9,4.4],[10.7,5.3]],1.5)]},
 {id:'closing',seconds:7,fov:40,walls:'auto',ceiling:'auto',minutes:DUSK,
  orbit:{centre:[7.2,.6,4.8],radius:[13,18],height:[9,13],angle:[58,82]},
  title:'Atelier Canut',text:'90,55 m² · premier étage · Croix-Rousse, Lyon',
  people:[still(SOPHIA,10.55,6.0,150),still(NATHAN,10.7,5.3,350)]}
];

const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function personAt(p,seconds){
 if(p.hidden)return {id:p.id,hidden:true,x:0,z:-30,angle:0};
 if(p.at)return {id:p.id,x:p.at[0],z:p.at[1],angle:p.at[2]*Math.PI/180};
 let left=Math.max(0,seconds-p.delay)*p.speed,walked=left,last=p.path.length-2;
 for(let i=0;i<=last;i++){
  const [ax,az]=p.path[i],[bx,bz]=p.path[i+1],length=Math.hypot(bx-ax,bz-az),angle=Math.atan2(bx-ax,bz-az);
  if(left<length||i===last){const t=Math.min(1,left/length),moving=left<length&&seconds>p.delay?1:0;
   if(!moving&&seconds>p.delay)walked=p.path.slice(1).reduce((sum,q,j)=>sum+Math.hypot(q[0]-p.path[j][0],q[1]-p.path[j][1]),0);
   return {id:p.id,x:mix(ax,bx,t),z:mix(az,bz,t),angle,moving,phase:walked*4.3,walked};}
  left-=length;
 }
}
// Everything the page needs to draw `shot` at `seconds` into it; t runs from 0 to 1 over the shot.
export function tourFrame(shot,seconds,t=seconds/shot.seconds){
 t=Math.max(0,Math.min(1,t));const k=ease(t);
 if(shot.intro)return {intro:mix(shot.intro[0],shot.intro[1],t)};
 let camera,target;
 if(shot.orbit){const o=shot.orbit,a=mix(o.angle[0],o.angle[1],k)*Math.PI/180,r=mix(o.radius[0],o.radius[1],k);
  camera=[o.centre[0]+Math.sin(a)*r,mix(o.height[0],o.height[1],k),o.centre[2]+Math.cos(a)*r];target=o.centre;}
 else{camera=mix3(shot.camera[0],shot.camera[1],k);target=mix3(shot.target[0],shot.target[1],k);}
 return {shotId:shot.id,camera,target,fov:shot.fov,walls:shot.walls,ceiling:shot.ceiling,minutes:shot.minutes,date:TOUR_DATE,time:seconds,people:(shot.people||[]).map(p=>personAt(p,seconds))};
}
// Caption opacity: in over the first 0.6 s, out over the last 0.5 s.
export function tourCaptionAlpha(seconds,duration){return Math.max(0,Math.min(1,seconds/.6,(duration-seconds)/.5));}

// Reserve standing positions first. Each shot has at most one walker.
// Search in the room only, once per shot, never in the animation loop.
export function planTourPeople(shot,blocked){
 const kitchen=shot.id==='kitchen',spots=[],reserved=[];
 const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
 const clear=(x,z)=>!blocked(x,z,.34)&&reserved.every(([u,v])=>Math.hypot(u-x,v-z)>.72);
 for(let x=kitchen?11.4:8.95;x<=13.65;x+=.12){
  for(let z=kitchen ? .55 : 3.4;z<=(kitchen?3.2:8.3);z+=.12){
   if(clear(x,z))spots.push([x,z]);
  }
 }
 const nearest=point=>spots.filter(([x,z])=>reserved.every(([u,v])=>Math.hypot(u-x,v-z)>.72))
  .sort((a,b)=>distance(a,point)-distance(b,point));
 const cast=shot.people.map(p=>{
  if(!p.at)return p;
  const spot=nearest(p.at)[0];
  if(!spot)return away(p.id);
  reserved.push(spot);
  return still(p.id,...spot,p.at[2]);
 });
 return cast.map(p=>{
  if(!p.path)return p;
  const start=p.path[0],end=p.path.at(-1),starts=nearest(start),ends=nearest(end);
  if(!starts.length)return away(p.id);
  // Try nearby alternatives in order of deviation from the scripted route.
  // Samples 6 cm apart leave at least 31 cm clearance between samples.
  let best=Infinity,route;
  for(const a of starts.slice(0,32)){
   for(const b of ends.slice(0,48)){
    const cost=distance(a,start)+distance(b,end);
    if(cost>=best)break;
    const length=distance(a,b);
    if(length<.5||length>(shot.seconds-p.delay)*p.speed)continue;
    const steps=Math.ceil(length/.06);
    let i=1;
    for(;i<steps;i++)if(!clear(mix(a[0],b[0],i/steps),mix(a[1],b[1],i/steps)))break;
    if(i===steps){best=cost;route=[a,b];}
   }
  }
  return route?{...p,path:route}:still(p.id,...starts[0],Math.atan2(end[0]-start[0],end[1]-start[1])*180/Math.PI);
 });
}
