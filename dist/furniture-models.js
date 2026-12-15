import * as THREE from './vendor/three.module.js';
import {boxProject,cloneProjected} from './surface-materials.js?v=340b5afd43cb';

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
 function bed(w,d){const g=new THREE.Group();for(const x of [-w/2+.1,w/2-.1])for(const z of [-d/2+.12,d/2-.12])rod(g,[x,.02,z],[x,.20,z],.027,.025);
 soft(g,0,.16,0,w,.22,d,materials.wood,'wood',.025);soft(g,0,.38,0,w-.03,.24,d-.03,materials.linen,'bedding',.07);
 soft(g,0,.20,-d/2,w+.04,.78,.07,materials.wood,'wood',.025);
 soft(g,0,.62,.18,w-.04,.10,d-.52,materials.linen,'bedding',.065);
 const count=w>1.2?2:1;for(let i=0;i<count;i++){const pillow=soft(g,(i-(count-1)/2)*w/count,.64,-d/2+.32,w/count-.14,.13,.43,materials.linen,'bedding',.06);pillow.rotation.y=(i%2?.025:-.025);}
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
 const lamp=tableLamp();lamp.position.y=t.height;g.add(lamp);g.userData.lamp=lamp.userData.lamp;return g;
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
 function carmo(){
  const g=new THREE.Group(),fabric=cloneProjected(materials.cloth||materials.wood);
  fabric.color.set('#737457');
  const foot=new THREE.MeshStandardMaterial({color:'#302f2b',roughness:.48});
  const pipe=fabric.clone();pipe.color.multiplyScalar(.72);
  for(const x of [-1.08,-.24,.44,1.08])for(const z of [-.38,.38])
   mesh(g,new THREE.CylinderGeometry(.032,.025,.05,16),foot,[x,.025,z]);
  soft(g,-1.05,.05,0,.22,.66,.91,fabric,'upholstery',.05);
  for(let i=0;i<3;i++){
   const x=-.59+i*.70+(i===2 ? .001 : 0);
   soft(g,x,.05,.118,.698,.37,.674,fabric,'upholstery',.055);
   soft(g,x,.05,-.335,.698,.66,.24,fabric,'upholstery',.052);
   // Cord along the rounded front edges of the three cushions.
   const outline=new THREE.Shape();
   outline.moveTo(-.29,.366);outline.lineTo(.29,.366);
   outline.quadraticCurveTo(.345,.366,.345,.31);outline.lineTo(.345,.06);
   outline.quadraticCurveTo(.345,.001,.29,.001);outline.lineTo(-.29,.001);
   outline.quadraticCurveTo(-.345,.001,-.345,.06);outline.lineTo(-.345,.31);
   outline.quadraticCurveTo(-.345,.366,-.29,.366);
   const path=new THREE.CatmullRomCurve3(outline.getSpacedPoints(72).slice(0,-1).map(p=>new THREE.Vector3(p.x,p.y,0)),true);
   mesh(g,new THREE.TubeGeometry(path,96,.003,6,true),pipe,[x,.05,.42],'upholstery');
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
 function wallDesk(width=2.72,depth=.60,height=.73){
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
 return {wallDesk,proDisplay,macbook,drawerUnit,lantern,wallLamp,curtain,cot,birds,storklinta,carmo,togo,beads,lacquerWardrobe,woodWardrobe,sofa,loungeSofa,foldingArmchair,tableLamp,sideTableWithLamp,chair,armDiningChair,bed,table,extendingTable,glassCoffeeTable,wardrobe,stool,rug,plant,floorLamp,pendant,vase,books,bowl};
}
// Each editable part gets private material instances; adjacent chairs never share tint.
export function isolateFurnitureMaterials(object){const clones=new Map(),parts={};object.traverse(mesh=>{const part=mesh.userData.furniturePart;if(!mesh.isMesh||!part)return;const key=part+':'+mesh.material.uuid;if(!clones.has(key)){const m=cloneProjected(mesh.material);clones.set(key,m);(parts[part]??=[]).push({material:m,original:m.color.clone()});}mesh.material=clones.get(key);});return parts;}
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
