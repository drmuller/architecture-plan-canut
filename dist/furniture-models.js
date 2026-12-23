import * as THREE from './vendor/three.module.js';
import {boxProject,cloneProjected} from './surface-materials.js?v=72cf5b32286e';

// Dimensions are metres. Bevels stay within the specified furniture envelope.
export function softBoxGeometry(w,h,d,r=.03){
 const radius=Math.min(r,w/2,h/2,d/2),geo=new THREE.BoxGeometry(w,h,d,10,10,10),p=geo.attributes.position,n=geo.attributes.normal,core=new THREE.Vector3(w/2-radius,h/2-radius,d/2-radius),v=new THREE.Vector3(),q=new THREE.Vector3(),normal=new THREE.Vector3();
 const edgeSamples=half=>[-half,-half+radius*.1,-half+radius*.3,-half+radius*.6,-half+radius,0,half-radius,half-radius*.6,half-radius*.3,half-radius*.1,half];
 const samples=[w,h,d].map(size=>edgeSamples(size/2));
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(let axis=0;axis<3;axis++){const size=[w,h,d][axis],index=Math.round((v.getComponent(axis)/size+.5)*10);v.setComponent(axis,samples[axis][index]);}q.copy(v).clamp(core.clone().negate(),core);normal.copy(v).sub(q).normalize();v.copy(normal).multiplyScalar(radius).add(q);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);}return geo;
}
export function createFurnitureMaterials(){
 let seed=981;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 function texture(size,paint,repeat,srgb=false){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);const map=new THREE.CanvasTexture(c);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(repeat,repeat);map.anisotropy=8;if(srgb)map.colorSpace=THREE.SRGBColorSpace;return map;}
 // Grey-scale grain multiplies the piece's own colour, so recolouring keeps the figure.
 const grain=texture(512,(ctx,size)=>{ctx.fillStyle='#ececec';ctx.fillRect(0,0,size,size);for(let i=0;i<12;i++){ctx.fillStyle=`rgba(${i%2?255:120},${i%2?255:120},${i%2?255:120},${.05+random()*.08})`;ctx.fillRect(random()*size,0,20+random()*50,size);}for(let i=0;i<900;i++){const x=random()*size,v=random()>.3?70:255;ctx.strokeStyle=`rgba(${v},${v},${v},${.04+random()*.15})`;ctx.lineWidth=.4+random()*1.1;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+4,size*.3,x-5,size*.66,x,size);ctx.stroke();}},1/.55,true);
 const grainRelief=texture(256,(ctx,size)=>{ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);for(let i=0;i<340;i++){const v=random()>.5?230:25;ctx.fillStyle=`rgba(${v},${v},${v},${.05+random()*.14})`;ctx.fillRect(random()*size,0,.5+random()*1.2,size);}},1/.3);
 const weave=texture(128,(ctx,size)=>{ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);for(let y=0;y<size;y+=4)for(let x=0;x<size;x+=4){const over=((x+y)/4)%2;ctx.fillStyle=over?'#c9c9c9':'#484848';ctx.fillRect(x,y,over?4:2,over?2:4);if(random()>.86){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,y,3,1);}}},1/.085);
 const pile=texture(256,(ctx,size)=>{ctx.fillStyle='#f0f0f0';ctx.fillRect(0,0,size,size);for(let i=0;i<5200;i++){const v=random()>.5?255:150;ctx.fillStyle=`rgba(${v},${v},${v},${.08+random()*.2})`;ctx.fillRect(random()*size,random()*size,1+random()*2,1+random()*2);}ctx.strokeStyle='rgba(95,95,95,.55)';ctx.lineWidth=3;for(let i=-size;i<size*2;i+=64){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size/2,size/2);ctx.lineTo(i,size);ctx.stroke();}},1/.9,true);
 const pileRelief=texture(128,(ctx,size)=>{ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);for(let i=0;i<2600;i++){const v=random()>.5?255:0;ctx.fillStyle=`rgba(${v},${v},${v},${.12+random()*.3})`;ctx.fillRect(random()*size,random()*size,1.5,1.5);}},1/.12);
 const ribs=(relief)=>texture(64,(ctx,size)=>{for(let y=0;y<size;y++){const wave=.5-.5*Math.cos(y/16*Math.PI*2),v=Math.round(relief?40+190*wave:150+105*Math.pow(wave,.6));ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(0,y,size,1);}},1/.072,!relief);
 const local=(material,grainAxis='z')=>boxProject(material,{space:'local',grain:grainAxis});
 return {
 wood:local(new THREE.MeshStandardMaterial({color:'#bb956a',map:grain,bumpMap:grainRelief,bumpScale:.35,roughness:.5})),
 cloth:local(new THREE.MeshStandardMaterial({color:'#b6b1a4',bumpMap:weave,bumpScale:1.1,roughness:.95})),
 linen:local(new THREE.MeshStandardMaterial({color:'#eee9df',bumpMap:weave,bumpScale:.6,roughness:.96})),
 blanket:local(new THREE.MeshStandardMaterial({color:'#829383',bumpMap:weave,bumpScale:1.5,roughness:.98})),
 rug:local(new THREE.MeshStandardMaterial({color:'#d8cfbd',map:pile,bumpMap:pileRelief,bumpScale:1.6,roughness:1})),
 metal:new THREE.MeshStandardMaterial({color:'#30332e',roughness:.36,metalness:.65}),
 brass:new THREE.MeshStandardMaterial({color:'#b89a5e',roughness:.32,metalness:.9}),
 ceramic:new THREE.MeshStandardMaterial({color:'#e9e4d8',roughness:.35}),
 terracotta:new THREE.MeshStandardMaterial({color:'#b9785a',roughness:.85}),
 soil:new THREE.MeshStandardMaterial({color:'#3a2e25',roughness:1}),
 leaf:new THREE.MeshStandardMaterial({color:'#4c7a45',roughness:.55,side:THREE.DoubleSide}),
 paper:new THREE.MeshStandardMaterial({color:'#f2ead8',roughness:.9,side:THREE.DoubleSide}),
 glow:new THREE.MeshStandardMaterial({color:'#fff3d6',emissive:'#ffd9a0',emissiveIntensity:0,roughness:.6}),
 // Opal white lamp shade; it glows when the lamps are on.
 opal:new THREE.MeshStandardMaterial({color:'#f6f3ea',emissive:'#ffe6bf',emissiveIntensity:0,roughness:.5}),
 seam:new THREE.MeshStandardMaterial({color:'#898477',roughness:1}),
 // Jumbo corduroy: ribs 18 mm apart that run across the width of the piece.
 cord:local(new THREE.MeshStandardMaterial({color:'#bb6440',map:ribs(false),bumpMap:ribs(true),bumpScale:2.2,roughness:.92}),'y'),
 // Dark-stained oak and rubberwood; it keeps its own colour instead of following the joinery.
 timber:local(new THREE.MeshStandardMaterial({color:'#8d5f3c',map:grain,bumpMap:grainRelief,bumpScale:.3,roughness:.46})),
 // Clear tempered glass, its green polished edge, and chrome fittings.
 glass:new THREE.MeshStandardMaterial({color:'#d3e9e2',transparent:true,opacity:.27,roughness:.04,envMapIntensity:1.7,depthWrite:false}),
 glassEdge:new THREE.MeshStandardMaterial({color:'#4f9c86',transparent:true,opacity:.82,roughness:.1,envMapIntensity:1.4}),
 chrome:new THREE.MeshStandardMaterial({color:'#dfe2e3',roughness:.14,metalness:1})};
}
// Dimensions of the two product pieces, in metres, as printed on their sheets.
export const EXTENDING_TABLE={length:1.2,extendedLength:2.4,width:.9,leafWidth:.82,height:.76,top:.029,rail:.04,legs:.66};
// Small round pedestal table, and the medium table lamp that stands on it: 40 cm across,
// adjustable from 50 to 62 cm on a telescopic stem and shown part-way.
export const SIDE_TABLE={diameter:.45,height:.25};
export const TABLE_LAMP={diameter:.40,height:.56,lowest:.50,highest:.62};
// Armless single chair that folds out into a bed, in broad corduroy on four turned legs.
export const FOLDING_ARMCHAIR={width:.77,depth:.89,height:.80};
// Dining chair: steel tube frame with arms, fabric seat and velvet backrest.
export const DINING_CHAIR={width:.495,depth:.545,height:.795,seatHeight:.48,seatWidth:.46,seatDepth:.455,frameHeight:.43,armHeight:.73,backWidth:.46,backHeight:.23,tube:.017};
// Three-seat lounge sofa with two thin armrests and loose back cushions. The model's
// origin lies 41.5 cm in front of its back, where the earlier sofa had it, so that a
// saved layout keeps the back against the same wall.
export const LOUNGE_SOFA={width:1.98,depth:.99,height:.83,backHeight:.69,seatHeight:.40,seatDepth:.48,seatWidth:1.86,arm:.06,clearance:.14,originToBack:.415};
export const GLASS_COFFEE_TABLE={length:1.105,depth:.555,height:.355,glass:.013,shelf:{length:1.04,depth:.45,thickness:.01,clearance:.135}};
// Closed, the second panel is stored under the first; extended, both lie in the surface.
export function setTableExtended(table,extended){const state=table.userData.extending,{length:L,height:H,top:T}=EXTENDING_TABLE,[first,second]=state.panels;state.extended=Boolean(extended);
 first.position.set(0,H-T,extended?-L/2:0);second.position.set(0,extended?H-T:H-T*2-.006,extended?L/2:0);table.userData.bounds=null;return table;}
export function furnitureBuilder(materials){
 const mesh=(parent,geometry,material,position,part)=>{const m=new THREE.Mesh(geometry,material);m.position.set(...position);m.castShadow=m.receiveShadow=true;if(part)m.userData.furniturePart=part;parent.add(m);return m;};
 const soft=(g,x,y,z,w,h,d,mat,part,r=.025)=>mesh(g,softBoxGeometry(w,h,d,r),mat,[x,y+h/2,z],part);
 const rod=(g,a,b,r1=.022,r2=.018,mat=materials.wood,part='wood')=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),m=mesh(g,new THREE.CylinderGeometry(r2,r1,start.distanceTo(end),16),mat,start.clone().add(end).multiplyScalar(.5).toArray(),part);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;};
 function sofa(width){const g=new THREE.Group(),arm=.12,inner=width-arm*2,count=width<1?1:width<1.9?2:3;
 for(const x of [-width/2+.14,width/2-.14])for(const z of [-.28,.28])rod(g,[x,.02,z],[x,.20,z],.022,.018);
 soft(g,0,.17,0,width,.19,.83,materials.cloth,'upholstery',.045);
 soft(g,0,.33,-.33,width,.48,.17,materials.cloth,'upholstery',.055);
 for(const x of [-width/2+arm/2,width/2-arm/2])soft(g,x,.30,.01,arm,.36,.80,materials.cloth,'upholstery',.055);
 for(let i=0;i<count;i++){const x=-inner/2+(i+.5)*inner/count;soft(g,x,.355,.065,inner/count-.014,.16,.60,materials.cloth,'upholstery',.06);const back=soft(g,x,.49,-.225,inner/count-.02,.29,.13,materials.cloth,'upholstery',.045);back.rotation.x=-.10;
 // Fine piping gives each seat a defined upholstered edge.
 soft(g,x,.397,.365,inner/count-.075,.006,.006,materials.cloth,'upholstery',.003);}
 if(width>1.9){for(const side of [-1,1]){const pillow=soft(g,side*(width/2-.29),.51,-.04,.28,.29,.12,materials.blanket,'bedding',.055);pillow.rotation.z=side*.18;pillow.rotation.x=-.15;}}
 return g;
 }
 function chair(){const g=new THREE.Group();for(const x of [-.17,.17])for(const z of [-.155,.155])rod(g,[x*1.12,.015,z*1.1],[x,.43,z],.018,.024);
 soft(g,0,.40,0,.46,.045,.45,materials.wood,'wood',.025);soft(g,0,.442,.01,.405,.055,.38,materials.cloth,'upholstery',.025);
 for(const x of [-.19,.19])rod(g,[x,.43,-.175],[x,.82,-.215],.018,.015);
 const back=soft(g,0,.65,-.20,.45,.17,.055,materials.wood,'wood',.026);back.rotation.x=-.12;
 for(const x of [-.17,.17])rod(g,[x,.20,-.15],[x,.20,.15],.009,.009);return g;
 }
 // Sew the upper and lower fabric panels along a common perimeter. Sample
 // more densely at the edges so the crease keeps its shape in close views.
 function sewnPanels(g,name,mat,n,m,sample,welt=0){
  const vertices=[],uv=[],indices=[],rim=[];
  const stride=n+1,layer=stride*(m+1);
  for(const side of [1,-1]){
   const base=vertices.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=-Math.cos(Math.PI*i/n),v=-Math.cos(Math.PI*j/m);
    const [x,y,z,s,t]=sample(u,v,side);
    vertices.push(x,y,z);uv.push(s,t);
    if(i===n||j===m)continue;
    const a=base+j*stride+i,b=a+stride;
    if(side===1)indices.push(a,b,a+1,b,b+1,a+1);
    else indices.push(a,a+1,b,b,a+1,b+1);
   }
  }
  for(let i=0;i<n;i++)rim.push(i);
  for(let j=0;j<m;j++)rim.push(j*stride+n);
  for(let i=n;i>0;i--)rim.push(m*stride+i);
  for(let j=m;j>0;j--)rim.push(j*stride);
  rim.forEach((a,i)=>{
   const b=rim[(i+1)%rim.length];
   indices.push(a,b,a+layer,b,b+layer,a+layer);
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const panel=mesh(g,geo,mat,[0,0,0],'bedding');panel.name=name;
  if(welt){
   const path=rim.map(i=>new THREE.Vector3().fromArray(vertices,3*i).lerp(new THREE.Vector3().fromArray(vertices,3*(i+layer)),.5));
   const seam=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path,true),rim.length,welt,6,true);
   const thread=new THREE.MeshStandardMaterial({color:'#dbcdb7',roughness:1});
   mesh(panel,seam,thread,[0,0,0],'bedding').name='Pillow piping';
  }
  return panel;
 }
 // Use continuous cloth coordinates instead of switching projection on a fold.
 function drapedMaterial(material){
  const copy=material.clone();
  delete copy.userData.boxProject;
  return copy;
 }
 function pillowCase(g,mat,x,head,width,depth,seed){
  const pillow=sewnPanels(g,'Pillow',mat,44,40,(u,v,side)=>{
   const a=1-u*u,b=1-v*v,fill=Math.pow(a*b,.48);
   // Tension gathers unevenly at the ends of each stitched edge.
   const gather=(s,t)=>{
    const wave=17*s+3*Math.sin(4*s+seed)+6*t+seed;
    const strength=(.25+.75*s*s)*Math.exp(-4*(1-Math.abs(t)));
    return strength*(Math.sin(wave)+.38*Math.cos(2.4*wave));
   };
   const crease=gather(u,v)+gather(v,-u);
   const px=width*.5*u*(1-.055*v**12-.033*b)+.006*b*Math.sin(6*v+seed);
   const pz=depth*.5*v*(1-.055*u**12-.026*a)+.006*a*Math.cos(5*u+seed);
   const crown=.102+.011*Math.sin(4*u+seed)*Math.cos(3*v)-.011*Math.exp(-10*(u*u+v*v));
   const seam=.074-.045*v+.009*u*v+.007*Math.sin(5*u+seed+v*3)+.003*crease;
   const top=seam+.003+fill*(crown+.025*crease);
   // Compress the underside against the fitted sheet.
   const bottom=Math.max(-.002,seam-.003-.136*fill);
   return [px,side>0?top:bottom,pz,width*u/2+.002*crease+.004*Math.sin(4*v+seed+u)+seed*.012,depth*v/2];
  },.0028);
  pillow.position.set(x,.62,head+depth/2+.057);
  pillow.rotation.y=.041*Math.sin(seed);
 }
 function bed(w,d){const g=new THREE.Group();for(const x of [-w/2+.1,w/2-.1])for(const z of [-d/2+.12,d/2-.12])rod(g,[x,.02,z],[x,.20,z],.027,.025);
 soft(g,0,.16,0,w,.22,d,materials.wood,'wood',.025);soft(g,0,.38,0,w-.03,.24,d-.03,materials.linen,'bedding',.07);
 soft(g,0,.20,-d/2,w+.04,.78,.07,materials.wood,'wood',.025);
 soft(g,0,.62,.18,w-.04,.10,d-.52,materials.linen,'bedding',.065);
 const count=w>1.2?2:1,cotton=drapedMaterial(materials.linen||materials.wood);
 for(let i=0;i<count;i++)pillowCase(g,cotton,(i-(count-1)/2)*w/count,-d/2,Math.min(.65,w/count-.08),.5,i?4:1);
 soft(g,0,.725,d/2-.36,w-.08,.025,.56,materials.blanket,'upholstery',.012);
 for(let i=0;i<8;i++)soft(g,0,.748,d/2-.60+i*.06,w-.11,.003,.008,materials.blanket,'upholstery',.001);return g;
 }
 function table(w,d,h){const g=new THREE.Group();soft(g,0,h,0,w,.05,d,materials.wood,'wood',.024);soft(g,0,h-.10,0,w-.15,.10,d-.15,materials.wood,'wood',.02);
 for(const x of [-w/2+.10,w/2-.10])for(const z of [-d/2+.12,d/2-.12])rod(g,[x*1.03,.01,z*1.02],[x,h,z],.024,.041);return g;
 }
 // Dining chair after the supplied product sheet: 49.5 x 54.5 x 79.5 cm, seat 46 x 45.5 cm
 // at 48 cm, backrest 46 x 23 cm, arms 25 cm above the seat, 17 mm steel tube. Each rear
 // leg rises forward past the seat to the front of the arm, which then runs back and
 // round behind the backrest. The seat faces +z.
 function armDiningChair(){const g=new THREE.Group(),c=DINING_CHAIR,r=c.tube/2,frame=materials.metal.clone(),seat=cloneProjected(materials.cloth),velvet=cloneProjected(materials.cloth),glide=materials.metal.clone();
 frame.color.set('#566170');frame.metalness=.25;frame.roughness=.55;seat.color.set('#9b8272');velvet.color.set('#c5a892');velvet.roughness=.72;velvet.bumpScale=.3;glide.color.set('#1d1f1c');glide.metalness=0;glide.roughness=.8;
 const tube=(a,b)=>rod(g,a,b,r,r,frame,'frame'),joint=p=>mesh(g,new THREE.SphereGeometry(r,12,8),frame,p,'frame');
 const footX=.485/2-r,footZ=c.depth/2-r,armX=c.width/2-r,armY=c.armHeight-r,railY=c.frameHeight-r,rise=(railY-.012)/(armY-.012),rear=[];
 for(const sx of [-1,1]){const backFoot=[sx*footX,.012,-footZ],bend=[sx*armX,armY,-footZ+.213],armBack=[sx*(armX-.003),armY-.004,-footZ],frontFoot=[sx*footX,.012,footZ],frontTop=[sx*(footX-.008),railY,footZ-.047],meet=[sx*(footX+(armX-footX)*rise),railY,-footZ+.213*rise];
 tube(backFoot,bend);tube(bend,armBack);tube(frontFoot,frontTop);tube(frontTop,meet);for(const p of [bend,armBack,frontTop])joint(p);rear.push(armBack,frontTop,meet);
 for(const foot of [backFoot,frontFoot])mesh(g,new THREE.CylinderGeometry(r+.002,r+.002,.012,12),glide,[foot[0],.006,foot[2]],null);}
 tube(rear[0],rear[3]);tube(rear[1],rear[4]);tube(rear[2],rear[5]);
 // The backrest hangs on the rear rail by a small loop.
 const loop=mesh(g,new THREE.TorusGeometry(.04,.0065,8,20,Math.PI),frame,[0,armY-.004,-footZ],'frame');loop.rotation.z=Math.PI;
 soft(g,0,c.frameHeight,.0175,c.seatWidth-.02,.012,c.seatDepth-.025,frame,'frame',.005);
 soft(g,0,c.seatHeight-.042,.0175,c.seatWidth,.042,c.seatDepth,seat,'upholstery',.02);
 const back=soft(g,0,c.height-c.backHeight,-.225,c.backWidth,c.backHeight,.05,velvet,'backrest',.022);back.rotation.x=-.1;
 return g;
 }
 // Table lamp after the medium Pipistrello (Gae Aulenti, 1965): a white lacquered foot
 // that narrows to a steel telescopic stem, under an opal white shade whose ribs run out
 // into four broad scalloped wings. 40 cm across; origin on the table top.
 function tableLamp(){const g=new THREE.Group(),l=TABLE_LAMP,white=materials.ceramic||materials.linen,steel=materials.chrome||materials.metal,opal=materials.opal||materials.glow||materials.linen;
 mesh(g,new THREE.LatheGeometry([[0,0],[.098,0],[.1,.008],[.092,.02],[.06,.06],[.036,.13],[.028,.2],[.026,.235],[0,.235]].map(([x,y])=>new THREE.Vector2(x,y)),36),white,[0,0,0],null);
 rod(g,[0,.235,0],[0,.36,0],.014,.014,steel,null);rod(g,[0,.36,0],[0,l.height-.04,0],.01,.01,steel,null);
 // The shade is turned as a thin shell, then drawn out into wings that dip at their tips.
 const reach=l.diameter/2/1.11,top=l.height-.014,rim=l.height-.135,shell=new THREE.LatheGeometry([[.018,top],[.05,top-.01],[.1,top-.045],[.15,rim+.04],[reach,rim],[reach-.006,rim+.006],[.146,rim+.044],[.097,top-.051],[.049,top-.017],[.018,top-.008]].map(([x,y])=>new THREE.Vector2(x,y)),64),p=shell.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),k=Math.min(1,r/reach),wing=Math.cos(4*Math.atan2(z,x)),grow=1+.11*k*k*wing;p.setXYZ(i,x*grow,p.getY(i)-.022*k*k*k*(.5+.5*wing),z*grow);}
 shell.computeVertexNormals();mesh(g,shell,opal,[0,0,0],null);mesh(g,new THREE.SphereGeometry(.014,14,10),steel,[0,l.height-.014,0],null);
 const light=new THREE.PointLight('#ffe6c4',0,6,1.7);light.position.set(0,rim+.03,0);light.userData.power=2.2;g.add(light);g.userData.lamp=light;return g;
 }
 // Small round pedestal table in green lacquer, with the table lamp standing on it.
 function sideTableWithLamp(){const g=new THREE.Group(),t=SIDE_TABLE,lacquer=materials.metal.clone();lacquer.color.set('#7b8d78');lacquer.metalness=.1;lacquer.roughness=.32;
 mesh(g,new THREE.CylinderGeometry(.15,.16,.014,40),lacquer,[0,.007,0],'frame');rod(g,[0,.014,0],[0,t.height-.018,0],.019,.019,lacquer,'frame');
 mesh(g,new THREE.CylinderGeometry(t.diameter/2,t.diameter/2-.006,.018,56),lacquer,[0,t.height-.009,0],'frame');
 const lamp=tableLamp();lamp.position.y=t.height;g.userData.projectorTop=t.height;g.add(lamp);g.userData.lamp=lamp.userData.lamp;return g;
 }
 // Armchair after the owners' photographs and its stated size, 77 x 89 x 80 cm: a mattress
 // folded double as the seat, rolled over at the front, a slim reclined back, a loose
 // buttoned cushion, and four splayed wooden legs. It faces +z.
 function foldingArmchair(){const g=new THREE.Group(),{width:W,depth:D,height:H}=FOLDING_ARMCHAIR,cord=materials.cord||materials.cloth,wood=materials.timber||materials.wood,legs=.18,layer=.135,roll=.14,back=-D/2+.17,front=D/2;
 for(const sx of [-1,1])for(const [top,foot] of [[front-.14,front-.10],[-D/2+.13,-D/2+.09]])rod(g,[sx*.325,.009,foot],[sx*.29,legs+.02,top],.013,.022,wood,'timber');
 for(const y of [legs,legs+layer+.01])soft(g,0,y,(back+front-roll)/2,W,layer,front-roll-back,cord,'upholstery',.05);
 soft(g,0,legs,front-roll,W,layer*2+.01,roll*2,cord,'upholstery',roll-.004);
 const rest=soft(g,0,legs+.01,-.32,W-.03,.60,.13,cord,'upholstery',.05);rest.rotation.x=-.2;
 const cushion=soft(g,0,legs+layer*2+.005,-.165,.60,.30,.13,cord,'bedding',.055);cushion.rotation.x=-.28;
 for(const sx of [-1,1]){const button=mesh(cushion,new THREE.SphereGeometry(.012,10,8),cord,[sx*.13,.02,.062],'bedding');button.scale.z=.5;}
 return g;
 }
 // Lounge sofa after the supplied product sheet: 198 x 99 cm, 83 cm high with its back
 // cushions, backrest 69 cm, seat 186 cm wide at 40 cm, 6 cm armrests, 14 cm clear
 // underneath on slim metal legs. Two seat pads, two back cushions and two small ones.
 function loungeSofa(){const g=new THREE.Group(),s=LOUNGE_SOFA,fabric=cloneProjected(materials.linen||materials.cloth),metal=materials.chrome||materials.metal,back=-s.originToBack,front=back+s.depth,frameDepth=s.depth-.02,inner=s.seatWidth;
 fabric.color.set('#d9d1bf');
 for(const x of [-s.width/2+.09,s.width/2-.09])for(const z of [back+.09,front-.11]){rod(g,[x,.006,z],[x,s.clearance+.01,z],.014,.014,metal,null);mesh(g,new THREE.CylinderGeometry(.02,.02,.006,16),metal,[x,.003,z],null);}
 soft(g,0,s.clearance,back+frameDepth/2,s.width,.16,frameDepth,fabric,'upholstery',.03);
 soft(g,0,s.clearance+.14,back+.045,inner,s.backHeight-s.clearance-.14,.09,fabric,'upholstery',.035);
 for(const sx of [-1,1]){soft(g,sx*(s.width-s.arm)/2,s.clearance+.02,back+frameDepth/2,s.arm,s.backHeight-s.clearance-.02,frameDepth,fabric,'upholstery',.028);
 // Seat pads overhang the frame a little at the front.
 soft(g,sx*inner/4,s.seatHeight-.10,back+.09+(s.depth-.09)/2,inner/2-.008,.10,s.depth-.09,fabric,'upholstery',.045);
 const cushion=soft(g,sx*inner/4,.385,back+.21,inner/2-.03,.43,.22,fabric,'upholstery',.085);cushion.rotation.x=-.16;
 const small=soft(g,sx*inner/4,.40,back+.42,.56,.26,.15,fabric,'bedding',.065);small.rotation.x=-.2;}
 return g;
 }
 // Extending dining table after the supplied product sheet: 120-240 x 90 x 76 cm.
 // The frame is 120 x 90: two 4 cm side rails, level with the top, on legs 66 cm tall that
 // taper to 5 x 3.5 cm at the foot. Between the rails lie two framed panels of
 // 120 x 82 x 2.9 cm. Closed, one lies on the other; extended, they sit end to end, so the
 // top is 240 cm long and 82 cm wide where it overhangs the frame. Length runs along z.
 function extendingTable(extended=true){const g=new THREE.Group(),timber=materials.timber||materials.wood,{length:L,width:W,height:H,top:T,rail,legs}=EXTENDING_TABLE,inner=W-rail*2;
 // A leg keeps its two outer faces upright; only the inner faces lean.
 const post=(sx,sz)=>{const geo=new THREE.BoxGeometry(1,1,1),p=geo.attributes.position;for(let i=0;i<p.count;i++){const up=p.getY(i)>0,x=up?rail:.035,z=up?.075:.05;p.setXYZ(i,p.getX(i)*sx>0?0:-sx*x,up?legs:0,p.getZ(i)*sz>0?0:-sz*z);}geo.computeVertexNormals();return geo;};
 for(const sx of [-1,1]){for(const sz of [-1,1]){mesh(g,post(sx,sz),timber,[sx*W/2,0,sz*L/2],'timber');soft(g,sx*(W-rail)/2,legs,sz*(L/2-.0375),rail,H-legs,.075,timber,'timber',.004);}
 soft(g,sx*(W-rail)/2,legs+.008,0,rail,H-legs-.008,L-.148,timber,'timber',.004);}
 // A stretcher joins the legs at each end, just under the stored panel.
 for(const sz of [-1,1])soft(g,0,.625,sz*(L/2-.018),inner,.06,.022,timber,'timber',.005);
 // Each panel is veneer inside a solid edging; the joints show as fine lines.
 const panel=()=>{const p=new THREE.Group(),w=inner-.004,side=.045,end=.04;for(const sx of [-1,1])soft(p,sx*(w-side)/2,0,0,side,T,L,timber,'timber',.003);for(const sz of [-1,1])soft(p,0,0,sz*(L-end)/2,w-side*2,T,end,timber,'timber',.003);soft(p,0,0,0,w-side*2,T,L-end*2,timber,'timber',.003);g.add(p);return p;};
 g.userData.extending={panels:[panel(),panel()],extended:null};setTableExtended(g,extended);return g;
 }
 // Coffee table after the supplied product sheet: 110.5 x 55.5 x 35.5 cm. One sheet of
 // 13 mm tempered glass is bent into a bridge; a glass shelf of 104 x 45 x 1 cm hangs
 // 13.5 cm above the floor on four chrome clips, and chrome caps protect the corners.
 // Length runs along z.
 function glassCoffeeTable(){const g=new THREE.Group(),{length:L,depth:D,height:H,glass:T,shelf}=GLASS_COFFEE_TABLE,R=.045,pane=materials.glass||materials.linen||materials.cloth,edge=materials.glassEdge||pane,chrome=materials.chrome||materials.metal;
 const outline=new THREE.Shape();outline.moveTo(-L/2,0);outline.lineTo(-L/2,H-R);outline.absarc(-L/2+R,H-R,R,Math.PI,Math.PI/2,true);outline.lineTo(L/2-R,H);outline.absarc(L/2-R,H-R,R,Math.PI/2,0,true);outline.lineTo(L/2,0);outline.lineTo(L/2-T,0);outline.lineTo(L/2-T,H-R);outline.absarc(L/2-R,H-R,R-T,0,Math.PI/2,false);outline.lineTo(-L/2+R,H-T);outline.absarc(-L/2+R,H-R,R-T,Math.PI/2,Math.PI,false);outline.lineTo(-L/2+T,0);outline.closePath();
 // The outline is drawn along x and swept along z, then turned so its length follows z.
 const sweep=(depth,x)=>{const geo=new THREE.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:10});geo.translate(0,0,-depth/2);geo.rotateY(Math.PI/2);geo.translate(x,0,0);return geo;};
 // Clear glass throws no solid shadow, but it can still be clicked.
 const clear=m=>{m.castShadow=false;m.userData.solidPick=true;return m;};
 clear(mesh(g,sweep(D,0),pane,[0,0,0],'glass'));for(const sx of [-1,1])mesh(g,sweep(.002,sx*(D/2-.0007)),edge,[0,0,0],'glass');
 const y=shelf.clearance;clear(mesh(g,new THREE.BoxGeometry(shelf.depth,shelf.thickness,shelf.length),pane,[0,y+shelf.thickness/2,0],'glass'));
 for(const sx of [-1,1])mesh(g,new THREE.BoxGeometry(.002,shelf.thickness,shelf.length),edge,[sx*(shelf.depth/2+.0003),y+shelf.thickness/2,0],'glass');
 for(const sz of [-1,1]){mesh(g,new THREE.BoxGeometry(shelf.depth,shelf.thickness,.002),edge,[0,y+shelf.thickness/2,sz*(shelf.length/2+.0003)],'glass');
 for(const sx of [-1,1]){
 // Clip: a pin through the side pane and a jaw gripping the shelf edge.
 rod(g,[sx*.16,y+shelf.thickness/2,sz*(L/2+.004)],[sx*.16,y+shelf.thickness/2,sz*(shelf.length/2-.004)],.008,.008,chrome,null);mesh(g,new THREE.BoxGeometry(.02,.024,.016),chrome,[sx*.16,y+shelf.thickness/2,sz*(shelf.length/2+.004)],null);
 mesh(g,new THREE.BoxGeometry(.034,.016,T+.006),chrome,[sx*(D/2-.017),.008,sz*(L-T)/2],null);}}
 return g;}
 // Wardrobe in pale cream lacquer, as drawn for bedroom 1: four columns of flat doors in two
 // rows, on a recessed plinth.
 function lacquerWardrobe(widths,d,h){const g=new THREE.Group(),w=widths.reduce((a,b)=>a+b,0),lacquer=materials.metal.clone(),base=materials.metal.clone();lacquer.color.set('#e1ddcb');lacquer.metalness=0;lacquer.roughness=.45;base.color.set('#cfc9ae');base.metalness=0;base.roughness=.6;
 soft(g,0,0,-.02,w-.04,.08,d-.08,base,'lacquer',.004);soft(g,0,.08,-.01,w,h-.08,d-.02,lacquer,'lacquer',.006);
 let x=-w/2;for(const width of widths){for(const [y0,y1] of [[.09,1.10],[1.104,h-.004]])soft(g,x+width/2,y0,d/2-.0095,width-.004,y1-y0,.019,lacquer,'lacquer',.003);x+=width;}return g;}
 // The same wardrobe with oak doors; its wood follows the joinery finish.
 function woodWardrobe(widths,d,h){const g=new THREE.Group(),w=widths.reduce((a,b)=>a+b,0);
 soft(g,0,0,-.02,w-.04,.08,d-.08,materials.wood,'wood',.004);soft(g,0,.08,-.01,w,h-.08,d-.02,materials.wood,'wood',.006);
 let x=-w/2;for(const width of widths){for(const [y0,y1] of (h<1.11?[[.09,h-.004]]:[[.09,1.10],[1.104,h-.004]]))soft(g,x+width/2,y0,d/2-.0095,width-.004,y1-y0,.019,materials.wood,'wood',.003);x+=width;}return g;}
 function wardrobe(w,d){const g=new THREE.Group();soft(g,0,.08,0,w,2.6,d,materials.wood,'wood',.012);const count=Math.max(2,Math.round(w/.5));for(let i=0;i<count;i++){const x=-w/2+(i+.5)*w/count;soft(g,x,.10,d/2+.007,w/count-.007,2.56,.018,materials.wood,'wood',.006);rod(g,[x+w/count/2-.055,1.05,d/2+.035],[x+w/count/2-.055,1.23,d/2+.035],.006,.006,materials.metal,null);}soft(g,0,.01,0,w-.09,.075,d-.06,materials.metal,null,.01);return g;}
 // Counter stool after the supplied product sheet: 88 cm tall, 67 cm seat, 3 cm cushion,
 // 20 x 40 cm backrest, 48 x 51 cm leg footprint and footrest ring at 19.5 cm.
 function stool(){const g=new THREE.Group(),frame=materials.metal.clone(),seat=cloneProjected(materials.cloth),velvet=cloneProjected(materials.cloth),glide=materials.metal.clone();
 frame.color.set('#7f977c');frame.metalness=.25;frame.roughness=.55;seat.color.set('#a8583a');velvet.color.set('#b8893a');velvet.roughness=.72;velvet.bumpScale=.3;glide.color.set('#1d1f1c');glide.metalness=0;glide.roughness=.8;
 const tube=(a,b)=>rod(g,a,b,.009,.009,frame,'frame'),joint=p=>mesh(g,new THREE.SphereGeometry(.009,12,8),frame,p,'frame');
 const top=[[-.19,.615,-.165],[.19,.615,-.165],[-.19,.615,.175],[.19,.615,.175]],foot=[[-.23,.012,-.245],[.23,.012,-.245],[-.23,.012,.245],[.23,.012,.245]];
 const at=(i,y)=>{const t=(y-foot[i][1])/(top[i][1]-foot[i][1]);return foot[i].map((v,k)=>k===1?y:v+(top[i][k]-v)*t);};
 for(let i=0;i<4;i++){tube(foot[i],top[i]);mesh(g,new THREE.CylinderGeometry(.011,.012,.012,12),glide,[foot[i][0],.006,foot[i][2]],null);}
 // Seat frame and footrest ring.
 for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]]){tube(top[a],top[b]);tube(at(a,.195),at(b,.195));}
 for(const p of top)joint(p);
 soft(g,0,.615,.005,.42,.013,.40,frame,'frame',.006);
 soft(g,0,.628,.005,.435,.042,.41,seat,'upholstery',.02);
 // Rear posts loop forward into armrests and back down to the seat rail.
 for(const x of [-.212,.212]){const post=[x,.615,-.175],high=[x,.80,-.215],front=[x,.80,.025],down=[x,.628,.075];tube(post,high);tube(high,front);tube(front,down);for(const p of [high,front,down])joint(p);}
 const back=soft(g,0,.68,-.225,.40,.20,.045,velvet,'backrest',.018);back.rotation.x=-.06;
 return g;
 }
 // Flat-woven rug; thin enough to walk over.
 function rug(w,d){const g=new THREE.Group();soft(g,0,0,0,w,.014,d,materials.rug||materials.cloth,'upholstery',.006);return g;}
 // Tall leafy plant in a ceramic pot: arching stems, each ending in one broad leaf.
 function plant(height=1.5){const g=new THREE.Group(),pot=materials.terracotta||materials.wood,leafMaterial=materials.leaf||materials.blanket;let seed=311;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const profile=[[0,0],[.135,0],[.144,.012],[.183,.305],[.196,.31],[.199,.351],[.193,.36],[.178,.36],[.172,.35],[.167,.294],[0,.294]];
 mesh(g,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),40),pot,[0,0,0],'frame');
 mesh(g,new THREE.CylinderGeometry(.171,.164,.022,36),materials.soil||materials.metal,[0,.314,0],null);
 // Curved blade with a pale raised midrib and gently rippled, tapering edges.
 const leafGeometry=new THREE.PlaneGeometry(2,1,16,24),lp=leafGeometry.attributes.position,colours=[];
 for(let i=0;i<lp.count;i++){
  const u=lp.getX(i),v=lp.getY(i)+.5,w=Math.pow(Math.sin(Math.PI*v),.72);
  lp.setXYZ(i,u*w*.09,.44*v,.042*Math.abs(u)*w-.105*v*v+.006*Math.sin(v*28)*u*u*w);
  const tone=.62+.35*v+.065*Math.sin(52*v-6*Math.abs(u));
  colours.push(...(u===0?[1.32,1.3,.85]:[tone,tone,tone*.94]));
 }
 leafGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
 leafGeometry.computeVertexNormals();
 const blade=leafMaterial.clone();blade.vertexColors=true;blade.side=THREE.DoubleSide;
 const count=9;for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+random()*.5,reach=.1+random()*.2,top=height*(.48+random()*.4),start=new THREE.Vector3(Math.cos(angle)*.05,.32,Math.sin(angle)*.05),end=new THREE.Vector3(Math.cos(angle)*reach,top,Math.sin(angle)*reach),curve=new THREE.QuadraticBezierCurve3(start,new THREE.Vector3(Math.cos(angle)*.04,top*.72,Math.sin(angle)*.04),end);
 const stem=mesh(g,new THREE.TubeGeometry(curve,10,.008,6),leafMaterial,[0,0,0],null);stem.userData.noCap=true;
 const leaf=mesh(g,leafGeometry,blade,end.toArray(),null),direction=curve.getTangent(1).lerp(new THREE.Vector3(Math.cos(angle),-.15,Math.sin(angle)),.55).normalize();leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);leaf.rotateY(random()*.8-.4);leaf.scale.setScalar(.78+random()*.5);}
 return g;}
 // Arc floor lamp with a linen drum shade. The bulb glows when lamps are switched on.
 function floorLamp(){const g=new THREE.Group(),brass=materials.brass||materials.metal;
 mesh(g,new THREE.CylinderGeometry(.15,.16,.025,32),brass,[0,.0125,0],'frame');rod(g,[0,.02,0],[0,1.5,0],.011,.011,brass,'frame');
 const shade=mesh(g,new THREE.CylinderGeometry(.15,.19,.26,32,1,true),materials.paper||materials.linen,[0,1.55,0],'upholstery');shade.userData.noCap=true;
 const bulb=mesh(g,new THREE.SphereGeometry(.045,16,12),materials.glow||materials.linen,[0,1.52,0],null);bulb.castShadow=false;bulb.userData.bulb=true;
 const light=new THREE.PointLight('#ffe0b8',0,7,1.6);light.position.set(0,1.5,0);g.add(light);g.userData.lamp=light;return g;}
 // Ceiling pendant hung on a cord of the given length; origin at the ceiling.
 function pendant(drop,radius=.17){const g=new THREE.Group();
 rod(g,[0,0,0],[0,-drop+.12,0],.004,.004,materials.metal,null);mesh(g,new THREE.CylinderGeometry(.03,.03,.02,16),materials.metal,[0,-.01,0],null);
 const dome=mesh(g,new THREE.SphereGeometry(radius,28,14,0,Math.PI*2,0,Math.PI*.5),materials.metal,[0,-drop,0],null);dome.userData.noCap=true;dome.material=materials.shade||materials.metal;
 const bulb=mesh(g,new THREE.SphereGeometry(radius*.3,16,12),materials.glow||materials.linen,[0,-drop+radius*.2,0],null);bulb.castShadow=false;bulb.userData.bulb=true;return g;}
 // Small table-top accents.
 function vase(height=.26){
  const g=new THREE.Group(),glaze=new THREE.MeshStandardMaterial({color:'#ddd5bf',roughness:.24});
  const profile=[[0,0],[.049,0],[.054,.004],[.074,.073],[.072,.12],[.064,.16],[.036,.205],[.031,.22],[.033,height-.004],[.032,height],[.028,height],[.027,.22],[0,.18]];
  mesh(g,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),48),glaze,[0,0,0]);
  const stem=new THREE.MeshStandardMaterial({color:'#63583a'});
  const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({roughness:.64}),50);
  const blade=new THREE.Object3D();
  for(let i=0;i<5;i++){
   const a=i*2.4,base=new THREE.Vector3(0,height-.03,0);
   const tip=new THREE.Vector3(Math.cos(a)*(.09+i*.025),height+.41-i*.051,Math.sin(a)*(.09+i*.025));
   rod(g,base.toArray(),tip.toArray(),.0025,.001,stem,null);
   for(let j=0;j<10;j++){
    const theta=a+j*2.9,r=.036-.0016*j;
    blade.rotation.set(0,theta,.25+.45*Math.sin(j*4+i),'YXZ');
    blade.position.copy(base).lerp(tip,.29+j*.078);
    blade.translateX(r*.92);
    blade.scale.set(r,.0017,.68*r);
    blade.updateMatrix();
    leaves.setMatrixAt(i*10+j,blade.matrix);
    leaves.setColorAt(i*10+j,new THREE.Color('#496353').lerp(new THREE.Color('#a7b687'),j*.075));
   }
  }
  leaves.castShadow=leaves.receiveShadow=true;
  g.add(leaves);
  return g;
 }
 function books(){const g=new THREE.Group();[['#8a9a86',.24,.17,.028],['#c9b79a',.22,.16,.022],['#55646b',.19,.14,.03]].reduce((y,[colour,w,d,h],i)=>{const cover=materials.seam.clone();cover.color.set(colour);const book=soft(g,(i-1)*.012,y,0,w,h,d,cover,null,.004);book.rotation.y=(i-1)*.22;return y+h;},0);return g;}
 function bowl(){const g=new THREE.Group(),profile=[[0,0],[.07,0],[.15,.07],[.16,.085],[.145,.085],[.065,.02],[0,.02]].map(([x,y])=>new THREE.Vector2(x,y));mesh(g,new THREE.LatheGeometry(profile,28),materials.ceramic||materials.linen,[0,0,0],null);
 const fruit=materials.seam.clone();fruit.color.set('#d99a3f');fruit.roughness=.6;for(const [x,z] of [[-.05,.01],[.045,.03],[0,-.05]])mesh(g,new THREE.SphereGeometry(.04,14,10),fruit,[x,.06,z],null);return g;}
 // Carmo 412030023165. The left arm and three backs share the 71 cm top line.
 function carmo(chaise=false){
  const g=new THREE.Group(),fabric=cloneProjected(materials.cloth||materials.wood);
  fabric.color.set(chaise?'#484749':'#737457');
  const foot=new THREE.MeshStandardMaterial({color:'#302f2b',roughness:.48});
  const pipe=fabric.clone();pipe.color.multiplyScalar(.72);
  const feet=chaise?[-1.36,-.42,.45,.61,1.36]:[-1.08,-.24,.44,1.08];
  for(const x of feet)for(const z of chaise?[-.775,x>.53?.775:-.015]:[-.38,.38])
   mesh(g,new THREE.CylinderGeometry(.032,.025,.05,16),foot,[x,.025,z]);
  const armZ=chaise?-.395:0;
  soft(g,chaise?-1.33:-1.05,.05,armZ,.22,.66,.91,fabric,'upholstery',.05);
  // The right arm rests on the long cushion and ends at the normal seat front.
  if(chaise)soft(g,1.33,.42,-.275,.22,.29,.67,fabric,'upholstery',.05);
  const modules=chaise?[[-.7825,.873,.06],[.0925,.873,.06],[.985,.91,.85]]:
   [[-.59,.698,.455],[.11,.698,.455],[.811,.698,.455]];
  for(const [x,width,front] of modules){
   const rear=armZ-.219;
   soft(g,x,.05,(rear+front)/2,width,.37,front-rear,fabric,'upholstery',.055);
   soft(g,x,.05,armZ-.335,width,.66,.24,fabric,'upholstery',.052);
   // Cord along the rounded front edges of the three cushions.
   const outline=new THREE.Shape();
   outline.moveTo(-.29,.366);outline.lineTo(.29,.366);
   outline.quadraticCurveTo(.345,.366,.345,.31);outline.lineTo(.345,.06);
   outline.quadraticCurveTo(.345,.001,.29,.001);outline.lineTo(-.29,.001);
   outline.quadraticCurveTo(-.345,.001,-.345,.06);outline.lineTo(-.345,.31);
   outline.quadraticCurveTo(-.345,.366,-.29,.366);
   const path=new THREE.CatmullRomCurve3(outline.getSpacedPoints(72).slice(0,-1).map(p=>new THREE.Vector3(p.x*width/.698,p.y,0)),true);
   mesh(g,new THREE.TubeGeometry(path,96,.003,6,true),pipe,[x,.05,front-.035],'upholstery');
  }
  return g;
 }

 // Togo petite banquette. Sweep a padded side profile across two tufted seats.
 function togo(){
  const g=new THREE.Group(),fabric=cloneProjected(materials.cloth||materials.wood);
  fabric.color.set('#ae3528');
  // z, y, half-width. The broadest point is the folded front lip.
  const contour=[[.39,0,.50],[.46,.11,.56],[.51,.25,.655],[.44,.35,.60],
   [.32,.38,.56],[.12,.34,.54],[-.11,.29,.54],[-.21,.32,.54],
   [-.26,.46,.54],[-.32,.62,.54],[-.34,.685,.56],[-.44,.66,.54],
   [-.51,.55,.51],[-.50,.24,.50],[-.43,.04,.48],[-.30,0,.48]];
  const profile=new THREE.CatmullRomCurve3(contour.map(p=>new THREE.Vector3(...p)),true);
  const verts=[],indices=[],cols=96,rows=128;
  for(let j=0;j<rows;j++){
   const t=j/rows,p=profile.getPoint(t),tangent=profile.getTangent(t);
   for(let i=0;i<=cols;i++){
    const u=i/cols*2-1,edge=Math.abs(u),x=u*Math.min(.655,p.z);
    const tuft=Math.exp(-Math.pow((edge-.34)/.075,2));
    const folds=Math.sin(2*Math.PI*(t*21+edge*edge*.66+.085*Math.cos(u*9)));
    const padded=THREE.MathUtils.smoothstep(t,.12,.22)*(1-THREE.MathUtils.smoothstep(t,.57,.65));
    const offset=padded*(.012*folds-.026*tuft-.016*Math.exp(-Math.pow((folds+1)/.32,2))+.018*edge**8);
    const y=p.y+offset*tangent.x*-1,z=p.x+offset*tangent.y;
    verts.push(x,Math.max(0,y),z);
    if(i<cols){
     const a=j*(cols+1)+i,b=((j+1)%rows)*(cols+1)+i;
     indices.push(a,a+1,b,b,a+1,b+1);
    }
   }
  }
  // Close the sides with a recessed centre and radiating pleats.
  for(const side of [0,cols]){
   const centre=verts.length/3;
   verts.push(side ? .49 : -.49,.22,-.27);
   for(let j=0;j<rows;j++){
    const a=j*(cols+1)+side,b=((j+1)%rows)*(cols+1)+side;
    if(side)indices.push(centre,b,a);else indices.push(centre,a,b);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);
  geo.computeBoundingBox();
  const box=geo.boundingBox,centre=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
  geo.translate(-centre.x,-box.min.y,-centre.z);
  // Set the crown of the front seat to 38 cm independently of the back.
  const pos=geo.attributes.position;
  let crown=0;
  for(let i=0;i<pos.count;i++)if(pos.getZ(i)>.1)crown=Math.max(crown,pos.getY(i));
  for(let i=0;i<pos.count;i++){
   const h=pos.getY(i);
   pos.setY(i,h<=crown?h*.38/crown:.38+.32*(h-crown)/(size.y-crown));
  }
  geo.scale(1.31/size.x,1,1.02/size.z);
  geo.computeVertexNormals();
  mesh(g,geo,fabric,[0,0,0],'upholstery');
  return g;
 }

 function beads(){
  const g=new THREE.Group(),wool=new THREE.MeshStandardMaterial({color:'#c6b6a4',roughness:1});
  // Staggered rows of wool knots, tiled to avoid thousands of individual meshes.
  const n=128,texels=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const row=Math.floor(y/16),u=((x+8*(row%2))%16-7.5)/8,v=(y%16-7.5)/8;
   const shade=95+146*Math.sqrt(Math.max(0,1-u*u-v*v))+11*Math.sin(13*x+17*y);
   texels.set([shade,shade,shade,255],4*(y*n+x));
  }
  const knots=new THREE.DataTexture(texels,n,n);
  knots.wrapS=knots.wrapT=THREE.RepeatWrapping;
  knots.repeat.set(10,16);knots.generateMipmaps=true;
  knots.minFilter=THREE.LinearMipmapLinearFilter;knots.magFilter=THREE.LinearFilter;
  knots.needsUpdate=true;
  wool.map=wool.bumpMap=knots;wool.bumpScale=.002;
  // Benuta size 11026, published thickness 11–20 mm.
  const rug=soft(g,0,0,0,1.60,.015,2.30,wool,'upholstery',.006);
  const {position,uv}=rug.geometry.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/1.6+.5,position.getZ(i)/2.3+.5);
  return g;
 }

 // Mokee Mini cot, 60 x 120 mattress, in painted beech (Cachemire). Outside 64 x 125 x 84 cm.
 // Nursery pieces face local +Z. Keep small parts together for moving and copying.
 const felt=color=>new THREE.MeshStandardMaterial({color,roughness:.96});
 const honey=felt('#d6a36e'),oat=felt('#fff0d6'),rose=felt('#ca694b'),sage=felt('#87a999'),gold=felt('#ecad40'),blue=felt('#536c84'),cocoa=felt('#442d25');
 function oval(g,m,x,y,z,a,b=a,c=a){
  const o=mesh(g,new THREE.SphereGeometry(1,20,14),m,[x,y,z]);
  o.scale.set(a,b,c);return o;
 }
 function teddies(){
  const pair=new THREE.Group();
  function bear(x,z,scale,turn,fur,scarf){
   const g=new THREE.Group();pair.add(g);g.position.set(x,0,z);g.scale.setScalar(scale);g.rotation.y=turn;
   oval(g,fur,0,.135,0,.118,.135,.095);
   oval(g,oat,0,.129,.054,.084,.093,.055);
   oval(g,fur,0,.32,0,.139,.125,.116);
   for(const side of [-1,1]){
    oval(g,fur,side*.102,.415,0,.054,.054,.034);
    oval(g,oat,side*.102,.415,.017,.036,.036,.022);
    oval(g,fur,side*.125,.15,.035,.044,.089,.048).rotation.z=side*.39;
    oval(g,fur,side*.086,.065,.09,.061,.065,.084);
    oval(g,oat,side*.086,.066,.155,.039,.043,.022);
    oval(g,cocoa,side*.05,.334,.109,.011);
    oval(g,oat,side*.05-.003,.338,.118,.003);
   }
   oval(g,oat,0,.285,.097,.063,.049,.043);
   oval(g,cocoa,0,.299,.138,.022,.015,.011);
   for(const side of [-1,1])oval(g,scarf,side*.034,.212,.098,.04,.025,.014).rotation.z=side*.26;
   oval(g,scarf,0,.212,.11,.016);
  }
  bear(-.114,0,1,.24,chestnut,sage);
  bear(.147,.045,.71,-.25,honey,rose);
  return pair;
 }
 const chestnut=felt('#a46a45');
 function stacker(){
  const g=new THREE.Group();
  rod(g,[0,0,0],[0,.028,0],.094,.094,honey,null);
  rod(g,[0,.02,0],[0,.245,0],.015,.015,honey,null);
  for(const [i,m] of [blue,sage,gold,oat,rose].entries()){
   const ring=mesh(g,new THREE.TorusGeometry(.069-i*.009,.019,12,32),m,[0,.047+i*.038,0]);
   ring.rotation.x=Math.PI/2;
  }
  oval(g,honey,0,.243,0,.026);
  return g;
 }
 function babyGym(){
  const g=new THREE.Group();
  // Piped cushion, petal border and a beech A-frame.
  mesh(g,new THREE.CylinderGeometry(.405,.405,.036,64),sage,[0,.018,0],'upholstery');
  oval(g,oat,0,.034,0,.392,.026,.392);
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8;
   oval(g,sage,.348*Math.sin(a),.038,.348*Math.cos(a),.07,.018,.062).rotation.y=a;
  }
  for(const x of [-.30,.30])for(const side of [-1,1])
   rod(g,[x,.04,side*.20],[x,.55,-side*.027],.018,.018,honey,null);
  rod(g,[-.35,.49,0],[.35,.49,0],.016,.016,honey,null);
  for(const [x,y,m] of [[-.17,.285,rose],[0,.24,gold],[.17,.302,sage]]){
   rod(g,[x,.49,0],[x,y,0],.003,.003,oat,null);
   oval(g,m,x,.412,0,.019);
   oval(g,honey,x,.37,0,.014);
   if(x===0){
    oval(g,m,x,y,0,.047,.047,.022);
    for(let i=0;i<8;i++)oval(g,m,.053*Math.cos(i*Math.PI/4),y+.053*Math.sin(i*Math.PI/4),0,.012);
   }else mesh(g,new THREE.TorusGeometry(.041,.009,10,32),m,[x,y,0]);
  }
  return g;
 }
 function toyTrain(){
  const g=new THREE.Group();
  for(const [x,m] of [[-.145,rose],[0,sage],[.145,blue]]){
   soft(g,x,.033,0,.137,.03,.082,honey,null,.006);
   for(const s of [-1,1])for(const t of [-1,1]){
    const a=x+s*.041;
    rod(g,[a,.026,t*.04],[a,.026,t*.053],.026,.026,m,null);
    oval(g,honey,a,.026,t*.054,.008,.008,.003);
   }
   if(x<0){
    soft(g,x+.032,.063,0,.062,.083,.073,rose,null,.008);
    soft(g,x+.032,.146,0,.078,.013,.087,gold,null,.004);
    soft(g,x-.034,.063,0,.068,.045,.066,blue,null,.007);
    rod(g,[x-.043,.106,0],[x-.043,.139,0],.011,.016,honey,null);
   }else{
    soft(g,x-.032,.063,0,.06,.06,.06,m,null,.006);
    oval(g,x?rose:gold,x+.032,.094,0,.031);
   }
  }
  return g;
 }
 function cot(){
  const g=new THREE.Group(),W=.64,L=1.25,H=.84,post=.035,rail=.028;
  const paint=new THREE.MeshStandardMaterial({color:'#e6dcc8',roughness:.55}),sheet=cloneProjected(materials.linen||materials.wood);
  sheet.color.set('#f4f0e8');
  const bar=(x,z)=>mesh(g,new THREE.CylinderGeometry(.007,.007,.62,10),paint,[x,.485,z],'frame');
  for(const x of [-1,1])for(const z of [-1,1])soft(g,x*(W-post)/2,0,z*(L-post)/2,post,H,post,paint,'frame',.006);
  // Long sides: top rail, the rail the mattress base hangs from, bottom rail and 17 bars.
  for(const x of [-1,1]){
   const at=x*(W-rail)/2;
   for(const [y,h] of [[.79,.05],[.33,.03],[.13,.045]])soft(g,at,y,0,rail,h,L-post*2,paint,'frame',.005);
   for(let i=1;i<=17;i++)bar(at,-(L-post*2)/2+i*(L-post*2)/18);
  }
  // Ends: top and bottom rails and 8 bars.
  for(const z of [-1,1]){
   const at=z*(L-rail)/2;
   for(const [y,h] of [[.79,.05],[.13,.045]])soft(g,0,y,at,W-post*2,h,rail,paint,'frame',.005);
   for(let i=1;i<=8;i++)bar(-(W-post*2)/2+i*(W-post*2)/9,at);
  }
  // Slatted base in a middle position and the 60 x 120 mattress.
  soft(g,0,.34,0,W-rail*2,.02,L-rail*2,paint,'frame',.004);
  soft(g,0,.36,0,.60,.10,1.20,sheet,'bedding',.03);
  return g;
 }

 // Bleuu Studio Oiseaux, bordeaux: six cut-out birds tufted on a cream ground, 100 x 130 cm.
 let birdsMap=null;
 function birdsTexture(){
  if(birdsMap)return birdsMap;
  const W=1,D=1.3,px=320,nx=Math.round(W*px),nz=Math.round(D*px),texels=new Uint8Array(nx*nz*4);
  const bird=new THREE.Shape();
  bird.moveTo(1,-.12);bird.lineTo(.66,.10);
  bird.quadraticCurveTo(.50,.22,.38,.40);bird.quadraticCurveTo(.30,.92,-.12,.90);
  bird.quadraticCurveTo(-.45,.88,-.42,.50);bird.lineTo(-.80,.52);
  bird.quadraticCurveTo(-.95,.52,-.95,.38);bird.lineTo(-.93,.02);
  bird.quadraticCurveTo(-.93,-.08,-.82,-.10);bird.lineTo(-.55,-.12);bird.lineTo(-1,-.88);
  bird.quadraticCurveTo(-.2,-.60,.30,-.22);bird.quadraticCurveTo(.60,-.20,1,-.12);
  const outline=bird.getPoints(10);
  const inside=(x,y)=>{let hit=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],b=outline[j];if((a.y>y)!==(b.y>y)&&x<a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y))hit=!hit;}return hit;};
  // Centre (m from the rug's corner), half-size, heading and mirror of each bird.
  const flock=[[.27,.12,.24,-.35,1,'#8c3340'],[.74,.30,.23,1.0,1,'#c0898a'],[.35,.47,.25,-.05,1,'#6b1d2a'],
   [.73,.82,.24,-.55,-1,'#7d2634'],[.30,.92,.23,.75,1,'#a9505a'],[.66,1.24,.22,1.45,-1,'#93404a']];
  const ground=new THREE.Color('#ead9bd'),eye=new THREE.Color('#2a2224'),tone=new THREE.Color(),sum=new THREE.Color();
  const sample=(x,z)=>{
   for(const [cx,cz,size,turn,flip,colour] of flock){
    const dx=(x-cx)/size,dy=-(z-cz)/size;if(dx*dx+dy*dy>1.6)continue;
    const c=Math.cos(turn),s=Math.sin(turn),u=dx*c+dy*s,v=(dy*c-dx*s)*flip;
    if(Math.hypot(u-.60,v+.02)<.045)return eye;
    if(inside(u,v))return tone.set(colour);
   }
   return ground;
  };
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   sum.setRGB(0,0,0);
   for(const [ox,oz] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]])sum.add(sample((i+ox)/px,(j+oz)/px));
   // A little tufted grain keeps the flat colours from looking printed.
   const pile=.96+.04*Math.sin(i*12.9898+j*78.233)*Math.sin(i*.37+j*1.91);
   texels.set([sum.r*pile*63.75,sum.g*pile*63.75,sum.b*pile*63.75,255],4*(j*nx+i));
  }
  birdsMap=new THREE.DataTexture(texels,nx,nz);
  birdsMap.generateMipmaps=true;birdsMap.minFilter=THREE.LinearMipmapLinearFilter;birdsMap.magFilter=THREE.LinearFilter;
  birdsMap.needsUpdate=true;
  return birdsMap;
 }
 function birds(){
  const g=new THREE.Group(),cotton=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,map:birdsTexture()});
  // Hand-tufted cotton, published thickness 1 cm.
  const rug=soft(g,0,0,0,1,.01,1.3,cotton,'upholstery',.004);
  const {position,uv}=rug.geometry.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)+.5,position.getZ(i)/1.3+.5);
  return g;
 }

 // Tikamoon 2212. Overall size and leg height from the specification.
 // The closed front arrangement and recessed pulls are illustrative.
 function magda(){
  const g=new THREE.Group();
  function mahogany(name,grain,colour){
   const mat=boxProject(materials.wood.clone(),{space:'local',grain});
   mat.name=name;mat.color.set(colour);mat.roughness=.34;
   return mat;
  }
  const along=mahogany('Mahogany long','x','#a35b36');
  const vertical=mahogany('Mahogany upright','y','#aa623c');
  const base=mahogany('Mahogany legs','y','#814127');
  const recess=new THREE.MeshStandardMaterial({name:'Shadow',color:'#31190f',roughness:.8});
  const panel=(x,y,z,w,h,d,m)=>soft(g,x,y,z,w,h,d,m,'timber',.003);
  panel(0,.786,0,2,.024,.42,along);
  panel(0,.33,0,2,.024,.42,along);
  mesh(g,new THREE.BoxGeometry(1.95,.432,.37),recess,[0,.57,-.022]);
  for(const s of [-1,1]){
   panel(s*.987,.354,0,.026,.432,.42,vertical);
   panel(s*.268,.354,-.005,.018,.432,.4,vertical);
   panel(s*.625,.358,.185,.692,.424,.022,vertical);
   // Finger recesses at the outside edges of the sliding panels.
   soft(g,s*.929,.507,.196,.018,.124,.002,recess,null,.001);
   panel(0,.297,s*.119,1.56,.033,.039,along);
   for(const side of [-1,1]){
    const leg=rod(g,[s*.886,.003,side*.174],[s*.762,.33,side*.119],.014,.028,base,'frame');
    const p=leg.geometry.attributes.position;
    // Cut the inclined feet and tops parallel to the floor.
    leg.updateMatrix();
    const v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(leg.matrix);
     v.y=v.y<.16?0:.33;
     p.setXYZ(i,v.x,v.y,v.z);
    }
    leg.position.set(0,0,0);leg.quaternion.identity();leg.updateMatrix();
    leg.geometry.computeVertexNormals();
   }
  }
  for(let row=0;row<4;row++){
   const y=.357+row*.108;
   panel(0,y,.19,.512,.101,.024,along);
   soft(g,0,y+.069,.202,.123,.014,.002,recess,null,.001);
   panel(0,y+.081,.203,.13,.01,.012,along);
  }
  return g;
 }


 // Front elevation traced proportionally from the supplied sideboard photograph.
 function vintageSideboard(){
  const g=new THREE.Group();
  function veneer(name,grain,color){
   const material=boxProject(materials.wood.clone(),{space:'local',grain});
   material.name=name;material.color.set(color);material.roughness=.43;
   return material;
  }
  const upright=veneer('Honey veneer','y','#ce8847');
  const horizontal=veneer('Cross grain','x','#c98140');
  const legs=veneer('Tapered base','y','#99562e');
  const shadow=new THREE.MeshStandardMaterial({name:'Drawer gaps',color:'#412515'});
  const pulls=new THREE.MeshStandardMaterial({name:'Warm brass',color:'#e4ae61',metalness:.65,roughness:.36});
  const lock=new THREE.MeshStandardMaterial({name:'Key plates',color:'#493724',metalness:.65,roughness:.4});
  const panel=(x,y,z,w,h,d,m)=>soft(g,x,y,z,w,h,d,m,'timber',.003);
  panel(0,.29,-.004,2.356,.027,.442,horizontal);
  panel(0,.718,-.003,2.356,.023,.444,horizontal);
  mesh(g,new THREE.BoxGeometry(2.356,.401,.373),shadow,[0,.5175,-.0385]);
  for(const sign of [-1,1]){
   panel(sign*1.189,.28,0,.022,.47,.45,upright);
   panel(sign*.297,.317,.183,.018,.401,.065,upright);
   for(const x of [.523,.96])panel(sign*x,.32,.196,.431,.394,.021,upright);
   mesh(g,new THREE.BoxGeometry(.012,.021,.005),lock,[sign*.771,.56,.208]);
   panel(0,.253,sign*.15,1.81,.037,.036,horizontal);
   panel(sign*.93,.25,0,.042,.04,.32,horizontal);
   for(const z of [-.15,.15]){
    const leg=soft(g,sign*.93,0,z,.054,.29,.054,legs,'timber',.004);
    const p=leg.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
     const taper=.75+p.getY(i)/.58;
     p.setXYZ(i,p.getX(i)*taper,p.getY(i),p.getZ(i)*taper);
    }
    leg.geometry.computeVertexNormals();
   }
  }
  // Trapezoidal pulls sit in the recessed drawer bay, behind the door fronts.
  const profile=new THREE.Shape();
  profile.moveTo(-.036,0);
  for(const [x,y] of [[-.028,.026],[.028,.026],[.036,0],[.027,0],[.021,.017],[-.021,.017],[-.027,0]])profile.lineTo(x,y);
  profile.closePath();
  const grip=new THREE.ExtrudeGeometry(profile,{depth:.014,bevelSize:.001,bevelThickness:.001,bevelSegments:2});
  for(let i=0;i<3;i++){
   const y=.321+i*.133;
   panel(0,y,.169,.571,.127,.022,horizontal);
   for(const x of [-.16,.16])mesh(g,grip,pulls,[x,y+.009,.18],'frame');
  }
  return g;
 }

 // IKEA 296.294.44. The native placement leaves 162 mm clear below the cabinet.
 function angsjon(clearance=.162){
  const root=new THREE.Group(),g=new THREE.Group();
  root.add(g);g.position.y=clearance;
  function oak(grain){
   const mat=boxProject(materials.wood.clone(),{space:'local',grain});
   mat.name='Oak '+grain;mat.color.set('#cfac79');return mat;
  }
  const front=oak('x'),side=oak('y');
  const white=new THREE.MeshStandardMaterial({name:'White basin',color:'#faf9f5',roughness:.22});
  const dark=new THREE.MeshStandardMaterial({name:'Recess',color:'#463521'});
  const chrome=new THREE.MeshStandardMaterial({name:'Chrome',color:'#c6c8c9',roughness:.22,metalness:.8});
  for(const x of [-.291,.291])soft(g,x,0,-.001,.018,.628,.473,side,'timber',.001);
  soft(g,0,0,-.001,.564,.018,.473,front,'timber',.001);
  soft(g,0,.018,.208,.564,.61,.01,dark,null,.001);
  soft(g,0,.018,-.229,.564,.61,.016,side,'timber',.001);
  for(const y of [.021,.324]){
   soft(g,0,y,.228,.558,.273,.016,front,'timber',.002);
   soft(g,0,y+.273,.221,.558,.025,.014,front,'timber',.002);
  }
  // Sweep rounded rectangles from the outer skirt across the tap deck and down
  // into the bowl. Each corner has nine samples, including both tangents.
  const positions=[],indices=[],stride=36;
  function ring(w,d,y,z,r){
   const start=positions.length/3;
   for(let j=0;j<stride;j++){
    const corner=Math.floor(j/9),a=(corner+j%9/8)*Math.PI/2;
    positions.push((corner===0||corner===3?1:-1)*(w/2-r)+r*Math.cos(a),y,
     z+(corner<2?1:-1)*(d/2-r)+r*Math.sin(a));
    const i=start+j,k=start+(j+1)%stride;
    if(start)indices.push(i-stride,i,k,k,k-stride,i-stride);
   }
  }
  ring(.602,.475,.628,0,.005);
  ring(.602,.475,.686,0,.005);
  ring(.598,.471,.688,0,.005);
  ring(.556,.342,.688,.046,.048);
  ring(.55,.336,.685,.046,.046);
  ring(.50,.28,.59,.046,.066);
  ring(.46,.24,.571,.046,.082);
  ring(.40,.20,.565,.046,.09);
  ring(.068,.068,.559,.01,.033);
  const bowl=new THREE.BufferGeometry();
  bowl.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  bowl.setIndex(indices);bowl.computeVertexNormals();
  mesh(g,bowl,white,[0,0,0],'basin');
  rod(g,[0,.557,.01],[0,.562,.01],.036,.035,chrome,null);
  rod(g,[0,.687,-.177],[0,.68801,-.177],.017,.017,dark,null);
  rod(g,[0,.65,-.116],[0,.65,-.107],.014,.014,chrome,null);
  rod(g,[0,.65,-.11],[0,.65,-.106],.011,.011,dark,null);
  return root;
 }

 // IKEA STORKLINTA chest of six drawers in oak effect: 140 x 50 x 75 cm, two columns of three.
 function storklinta(){
  const g=new THREE.Group(),oak=boxProject(materials.wood.clone(),{space:'local',grain:'x'}),shadow=new THREE.MeshStandardMaterial({color:'#4a3c2c',roughness:.9});
  oak.color.set('#d9bf93');
  soft(g,0,0,-.03,1.34,.05,.40,oak,'timber',.003);
  soft(g,0,.05,-.009,1.40,.68,.482,oak,'timber',.003);
  soft(g,0,.73,0,1.40,.02,.50,oak,'timber',.003);
  // Fronts stop short of the top and of each other: the gap above each is its grip.
  mesh(g,new THREE.BoxGeometry(1.39,.676,.004),shadow,[0,.39,.233]);
  for(const x of [-.3505,.3505])for(let row=0;row<3;row++)soft(g,x,.056+row*.226,.241,.695,.214,.018,oak,'timber',.003);
  return g;
 }

 // Sklum Patraix pendant: a flattened linen lantern on an iron frame with wheat-coloured
 // ribs. Hangs from the origin; `drop` is the cord length down to the lantern's top.
 function lantern(drop,radius=.35,height=.28){
  const g=new THREE.Group(),linen=materials.opal||materials.linen||materials.wood,rib=new THREE.MeshStandardMaterial({color:'#c9a878',roughness:.7}),cord=new THREE.MeshStandardMaterial({color:'#f2efe8',roughness:.6});
  mesh(g,new THREE.CylinderGeometry(.045,.045,.025,20),cord,[0,-.0125,0],null);
  mesh(g,new THREE.CylinderGeometry(.003,.003,drop,8),cord,[0,-drop/2,0],null);
  // The ribs stand proud of the linen, so the shade is slightly smaller than the overall size.
  const y=-drop-height/2,r=radius-.008,shade=mesh(g,new THREE.SphereGeometry(r,40,20),linen,[0,y,0],null);
  shade.scale.y=height/2/radius;shade.castShadow=false;shade.userData.bulb=true;
  const band=mesh(g,new THREE.TorusGeometry(r+.002,.006,8,64),rib,[0,y,0],null);band.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){const hoop=mesh(g,new THREE.TorusGeometry(r+.002,.005,8,64),rib,[0,y,0],null);hoop.scale.y=height/2/radius;hoop.rotation.y=i*Math.PI/3;}
  const light=new THREE.PointLight('#ffe0b8',0,7,1.7);light.position.set(0,y-height/2-.05,0);light.userData.power=2.4;g.add(light);g.userData.lamp=light;
  return g;
 }
 // Robin Rania wall lamp: a white fabric cylinder, 18 cm across and 25 cm high, standing
 // off the wall on a short arm. The origin is on the wall at the shade's mid height; +x points into the room.
 function wallLamp(){
  const g=new THREE.Group(),fabric=materials.opal||materials.linen||materials.wood,metal=new THREE.MeshStandardMaterial({color:'#f0ede6',roughness:.5});
  const shade=mesh(g,new THREE.CylinderGeometry(.09,.09,.25,32,1,true),fabric,[.09,0,0],null);shade.castShadow=false;shade.userData.bulb=true;
  mesh(g,new THREE.BoxGeometry(.012,.10,.06),metal,[.006,-.02,0],null);
  mesh(g,new THREE.BoxGeometry(.08,.012,.012),metal,[.045,-.06,0],null);
  for(const y of [-.035,.04]){const hoop=mesh(g,new THREE.TorusGeometry(.0905,.0015,6,40),metal,[.09,y,0],null);hoop.rotation.x=Math.PI/2;}
  const light=new THREE.PointLight('#ffe6c4',0,5,1.7);light.position.set(.2,.05,0);light.userData.power=1.2;g.add(light);g.userData.lamp=light;
  return g;
 }
 // One curtain panel drawn open: `width` is the gathered stack, hanging in folds from `top`
 // down to `bottom`. The origin is on the floor under the middle of the stack.
 function curtain(width,top,bottom,{fold=.12,depth=.045,colour='#d9ccb4',opacity=1}={}){
  const g=new THREE.Group(),folds=Math.max(2,Math.round(width/fold)),cloth=cloneProjected(materials.linen||materials.wood);
  cloth.color.set(colour);cloth.side=THREE.DoubleSide;
  if(opacity<1){cloth.transparent=true;cloth.opacity=opacity;}
  const geo=new THREE.PlaneGeometry(width,top-bottom,folds*8,1),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,depth*Math.sin((pos.getX(i)/width+.5)*folds*Math.PI*2));
  geo.computeVertexNormals();
  mesh(g,geo,cloth,[0,(top+bottom)/2,0],null);
  return g;
 }

 // Desk top spanning a room from wall to wall: an oak board on wall battens with a slim
 // panel under the middle. The origin is on the floor under the middle of the top.
 function wallDesk(width=2.68,depth=.60,height=.73){
  const g=new THREE.Group(),top=.03;
  soft(g,0,height-top,0,width,top,depth,materials.wood,'wood',.006);
  for(const x of [-1,1])soft(g,x*(width/2-.012),height-top-.05,-.02,.024,.05,depth-.10,materials.wood,'wood',.004);
  soft(g,0,height-top-.09,-depth/2+.012,width-.05,.09,.024,materials.wood,'wood',.004);
  soft(g,0,0,-.04,.03,height-top,depth-.20,materials.wood,'wood',.004);
  return g;
 }
 // Apple Pro Display XDR on its Pro Stand: a 71.8 x 41.2 cm panel, 53.3 cm tall at its lowest.
 // It is drawn standing on a desk top `surface` metres up; the screen faces +z.
 function proDisplay(surface=.73){
  const g=new THREE.Group(),aluminium=new THREE.MeshStandardMaterial({color:'#c9ccce',roughness:.38,metalness:.75}),glass=new THREE.MeshStandardMaterial({color:'#0b0d12',roughness:.12,emissive:'#27406a',emissiveIntensity:.35});
  soft(g,0,surface,-.02,.186,.01,.236,aluminium,'frame',.004);
  soft(g,0,surface+.01,-.085,.055,.36,.03,aluminium,'frame',.006);
  soft(g,0,surface+.26,-.055,.12,.12,.04,aluminium,'frame',.008);
  soft(g,0,surface+.121,-.02,.718,.412,.027,aluminium,'frame',.006);
  const screen=mesh(g,new THREE.BoxGeometry(.702,.396,.002),glass,[0,surface+.327,-.0055],null);screen.castShadow=false;
  return g;
 }
 // Apple MacBook Pro 16-inch, open: 35.57 x 24.81 cm and 1.68 cm thick when closed.
 function macbook(surface=.73){
  const g=new THREE.Group(),aluminium=new THREE.MeshStandardMaterial({color:'#b9bcbf',roughness:.4,metalness:.75}),keys=new THREE.MeshStandardMaterial({color:'#17181a',roughness:.6}),glass=new THREE.MeshStandardMaterial({color:'#0b0d12',roughness:.12,emissive:'#27406a',emissiveIntensity:.35});
  const W=.3557,D=.2481,base=.011,lid=.006,open=THREE.MathUtils.degToRad(108);
  soft(g,0,surface,0,W,base,D,aluminium,'frame',.004);
  mesh(g,new THREE.BoxGeometry(W-.07,.001,.11),keys,[0,surface+base+.0005,-.035],null);
  mesh(g,new THREE.BoxGeometry(.15,.001,.085),new THREE.MeshStandardMaterial({color:'#a9acaf',roughness:.3,metalness:.7}),[0,surface+base+.0005,.075],null);
  // The lid turns about the hinge along the back edge.
  const hinge=new THREE.Group();hinge.position.set(0,surface+base,-D/2+lid/2);hinge.rotation.x=Math.PI/2-open;g.add(hinge);
  mesh(hinge,softBoxGeometry(W,D,lid,.003),aluminium,[0,D/2,0],'frame');
  const screen=mesh(hinge,new THREE.BoxGeometry(W-.014,D-.02,.001),glass,[0,D/2,lid/2+.0005],null);screen.castShadow=false;
  return g;
 }
 // Narrow drawer unit to slide under a desk: 30 x 50 cm and 58 cm high, three drawers.
 function drawerUnit(){
  const g=new THREE.Group(),white=new THREE.MeshStandardMaterial({color:'#f1efe9',roughness:.5}),shadow=new THREE.MeshStandardMaterial({color:'#55524c',roughness:.9});
  soft(g,0,0,-.02,.27,.04,.42,white,'lacquer',.003);
  soft(g,0,.04,-.009,.30,.54,.482,white,'lacquer',.004);
  mesh(g,new THREE.BoxGeometry(.29,.53,.004),shadow,[0,.31,.233],null);
  for(let row=0;row<3;row++)soft(g,0,.046+row*.178,.241,.294,.168,.018,white,'lacquer',.003);
  return g;
 }

 // Convertible Center AURON sofa bed in Kaki bouclé: 194 x 98 x 76 cm, seat 43 cm high and
 // 64 cm deep, 15 cm arms about 59 cm high. One fixed seat and one fixed back, both
 // biscuit-tufted in six columns, upholstered down to the floor. Opens to a 140 x 190 bed.
 // The origin is on the floor at the centre; the back is towards -z.
 function auron(){
  const g=new THREE.Group(),W=1.94,D=.98,arm=.155,inner=W-arm*2,columns=6,cell=inner/columns;
  const fabric=cloneProjected(materials.cloth||materials.wood);
  const stitch=new THREE.MeshStandardMaterial({color:'#2c2a24',roughness:1});
  fabric.color.set('#4f4a3e');if(materials.rug?.bumpMap){fabric.bumpMap=materials.rug.bumpMap;fabric.bumpScale=2.4;}
  for(const side of [-1,1]){
   // Arms are full-depth slabs with a heavily rounded front.
   soft(g,side*(W-arm)/2,.012,0,arm,.578,D,fabric,'upholstery',.075);
   for(const z of [-.16,.16])mesh(g,new THREE.BoxGeometry(.002,.50,.004),stitch,[side*W/2,.31,z],'upholstery');
  }
  // Seat: a continuous cushion with shallow biscuits, six columns, two deep on the top and
  // two high on the front. Neighbouring biscuits overlap so only a soft groove shows.
  soft(g,0,.03,.08,inner,.36,.78,fabric,'upholstery',.05);
  for(let i=0;i<columns;i++){
   const x=-inner/2+(i+.5)*cell;
   for(const [z,d] of [[-.02,.36],[.29,.30]])soft(g,x,.33,z,cell+.012,.10,d+.02,fabric,'upholstery',.045);
   for(const y of [.035,.20])soft(g,x,y,D/2-.07,cell+.012,.19,.10,fabric,'upholstery',.05);
  }
  // Back: a panel against the wall, and two bands of biscuits under a rounded crest,
  // leaning back about 12°.
  soft(g,0,.20,-D/2+.075,inner,.50,.15,fabric,'upholstery',.05);
  const back=new THREE.Group();back.position.set(0,.40,-.235);back.rotation.x=-.21;g.add(back);
  soft(back,0,0,-.06,inner,.30,.16,fabric,'upholstery',.05);
  soft(back,0,.255,-.07,inner,.11,.22,fabric,'upholstery',.055);
  for(let i=0;i<columns;i++)for(let row=0;row<2;row++)soft(back,-inner/2+(i+.5)*cell,.035+row*.125,.0,cell+.012,.135,.07,fabric,'upholstery',.04);
  // Two loose square cushions in the same bouclé, as on the product photograph.
  for(const side of [-1,1]){const pillow=soft(g,side*(inner/2-.25),.36,-.17,.46,.42,.13,fabric,'upholstery',.065);pillow.rotation.x=-.25;pillow.rotation.z=side*.12;}
  return g;
 }

 // Colour textures drawn pixel by pixel, so they also build outside a browser.
 function paintTexture(width,height,colourAt,repeat=null){
  const texels=new Uint8Array(width*height*4),c=new THREE.Color();
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
   colourAt((col+.5)/width,(row+.5)/height,c);const i=(row*width+col)*4;
   texels[i]=Math.round(THREE.MathUtils.clamp(c.r,0,1)*255);texels[i+1]=Math.round(THREE.MathUtils.clamp(c.g,0,1)*255);texels[i+2]=Math.round(THREE.MathUtils.clamp(c.b,0,1)*255);texels[i+3]=255;
  }
  const map=new THREE.DataTexture(texels,width,height);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;
  if(repeat){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(...repeat);}
  map.anisotropy=8;map.needsUpdate=true;return map;
 }
 // Bonsoirs percale "Rayure émeraude": every 17 cm a 2.6 cm group of emerald lines on
 // ecru, mirrored about a 6 mm band: the band, a 1.3 mm line, then three 1.2 mm lines.
 let stripeMap=null;
 function emeraldStripe(){
  if(stripeMap)return stripeMap;
  const emerald=new THREE.Color('#1f4a3e'),ecru=new THREE.Color('#e8decf');
  // Edges of the green lines in millimetres from the centre of a group.
  const lines=[[0,3],[3.6,4.9],[8.4,9.6],[10.2,11.4],[12,13.2]];
  stripeMap=paintTexture(680,2,(u,v,c)=>{const mm=Math.abs(u*170-85);let cover=0;
   for(const [a,b] of lines)cover=Math.max(cover,THREE.MathUtils.clamp(Math.min(mm-a+.125,b-mm+.125)/.25,0,1));
   c.copy(ecru).lerp(emerald,cover);},[1/.17,1]);
  return stripeMap;
 }
 function percale(){const m=cloneProjected(materials.linen);m.color.set('#ffffff');m.map=emeraldStripe();m.roughness=.9;m.bumpScale=.35;return boxProject(m,{space:'local',grain:'z'});}
 // Double bed dressed in that set: a fitted sheet on the mattress, a 200 x 200 duvet that
 // falls about 20 cm over each side and over the foot, and two 65 x 65 pillowcases.
 function stripedBed(w,d){
  const g=new THREE.Group(),cloth=percale();
  for(const x of [-w/2+.1,w/2-.1])for(const z of [-d/2+.12,d/2-.12])rod(g,[x,.02,z],[x,.20,z],.027,.025);
  soft(g,0,.16,0,w,.22,d,materials.wood,'wood',.025);soft(g,0,.20,-d/2,w+.04,.78,.07,materials.wood,'wood',.025);
  soft(g,0,.38,0,w-.03,.24,d-.03,cloth,'bedding',.07);
  const cotton=drapedMaterial(cloth);
  for(const i of [-1,1])pillowCase(g,cotton,i*.37,-d/2,.65,.63,i<0?1:4);
  // Bend a single continuous duvet over both sides and the foot. The
  // radial bend at the corners keeps the extra cloth in a soft point.
  const start=-d/2+.659,foot=d/2+.24;
  function drape(u,v,side,fold){
   const x=u*(w/2+.20),z=fold?start+.084*(v+1):start+(v+1)*(foot-start)/2;
   const dx=Math.max(0,Math.abs(x)-w/2+.08),dz=Math.max(0,z-d/2+.08);
   const length=Math.hypot(dx,dz),radius=.115;
   const angle=Math.min(Math.PI/2,length/radius);
   const roll=radius*(1-Math.cos(angle))+Math.max(0,length-radius*Math.PI/2);
   const across=length?dx/length:0,along=length?dz/length:0;
   const ripple=.006*Math.sin(13*x+5*z)+.004*Math.sin(24*z-6*x)+.003*Math.cos(23*x+11*z);
   const wrinkles=.007*Math.sin(29*x+5*z+2*Math.cos(8*x))*Math.exp(-5*(z-start))
    +.008*Math.sin(32*z+9*x)*Math.abs(u)**5;
   const rise=Math.pow((1-u*u)*(1-v*v),.34);
   const loft=fold ? .012+.022*rise+side*(.004+.025*rise) : side*(.004+.033*rise);
   const bulge=loft+ripple+wrinkles;
   const tuck=length-(radius+bulge)*Math.sin(angle);
   const hem=.015*Math.sin(7*x)+.009*Math.sin(11*x+1);
   return [x-Math.sign(x)*across*tuck,.669-roll+bulge*Math.cos(angle),
    z-along*tuck+hem*Math.exp(-4*(z-start)),x+.007*Math.sin(6*z+8*x),z];
  }
  sewnPanels(g,'Duvet',cotton,64,52,(u,v,side)=>drape(u,v,side,false));
  sewnPanels(g,'Turned hem',cotton,64,12,(u,v,side)=>drape(u,v,side,true));
  return g;
 }
 // The Socialite Family "Classica" chair: 47.5 x 52 x 84 cm, seat 46 cm, a cantilevered
 // frame bent from one chromed tube (Ø 25 mm) carrying a seat pad and a back pad in
 // Roseanna leopard velvet jacquard. The origin is on the floor; the back is towards -z.
 let leopardMap=null;
 function leopard(){
  if(leopardMap)return leopardMap;
  let seed=7041;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const tile=.20,ground=new THREE.Color('#bca697'),peach=new THREE.Color('#d0a07c'),ink=new THREE.Color('#1a120e');
  // Dashes and commas follow a swirling fur direction; a few are broken rings.
  const spots=[];
  for(let i=0;i<380;i++){const x=random(),y=random(),flow=Math.sin(x*2*Math.PI*2+Math.cos(y*2*Math.PI)*1.4)*1.1+Math.cos(y*2*Math.PI*1)*.8;
   const size=(.0024+Math.pow(random(),2.4)*.0042)/tile;spots.push([x,y,flow+(random()-.5)*.6,size*(1.1+random()*.6),size*(.55+random()*.35),random()<.08,random()<.35?(random()-.5)*1.6:0]);}
  leopardMap=paintTexture(384,384,(u,v,c)=>{
   const cloud=.5+.25*Math.sin(2*Math.PI*(u*2+v))+.25*Math.sin(2*Math.PI*(v*3-u)+1.3);
   c.copy(ground).lerp(peach,THREE.MathUtils.smoothstep(cloud,.62,.95)*.35);
   for(const [x,y,turn,a,b,ring,bend] of spots){let dx=u-x,dy=v-y;dx-=Math.round(dx);dy-=Math.round(dy);if(Math.abs(dx)>a*1.3||Math.abs(dy)>a*1.3)continue;
    const cs=Math.cos(turn),sn=Math.sin(turn);let p=(dx*cs+dy*sn)/a,q=(dy*cs-dx*sn)/b;q-=bend*p*p;const r=p*p+q*q;
    if(ring?(r<1&&r>.42&&p>-.55):r<1){c.copy(ink);break;}}
  },[1/tile,1/tile]);
  return leopardMap;
 }
 function velvet(){const m=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:leopard(),roughness:.82,sheen:1,sheenColor:new THREE.Color('#f3e4d6'),sheenRoughness:.45});return boxProject(m,{space:'local',grain:'y'});}
 // A path through corner points, each corner rounded with the given radius.
 function bentTube(points,radius,tube){
  const path=new THREE.CurvePath(),v=points.map(p=>new THREE.Vector3(...p));let from=v[0];
  for(let i=1;i<v.length-1;i++){const a=v[i].clone().sub(v[i-1]).normalize(),b=v[i+1].clone().sub(v[i]).normalize(),r=Math.min(radius[i-1]??radius,v[i].distanceTo(v[i-1])/2,v[i].distanceTo(v[i+1])/2);
   const into=v[i].clone().addScaledVector(a,-r),out=v[i].clone().addScaledVector(b,r);path.add(new THREE.LineCurve3(from,into));path.add(new THREE.QuadraticBezierCurve3(into,v[i].clone(),out));from=out;}
  path.add(new THREE.LineCurve3(from,v[v.length-1]));
  return new THREE.TubeGeometry(path,320,tube,14,false);
 }
 // The Masie Viola 225832-790439. One continuous 25 mm cantilever frame.
 function viola(){
  const g=new THREE.Group();
  const cloth=materials.linen?cloneProjected(materials.linen):new THREE.MeshStandardMaterial({roughness:.92});
  cloth.name='Nori';cloth.color.set('#887843');
  const steel=new THREE.MeshStandardMaterial({name:'Polished steel',color:'#d8dadc',roughness:.18,metalness:.94});
  const foot=new THREE.MeshStandardMaterial({name:'Rubber',color:'#272421',roughness:.85});
  const rail=sign=>[[.201,.685,-.207],[.201,.378,-.164],[.2175,.378,.2275],[.2175,.018,.2275],[.2175,.018,-.2275]].map(([x,y,z])=>[x*sign,y,z]);
  mesh(g,bentTube([...rail(-1),...rail(1).reverse()],[.063,.055,.048,.045,.045,.048,.055,.063],.0125),steel,[0,0,0],'frame');
  for(const x of [-.216,.216])for(const z of [-.174,.178])
   soft(g,x,0,z,.028,.012,.043,foot,null,.004);
  // Round the corners in plan independently from the thin rolled edges.
  function pad(w,h,d,r,seat){
   const geo=softBoxGeometry(w,h,d,.012),pos=geo.attributes.position;
   const a=w/2-r,b=(seat?d:h)/2-r;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),v=seat?z:y;
    const dx=Math.max(0,Math.abs(x)-a),dv=Math.max(0,Math.abs(v)-b);
    const k=1-1/Math.max(1,Math.hypot(dx,dv)/r);
    const u=x-Math.sign(x)*dx*k,t=v-Math.sign(v)*dv*k;
    if(seat)pos.setXYZ(i,u,y-.012*(x/.225)**2,t);
    else pos.setXYZ(i,u,t,z+.026*(x/.22)**2);
   }
   geo.computeVertexNormals();
   return geo;
  }
  mesh(g,pad(.45,.05,.435,.048,true),cloth,[0,.395,.009],'upholstery');
  const back=mesh(g,pad(.44,.237,.044,.032,false),cloth,[0,.63125,-.2],'upholstery');
  back.rotation.x=-.14;
  return g;
 }
 function classica(){
  const g=new THREE.Group(),cloth=velvet(),glide=new THREE.MeshStandardMaterial({color:'#1b1b1b',roughness:.7}),t=.0125,y0=.008+t;
  const side=(sx,list)=>list.map(([x,y,z])=>[sx*x,y,z]);
  const left=side(-1,[[.205,.62,-.228],[.205,.375,-.19],[.22,.375,.205],[.22,y0,.205],[.22,y0,-.235]]);
  const right=side(1,[[.22,y0,-.235],[.22,y0,.205],[.22,.375,.205],[.205,.375,-.19],[.205,.62,-.228]]);
  mesh(g,bentTube([...left,...right],[.075,.06,.055,.05,.05,.05,.055,.06,.075],t),materials.chrome,[0,0,0],'frame');
  for(const x of [-.22,.22])for(const z of [-.20,.17])mesh(g,new THREE.BoxGeometry(.022,.008,.03),glide,[x,.004,z],null);
  soft(g,0,.38,.035,.475,.08,.455,cloth,'upholstery',.032);
  const back=soft(g,0,.565,-.228,.47,.27,.05,cloth,'upholstery',.02);back.rotation.x=-.12;back.position.y=.565+.135;
  return g;
 }
 // Yayoi Kusama yellow pumpkin print: black dots in rows on a yellow, seven-lobed pumpkin
 // against a black ground netted in ochre, on a cream A3 sheet (29.7 x 42 cm) titled
 // KUSAMA and signed, in a thin light-oak frame. It hangs with its back on the wall at
 // x = 0, facing +x; y is the height of its centre.
 let kusamaMap=null;
 function kusamaPoster(){
  if(kusamaMap)return kusamaMap;
  const paper=new THREE.Color('#f5efe3'),black=new THREE.Color('#171314'),net=new THREE.Color('#aa9871'),yellow=new THREE.Color('#f2c83c'),dot=new THREE.Color('#211108'),ink=new THREE.Color('#0d0b0b');
  // 5 x 7 capitals for the title.
  const font={K:['10001','10010','10100','11000','10100','10010','10001'],U:['10001','10001','10001','10001','10001','10001','01110'],S:['01111','10000','10000','01110','00001','00001','11110'],A:['00100','01010','10001','10001','11111','10001','10001'],M:['10001','11011','10101','10101','10001','10001','10001']};
  let seed=315;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const cells=[];for(let i=0;i<20;i++)for(let j=0;j<20;j++)cells.push([(i+.15+random()*.7)/20,(j+.15+random()*.7)/20]);
  kusamaMap=paintTexture(594,840,(u,v,c)=>{
   const top=1-v;c.copy(paper);
   // Title, centred along the top margin.
   if(top>.035&&top<.095){const word='KUSAMA',cw=.105,x0=.5-word.length*cw/2+.01,i=Math.floor((u-x0)/cw);
    if(i>=0&&i<word.length){const lx=(u-x0-i*cw)/(cw*.78),ly=(top-.035)/.06;if(lx<1){const g=font[word[i]][Math.min(6,Math.floor(ly*7))][Math.min(4,Math.floor(lx*5))];if(g==='1')c.copy(ink);}}return;}
   // Signature: a looping stroke under the panel.
   if(top>.915&&top<.985&&u>.32&&u<.68){const s=(u-.32)/.36,y=.95+.018*Math.sin(s*Math.PI*9)*Math.sin(s*Math.PI)+.006*Math.sin(s*31);if(Math.abs(top-y)<.0028)c.copy(ink);return;}
   const pu=(u-.066)/.865,pv=(top-.127)/.773;if(pu<0||pu>1||pv<0||pv>1)return;
   // Ground: black with an ochre net drawn on the edges between irregular cells.
   c.copy(black);{let d1=9,d2=9;for(const [x,y] of cells){let dx=pu-x,dy=pv*1.25-y*1.25;if(Math.abs(dx)>.12||Math.abs(dy)>.12)continue;const d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}if(d2-d1<.0045)c.copy(net);}
   // Stem: a short curved stroke rising up and to the left.
   const stem=t=>[.5-.13*t*t-.02*t,.23-.19*t];
   for(let k=0;k<=24;k++){const [sx,sy]=stem(k/24),w=.045-.022*k/24;if(Math.hypot(pu-sx,pv-sy)<w){c.copy(yellow);const dk=Math.hypot(((pu-sx)/w)*1.4,(k%3)-1);if(Math.hypot(pu-sx,(pv-sy)*1.3)<w*.45&&k%3===1)c.copy(dot);return;}}
   const tt=(pv-.20)/.72;if(tt<0||tt>1)return;
   const half=.415*Math.pow(Math.max(0,1-Math.pow(2*tt-1,4)),.5)*(.80+.20*tt),s=(pu-.5)/half;if(Math.abs(s)>=1)return;
   const phi=Math.asin(s),lobe=phi*7/Math.PI,l=lobe-Math.round(lobe),shade=.84+.16*Math.cos(phi)*(.85+.15*Math.cos(l*Math.PI));
   c.copy(yellow).multiplyScalar(shade);
   if(Math.abs(l)>.46){c.copy(dot);return;}
   // Dots in rows down each lobe, largest along its centre and smaller towards the ends.
   const across=l*4,col=Math.round(across),ring=Math.abs(col)/2,rowStep=.042*(.75+.25*Math.cos(l*Math.PI)),row=Math.round((tt*.72)/rowStep+(col%2)*.5)-(col%2)*.5;
   const r=.44*(1-ring*.55)*Math.sin(Math.PI*Math.min(1,Math.max(0,tt))**.9)*.9+.08;
   if(Math.hypot((across-col)*1.0,((tt*.72)/rowStep-row))<r*.95*Math.cos(phi)**.35)c.copy(dot);
  });
  return kusamaMap;
 }
 function kusama(){
  const g=new THREE.Group(),W=.297,H=.42,face=.018,depth=.022,oak=cloneProjected(materials.wood);oak.color.set('#d2b07c');
  const art=new THREE.MeshStandardMaterial({map:kusamaPoster(),roughness:.8});
  const plane=mesh(g,new THREE.PlaneGeometry(W,H),art,[depth-.006,0,0],null);plane.rotation.y=Math.PI/2;plane.castShadow=false;
  for(const s of [-1,1]){mesh(g,new THREE.BoxGeometry(depth,face,W+face*2),oak,[depth/2,s*(H+face)/2,0],'frame');mesh(g,new THREE.BoxGeometry(depth,H,face),oak,[depth/2,0,s*(W+face)/2],'frame');}
  mesh(g,new THREE.BoxGeometry(.004,H,W),new THREE.MeshStandardMaterial({color:'#8b7d6a',roughness:1}),[.002,0,0],null);
  return g;
 }
 // The print as a piece: its centre 1.45 m above the floor, its back at the origin.
 function kusamaPrint(height=1.45){const g=new THREE.Group(),print=kusama();print.position.y=height;g.add(print);return g;}
 // Portable projector, in metres. The lens faces local +Z.
 function turntable(){
  const g=new THREE.Group();
  const finish=(color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const black=finish(0x19191b,.42),felt=finish(0x101012,.94),steel=finish(0x999ca2,.24,.85);
  const graphite=finish(0x303035,.27,.54),ivory=finish(0xfaf6eb,.36);
  const disk=(x,y,z,r,h,m)=>mesh(g,new THREE.CylinderGeometry(r,r,h,64),m,[x,y,z]);
  for(const x of [-.174,.174])for(const z of [-.145,.145])disk(x,.007,z,.018,.014,felt);
  soft(g,0,.014,0,.42,.026,.36,black,null,.001);
  disk(-.041,.051,0,.153,.018,graphite);
  disk(-.041,.061,0,.151,.002,felt);
  disk(-.041,.066,0,.0018,.011,steel);
  // Tonearm bearing, counterweight, cartridge and lift lever.
  disk(.145,.047,-.093,.036,.014,black);
  disk(.145,.064,-.093,.017,.024,graphite);
  disk(.145,.078,-.093,.011,.014,black);
  rod(g,[.145,.081,-.148],[.145,.081,.087],.004,.0038,graphite,null);
  rod(g,[.145,.081,-.149],[.145,.081,-.123],.014,.014,black,null);
  rod(g,[.145,.081,-.127],[.145,.081,-.125],.0143,.0143,steel,null);
  soft(g,.145,.074,.097,.014,.006,.028,black,null,.001);
  soft(g,.145,.067,.105,.01,.007,.013,ivory,null,.001);
  rod(g,[.15,.079,.09],[.165,.085,.098],.001,.001,steel,null);
  soft(g,.145,.04,.021,.009,.038,.007,black,null,.001);
  for(const z of [.029,.074]){
   disk(.181,.042,z,.015,.004,black);
   disk(.181,.049,z,.012,.012,graphite);
   disk(.181,.055,z,.0118,.001,steel);
   soft(g,.181,.0555,z-.006,.0008,.0003,.009,black,null,.0001);
  }
  disk(.181,.042,.119,.009,.004,steel);
  disk(.181,.044,.119,.006,.002,black);
  const lid=new THREE.Group();
  lid.name='dust-cover';lid.position.set(0,.04,-.179);g.add(lid);
  const acrylic=finish(0xcddbe3,.12);
  Object.assign(acrylic,{transparent:true,opacity:.115,depthWrite:false,side:THREE.DoubleSide});
  const edge=new THREE.LineBasicMaterial({color:0x9ba4ad,transparent:true,opacity:.54});
  function sheet(x,y,z,w,h,d){
   const pane=mesh(lid,new THREE.BoxGeometry(w,h,d),acrylic,[x,y,z]);
   pane.castShadow=pane.receiveShadow=false;
   pane.add(new THREE.LineSegments(new THREE.EdgesGeometry(pane.geometry),edge));
  }
  sheet(0,.084,.179,.418,.002,.358);
  for(const z of [.001,.357])sheet(0,.0415,z,.418,.083,.002);
  for(const sign of [-1,1]){
   sheet(sign*.208,.0415,.179,.002,.083,.354);
   soft(g,sign*.15,.04,-.171,.028,.012,.012,black,null,.002);
   soft(lid,sign*.201,0,.351,.006,.004,.006,black,null,.001);
  }
  return g;
 }
 function projector(){
  const g=new THREE.Group(),head=new THREE.Group();
  const finish=(color,roughness=.45,metalness=.1)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const shell=finish(0xe5ddd7),rim=finish(0xbeb3a8,.32,.55),grille=finish(0x867f79),black=finish(0x201e22),glass=finish(0x192139,.09,.55);
  const drum=(parent,y,radius,h,material)=>mesh(parent,new THREE.CylinderGeometry(radius,radius,h,48),material,[0,y,0]);
  drum(g,.022,.044,.042,grille);
  for(const y of [.002,.043])drum(g,y,.045,.004,shell);
  drum(g,.045,.041,.001,rim);
  // Tile one perforation around the speaker instead of modelling thousands of holes.
  const pixels=new Uint8Array(16*16*4);
  for(let i=0;i<256;i++){
   const hole=Math.hypot(i%16-7.5,Math.floor(i/16)-7.5)<4.8;
   pixels.set(hole?[48,44,43,255]:[227,221,214,255],i*4);
  }
  const holes=new THREE.DataTexture(pixels,16,16);
  holes.wrapS=holes.wrapT=THREE.RepeatWrapping;
  holes.repeat.set(196,28);
  holes.colorSpace=THREE.SRGBColorSpace;
  holes.generateMipmaps=true;
  holes.minFilter=THREE.LinearMipmapLinearFilter;
  holes.magFilter=THREE.LinearFilter;
  holes.needsUpdate=true;
  const speaker=finish(0xffffff,.48,.23);
  speaker.map=holes;
  mesh(g,new THREE.CylinderGeometry(.0441,.0441,.037,64,1,true),speaker,[0,.0225,0]);
  soft(g,-.0435,.002,0,.008,.134,.025,shell,null,.002);
  const power=drum(g,.015,.003,.001,rim);power.position.x=-.047;power.rotation.z=Math.PI/2;
  soft(g,-.047,.005,0,.001,.002,.008,black,null,.0005);
  const cord=new THREE.CatmullRomCurve3([[-.046,.107,-.01],[-.046,.095,-.027],[-.046,.038,-.029],[-.046,.026,-.035],[-.046,.038,-.04],[-.046,.098,-.035],[-.046,.11,-.01]].map(v=>new THREE.Vector3(...v)));
  mesh(g,new THREE.TubeGeometry(cord,24,.0013,6,false),grille,[0,0,0]);
  soft(g,-.045,.04,-.034,.005,.012,.016,finish(0xe57551),null,.002);
  g.add(head);
  head.position.set(.004,.1235,0);
  drum(head,0,.0435,.154,shell);
  drum(head,.077,.042,.002,rim);
  drum(head,.0785,.040,.002,black);
  drum(head,.0795,.0395,.0008,shell);
  const hinge=drum(g,.125,.012,.007,rim);
  hinge.position.x=-.041;hinge.rotation.z=Math.PI/2;
  const bezel=drum(head,.080,.017,.001,black);
  bezel.position.set(.011,.080,-.012);
  const lens=drum(head,.080,.0145,.001,glass);
  lens.position.set(.011,.0809,-.012);lens.name='projector-lens';
  const sensor=drum(head,.080,.003,.001,rim);sensor.position.set(-.021,.080,-.014);
  const pupil=drum(head,.0809,.0015,.001,black);pupil.position.set(-.021,.0809,-.014);
  soft(head,.009,.0799,.032,.009,.0008,.004,black,null,.0004);
  for(let i=0;i<36;i++){
   const a=i*Math.PI/36;
   const slot=drum(head,.0769,.0008,.001,black);
   slot.position.set(.041*Math.cos(a),.077,-.041*Math.sin(a));
  }
  for(let i=0;i<6;i++)soft(head,0,.0799,.007+i*.0045,.063-i*.005,.0006,.0023,black,null,.0003);
  return g;
 }
 // A two-slot toaster in brushed steel, 30 x 17 x 19 cm, its long side to the room.
 function toaster(){
  const g=new THREE.Group(),finish=(color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const steel=finish('#d3d6d7',.32,.45),black=finish('#1b1b1c',.45),slot=finish('#0b0b0b',.9),light=finish('#e9e9e6',.5);
  for(const x of [-.115,.115])for(const z of [-.055,.055])mesh(g,new THREE.CylinderGeometry(.009,.009,.008,20),black,[x,.004,z]);
  // Dark end caps and base, with the steel shell between them.
  soft(g,0,.008,0,.29,.018,.166,black,null,.008);
  soft(g,-.0025,.02,0,.255,.166,.17,steel,'metal',.03);
  for(const x of [-.137,.132])soft(g,x,.018,0,.026,.168,.164,black,null,.012);
  for(const z of [-.034,.034]){
   soft(g,-.0025,.184,z,.205,.004,.034,black,null,.001);
   soft(g,-.0025,.187,z,.195,.003,.025,slot,null,.0008);
  }
  // Lever in its track, browning dial and three buttons on the right-hand end.
  mesh(g,new THREE.BoxGeometry(.0015,.085,.007),slot,[.1452,.125,0]);
  soft(g,.1455,.148,0,.009,.012,.036,steel,'metal',.003);
  const dial=mesh(g,new THREE.CylinderGeometry(.015,.016,.004,32),steel,[.147,.05,.035],'metal');dial.rotation.z=-Math.PI/2;
  mesh(g,new THREE.BoxGeometry(.0006,.011,.002),black,[.1494,.055,.035]);
  for(const y of [.038,.052,.066])mesh(g,new THREE.BoxGeometry(.002,.007,.018),light,[.1455,y,-.035]);
  return g;
 }
 // Babyzen YOYO 6+ on the black frame, 86 x 44 x 106 cm open. The side view is traced from
 // the maker's profile photo: at() turns its pixels into metres, the child facing +z.
 function yoyo(){
  const g=new THREE.Group(),body=new THREE.Group(),at=(px,py)=>[(988-py)*.0010816,(px-408)*.0010816];
  const finish=(color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const frame=finish('#17181a',.42,.35),grip=finish('#0f0f10',.85),white=finish('#e8e9ea',.45),strap=finish('#3b3634',.9),grey=finish('#6b6d70',.8);
  const cloth=color=>{const m=finish(color,.92);m.side=THREE.DoubleSide;if(materials.rug?.bumpMap){m.bumpMap=materials.rug.bumpMap;m.bumpScale=.5;}return m;};
  const taupe=cloth('#9d8b7b'),seam=finish('#bdada0',.9),black=cloth('#1c1c1e');
  const tube=(points,r,material,part)=>mesh(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x,px,py])=>new THREE.Vector3(x,...at(px,py)))),72,r,12,false),material,[0,0,0],part);
  // A side profile given in photo pixels, extruded across the pushchair.
  const panel=(points,width,material,part,x=0,bevel=.008,smooth=false)=>{
   let outline=points.map(([px,py])=>{const [y,z]=at(px,py);return new THREE.Vector2(-z,y);});
   if(smooth)outline=new THREE.CatmullRomCurve3(outline.map(v=>new THREE.Vector3(v.x,v.y,0)),true).getPoints(64).slice(0,-1).map(v=>new THREE.Vector2(v.x,v.y));
   const shape=new THREE.Shape(outline);
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:width-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:4});
   geometry.translate(0,0,-(width-2*bevel)/2);geometry.rotateY(Math.PI/2);
   return mesh(body,geometry,material,[x,0,0],part);
  };
  for(const s of [-1,1]){
   tube([[s*.176,345,610],[s*.176,250,405],[s*.174,200,310],[s*.168,112,130]],.0125,frame);
   // Armrest running down into the front leg, and the arched rear leg behind it.
   tube([[s*.186,335,556],[s*.190,450,556],[s*.190,560,588],[s*.188,645,650],[s*.182,710,735],[s*.173,758,812]],.0135,frame);
   soft(body,s*.188,at(450,570)[0],at(450,570)[1],.024,.026,.20,frame,null,.012).rotation.x=.10;
   tube([[s*.180,600,625],[s*.184,480,632],[s*.188,370,665],[s*.190,300,718],[s*.188,258,790],[s*.186,250,880]],.0125,frame);
   const joint=mesh(body,new THREE.CylinderGeometry(.027,.027,.03,32),frame,[s*.192,...at(320,698)]);joint.rotation.z=Math.PI/2;
   const badge=mesh(body,new THREE.CylinderGeometry(.008,.008,.0315,20),white,[s*.192,...at(320,690)]);badge.rotation.z=Math.PI/2;
   const hub=mesh(body,new THREE.CylinderGeometry(.021,.021,.034,28),frame,[s*.180,...at(207,318)]);hub.rotation.z=Math.PI/2;
   // Swivel housing and fork of the front wheel.
   mesh(body,new THREE.CylinderGeometry(.0165,.021,.075,24),frame,[s*.172,...at(764,825)]);
   rod(body,[s*.172,...at(778,852)],[s*.172,...at(730,925)],.02,.014,frame,null);
   for(const [px,py,x] of [[235,923,.203],[730,926,.172]]){
    const tyre=mesh(body,new THREE.CylinderGeometry(.067,.067,.032,48),grip,[s*x,...at(px,py)]);tyre.rotation.z=Math.PI/2;
    const disc=mesh(body,new THREE.CylinderGeometry(.054,.054,.0335,48),white,[s*x,...at(px,py)]);disc.rotation.z=Math.PI/2;
   }
   // Black mesh side of the seat, and the elastic edge up to the canopy.
   panel([[262,345],[300,385],[570,585],[540,625],[380,625],[330,545]],.006,black,null,s*.168,.002);
  }
  // One-piece handle: foam grip over the arch, a central post and the wrist loop.
  tube([[-.168,112,130],[-.162,72,72],[-.128,46,32],[-.06,34,20],[.06,34,20],[.128,46,32],[.162,72,72],[.168,112,130]],.0165,grip);
  tube([[0,36,22],[0,80,75],[0,140,150]],.009,frame);
  tube([[0,36,40],[.004,26,110],[.012,14,190],[.010,28,222],[-.004,42,190],[-.004,36,110],[0,34,40]],.0035,grey);
  for(const [px,py,w] of [[250,870,.36],[318,700,.36],[690,735,.34],[250,400,.34]])rod(body,[-w/2,...at(px,py)],[w/2,...at(px,py)],.009,.009,frame,null);
  // Shopping basket, slung between the legs.
  panel([[430,682],[560,702],[672,740],[738,792],[700,830],[620,868],[520,892],[420,896],[320,878],[268,835],[285,775],[345,712]],.325,black,null,0,.03,true);
  // Seat: a black shell, the padded taupe liner with its cross seams, and the footrest lip.
  panel([[262,352],[430,612],[560,618],[600,640],[400,645],[340,600],[250,400]],.32,black,null,0,.006);
  panel([[272,345],[290,342],[432,585],[455,600],[560,578],[600,580],[630,605],[618,624],[560,622],[425,628]],.285,taupe,'upholstery',0,.009);
  for(const [a,b] of [[330,424],[362,480],[394,535]])rod(body,[-.135,...at(a-6,b-15)],[.135,...at(a-6,b-15)],.0022,.0022,seam,null);
  // Five-point harness and its buckle.
  for(const s of [-1,1]){
   tube([[s*.055,303,372],[s*.052,350,452],[s*.038,398,535],[s*.012,436,574]],.012,strap);
   tube([[s*.13,425,584],[s*.07,442,580],[s*.012,446,578]],.010,strap);
  }
  tube([[0,440,574],[0,470,580],[0,505,586]],.012,strap);
  soft(body,0,at(446,590)[0],at(446,590)[1],.05,.022,.04,grip,null,.009);
  // The 6+ canopy: fabric stretched over bows that all start at the side hinges.
  const bows=[[132,130,232,318,.166],[305,82,235,318,.182],[504,178,262,320,.188],[497,290,290,322,.186]];
  const bowAt=(k,t,out=0)=>{
   const i=Math.min(bows.length-2,Math.floor(k)),f=k-i,a=bows[i],b=bows[i+1],mix=j=>a[j]*(1-f)+b[j]*f;
   const across=-Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.62,up=Math.sin(t)**.72*(1-(i<2?.055:.0)*Math.sin(Math.PI*f)*Math.sin(t));
   return new THREE.Vector3(across*(mix(4)+out),...at(mix(2)+(mix(0)-mix(2))*up,mix(3)+(mix(1)-mix(3))*up));
  };
  const rows=36,columns=40,positions=[],index=[];
  for(let r=0;r<=rows;r++)for(let c=0;c<=columns;c++)positions.push(...bowAt(r/rows*3,Math.PI*c/columns).toArray());
  for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){const i=r*(columns+1)+c;index.push(i,i+1,i+columns+1,i+1,i+columns+2,i+columns+1);}
  const canopy=new THREE.BufferGeometry();canopy.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  canopy.setAttribute('uv',new THREE.Float32BufferAttribute(positions.filter((_,i)=>i%3!==2).map(v=>v*4),2));canopy.setIndex(index);canopy.computeVertexNormals();
  mesh(body,canopy,taupe,[0,0,0],'upholstery').name='canopy';
  for(const k of [1,2,3]){const line=Array.from({length:41},(_,i)=>bowAt(k,Math.PI*i/40,.0008));mesh(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line),80,.0021,8,false),k===3?black:seam,[0,0,0]);}
  // The back flap hanging behind the frame.
  panel([[134,132],[112,182],[78,325],[86,385],[196,450],[232,424],[222,375],[196,310]],.33,taupe,'upholstery',0,.022,true);
  // Seat the traced model exactly in its published envelope.
  g.add(body);const box=new THREE.Box3().setFromObject(body,true),size=box.getSize(new THREE.Vector3());
  body.scale.set(.44/size.x,1.06/size.y,.86/size.z);
  body.position.set(-(box.min.x+box.max.x)/2*body.scale.x,-box.min.y*body.scale.y,-(box.min.z+box.max.z)/2*body.scale.z);
  return g;
 }
 return {toaster,yoyo,turntable,projector,magda,vintageSideboard,viola,angsjon,stacker,teddies,babyGym,toyTrain,stripedBed,classica,kusama,kusamaPrint,auron,wallDesk,proDisplay,macbook,drawerUnit,lantern,wallLamp,curtain,cot,birds,storklinta,carmo,togo,beads,lacquerWardrobe,woodWardrobe,sofa,loungeSofa,foldingArmchair,tableLamp,sideTableWithLamp,chair,armDiningChair,bed,table,extendingTable,glassCoffeeTable,wardrobe,stool,rug,plant,floorLamp,pendant,vase,books,bowl};
}
// Each editable part gets private material instances; adjacent chairs never share tint.
export function isolateFurnitureMaterials(object){const clones=new Map(),parts={};object.traverse(mesh=>{const part=mesh.userData.furniturePart;if(!mesh.isMesh||!part)return;const key=part+':'+mesh.material.uuid;if(!clones.has(key)){const m=cloneProjected(mesh.material);
 // Only offset private opaque finishes. Shared materials and glass keep
 // their original depth settings, even when a piece is duplicated.
 if(!m.transparent&&!m.polygonOffset){
  m.polygonOffset=true;
  m.polygonOffsetUnits=-4*(1+(object.id+clones.size)%3);
 }
 clones.set(key,m);(parts[part]??=[]).push({material:m,original:m.color.clone()});}mesh.material=clones.get(key);});return parts;}
export function applyFurnitureColours(parts,colours={}){for(const [part,entries] of Object.entries(parts))for(const {material,original} of entries){material.color.copy(original);if(colours[part])material.color.set(colours[part]);}}

// Table-local clearances keep the arms outside the apron and clear of adjacent seats.
export function diningChairPlaces(x,z,angle,extended,legacy=false){
 const half=(extended?EXTENDING_TABLE.extendedLength:EXTENDING_TABLE.length)/2;
 const side=legacy?.51:.65,offset=legacy?.29:half*.5,end=half+(legacy?.06:.23);
 const c=Math.cos(angle),s=Math.sin(angle);
 const at=(u,v,turn)=>({x:x+u*c+v*s,z:z-u*s+v*c,angle:angle+turn});
 return {
  'chair-west-0':at(-side,-offset,Math.PI/2),'chair-west-1':at(-side,offset,Math.PI/2),
  'chair-east-0':at(side,-offset,-Math.PI/2),'chair-east-1':at(side,offset,-Math.PI/2),
  'chair-east-2':at(0,-end,0),'chair-west-2':at(0,end,Math.PI)
 };
}

export function tidyDiningLayout(items,extended=false){
 const table=items.find(i=>i?.id==='dining-table');
 if(!table||table.removed)return items;
 const {x,z,angle}=table,c=Math.cos(angle),s=Math.sin(angle);
 const old=diningChairPlaces(x,z,angle,extended,true),places=diningChairPlaces(x,z,angle,extended);
 const half=(extended?EXTENDING_TABLE.extendedLength:EXTENDING_TABLE.length)/2;
 return items.flatMap(item=>{
  if(!item||item.removed)return [item];
  const dx=item.x-x,dz=item.z-z;
  const inside=Math.abs(dx*c-dz*s)<EXTENDING_TABLE.width/2&&Math.abs(dx*s+dz*c)<half;
  if(inside&&/^armchair-/.test(item.of||item.id))return item.of?[]:[{...item,removed:true}];
  if(inside&&/^chair-(east|west)-/.test(item.of))return [];
  const prev=old[item.id];
  if(prev&&(inside||Math.hypot(item.x-prev.x,item.z-prev.z)<.015))return [{...item,...places[item.id]}];
  return [item];
 });
}

// Metres in the apartment's X/Z frame. The table runs along local Z.
export const livingPresets=[
 {name:'Au quotidien',note:'Recommandé · 4 places près de la cuisine, canapés face à face.',table:[12.12,4.64]},
 {name:'Dîner à six',note:'Table dépliée · 6 places et un trajet plus court pour servir.',table:[11.65,4.64],extended:true},
 {name:'Repas près des fenêtres',note:'4 places près des fenêtres et salon en L.',table:[10.18,6.91],window:true}
];

export function livingArrangement(preset,current){
 const {name,table:[x,z],extended=false,window:byWindow}=preset;
 const quarter=Math.PI/2,items=new Map(current.map(item=>[item.id,item]));
 function place(id,x,z,angle=0,group=null){
  const copy=id.split('~');
  items.set(id,{id,x,z,angle,group,...(items.get(id)?.purchase?{purchase:items.get(id).purchase}:{}),...(copy.length>1?{of:copy[0]}:{})});
 }
 place('dining-table',x,z,quarter,'dining');
 for(const [id,p] of Object.entries(diningChairPlaces(x,z,quarter,extended))){
  place(id,p.x,p.z,p.angle,'dining');
  if(!extended&&id.endsWith('-2'))items.get(id).removed=true;
 }
 // Only replace the standard lounge set. Leave extra user copies intact.
 for(const id of ['sofa-living','rug-living','armchair-north','armchair-south','lamp-living']){
  const old=items.get(id);
  if(old)items.set(id,{...old,removed:true,group:null});
 }
 if(byWindow){
  place('sofa-carmo~1',13.12,6.53,-quarter);
  place('sofa-togo~1',11.92,5.04);
  place('coffee-table',11.98,6.5);
  place('rug-beads~1',12.22,5.69,quarter);
  place('rug-beads~2',12.22,7.29,quarter);
  place('side-table-lamp',13.1,5.04);
  place('plant-living',11.45,8.05);
 }else{
  place('sofa-carmo~1',10.15,6.94,quarter);
  place('sofa-togo~1',12.49,6.94,-quarter);
  place('coffee-table',11.29,6.94);
  place('rug-beads~1',10.52,6.94);
  place('rug-beads~2',12.12,6.94);
  place('side-table-lamp',12.52,7.94);
  place('plant-living',13.16,6.03);
 }
 place('light-patraix-0',x,z);
 const coffee=items.get('coffee-table');
 place('light-patraix-1',coffee.x,coffee.z);
 // Keep the occupants clear of the new seats without moving anyone in other rooms.
 for(const [id,px,pz] of [['person',9.38,4.46],['person-nathan',11.46,3.43]]){
  const person=items.get(id);
  if(person&&person.x>8.63&&person.z>3.9)items.set(id,{...person,x:px,z:pz,pose:'stand',seat:undefined});
 }
 return {name,furniture:[...items.values()],diningTable:{extended}};
}
