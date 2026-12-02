import * as THREE from './vendor/three.module.js';
import {softBoxGeometry} from './furniture-models.js?v=f02cbd067803';

// A young woman with long brown hair, 1.65 m tall, as a scale figure. Dimensions are
// metres; she faces +z and stands on y = 0. Everything is built from lofted rings so the
// body stays smooth, closed (it can be section-cut) and light enough for phones.
export const CHARACTER_HEIGHT=1.655;
export const CHARACTER_POSES=['stand','sit'];
const HIP=.845,HEAD_CENTRE=new THREE.Vector3(0,1.585,-.004);

// Closed skin through rings of points. Rings are ordered along the body part; the seam
// is doubled for clean texture wrapping and its normals are welded afterwards.
function skin(rings){
const count=rings[0].length,positions=[],uvs=[],indices=[],centre=ring=>ring.reduce((sum,p)=>sum.add(p),new THREE.Vector3()).divideScalar(count);
let travelled=0,previous=null;const row=count+1;
rings.forEach(ring=>{const c=centre(ring);if(previous)travelled+=c.distanceTo(previous);previous=c;for(let j=0;j<=count;j++){const p=ring[j%count];positions.push(p.x,p.y,p.z);uvs.push(j/count,travelled);}});
const first=centre(rings[0]),last=centre(rings[rings.length-1]),a=positions.length/3,b=a+1;
positions.push(first.x,first.y,first.z,last.x,last.y,last.z);uvs.push(.5,0,.5,travelled);
for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++){const A=i*row+j,B=A+1,C=A+row,D=C+1;indices.push(A,C,D,A,D,B);}
for(let j=0;j<count;j++){indices.push(a,j,j+1);const top=(rings.length-1)*row;indices.push(b,top+j+1,top+j);}
const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
const normal=geometry.attributes.normal,n=new THREE.Vector3(),m=new THREE.Vector3();
for(let i=0;i<rings.length;i++){n.fromBufferAttribute(normal,i*row).add(m.fromBufferAttribute(normal,i*row+count)).normalize();normal.setXYZ(i*row,n.x,n.y,n.z);normal.setXYZ(i*row+count,n.x,n.y,n.z);}
return geometry;
}
// Elliptical rings stacked along y: [y, halfWidth, halfDepth, zOffset=0, xOffset=0].
function loft(sections,segments=22){
return skin([...sections].sort((p,q)=>p[0]-q[0]).map(([y,rx,rz,z=0,x=0])=>Array.from({length:segments},(_,j)=>{const a=-Math.PI/2+j/segments*Math.PI*2;return new THREE.Vector3(x+Math.cos(a)*rx,y,z+Math.sin(a)*rz);})));
}
// A flat lock of hair swept along a path; it lies against the head and shoulders.
function lock(points,width,thickness,segments=18,sides=8){
const curve=new THREE.CatmullRomCurve3(points,false,'centripetal'),rings=[],side=new THREE.Vector3(1,0,0),out=new THREE.Vector3(),tangent=new THREE.Vector3();
for(let i=0;i<=segments;i++){const t=i/segments,p=curve.getPoint(t);curve.getTangent(t,tangent);
out.set(p.x-HEAD_CENTRE.x,Math.max(0,p.y-HEAD_CENTRE.y),p.z-HEAD_CENTRE.z);if(out.lengthSq()<1e-8)out.set(0,1,0);out.normalize();
const s=new THREE.Vector3().crossVectors(tangent,out);if(s.lengthSq()<1e-6)s.copy(side);s.normalize();side.copy(s);const n=new THREE.Vector3().crossVectors(s,tangent).normalize();
const tip=t<.58?1:1-Math.pow((t-.58)/.42,1.7)*.9,w=width*Math.min(1,.55+t*3)*tip/2,h=thickness*Math.min(1,.5+t*3)*(.35+.65*tip)/2;
rings.push(Array.from({length:sides},(_,k)=>{const a=k/sides*Math.PI*2;return p.clone().addScaledVector(s,Math.cos(a)*w).addScaledVector(n,Math.sin(a)*h);}));}
return skin(rings);
}
function merge(geometries){
const positions=[],normals=[],uvs=[],indices=[];let offset=0;
for(const g of geometries){positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);uvs.push(...g.attributes.uv.array);for(const i of g.index.array)indices.push(i+offset);offset+=g.attributes.position.count;g.dispose();}
const merged=new THREE.BufferGeometry();merged.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));merged.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));merged.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));merged.setIndex(indices);return merged;
}

// Head profile: [y, halfWidth, halfDepth, zOffset]. The chin leads, the crown trails.
const HEAD=[[1.437,.016,.02,.044],[1.452,.036,.044,.03],[1.476,.054,.066,.018],[1.508,.0655,.081,.012],[1.548,.0715,.0895,.008],[1.59,.0735,.0925,.004],[1.624,.066,.084,0],[1.646,.044,.058,0],[1.657,.014,.018,0]];
// The skull section at a height, interpolated smoothly between the profile rows.
function headRow(y){let i=1;while(i<HEAD.length-1&&HEAD[i][0]<y)i++;const a=HEAD[i-1],b=HEAD[i],u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),t=u*u*(3-2*u);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];}
// Relief of the face in metres, forward of the plain skull: sunken eye sockets under a brow
// ridge, cheekbones, the root of the nose, the mound of the mouth and a chin.
function relief(x,y){const g=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
return -.006*(g(.031,1.55,.019,.014)+g(-.031,1.55,.019,.014))+.003*g(0,1.581,.055,.011)+.0032*(g(.047,1.518,.024,.022)+g(-.047,1.518,.024,.022))+.0075*g(0,1.519,.0085,.017)+.005*g(0,1.546,.0055,.024)+.003*g(0,1.479,.026,.013)+.0045*g(0,1.45,.022,.012)-.002*(g(.068,1.47,.024,.034)+g(-.068,1.47,.024,.034));}
function faceZ(x,y){const [rx,rz,z]=headRow(y);return z+rz*Math.sqrt(Math.max(0,1-(x/rx)**2))+relief(x,y);}
// The head as one closed skin: fine rows, with the relief applied to its front half.
function headGeometry(segments=44){const rings=[],y0=HEAD[0][0],y1=HEAD[HEAD.length-1][0],rows=52;
for(let r=0;r<=rows;r++){const y=y0+(y1-y0)*r/rows,[rx,rz,z]=headRow(y);rings.push(Array.from({length:segments},(_,j)=>{const a=-Math.PI/2+j/segments*Math.PI*2,x=Math.cos(a)*rx,forward=Math.sin(a),front=forward>0?Math.min(1,forward*2.2):0;return new THREE.Vector3(x,y,z+forward*rz+relief(x,y)*front*front*(3-2*front));}));}
return skin(rings);}

function hairGeometry(){
const parts=[];
// Scalp: a tilted cap a few millimetres proud of the skull, rising to the hairline.
const cap=new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,1.78);cap.scale(.0805,.0745,.1005);cap.rotateX(-.44);cap.translate(0,1.592,-.006);parts.push(cap);
// A soft mass behind the neck stops light showing between the locks.
parts.push(loft([[1.06,.07,.016,-.126],[1.14,.108,.026,-.122],[1.3,.112,.03,-.117],[1.42,.094,.034,-.098],[1.52,.082,.04,-.078],[1.6,.06,.03,-.07]],16));
let seed=42;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const angles=[];for(let a=-94;a<=94.1;a+=13.4)angles.push(a);angles.push(-109,109,-123,123);
for(const degrees of angles){const phi=THREE.MathUtils.degToRad(degrees),sx=Math.sin(phi),cz=-Math.cos(phi),front=Math.abs(degrees)>100,shoulder=Math.abs(degrees)>58&&!front,wave=(random()-.5)*.014,length=random()*.13;
const path=[new THREE.Vector3(sx*.012,1.6655,-.006+cz*.012),new THREE.Vector3(sx*.058,1.647,-.006+cz*.07),new THREE.Vector3(sx*.0865,1.59,-.006+cz*.104),new THREE.Vector3(sx*.093,1.5,-.008+cz*.1)];
if(front)path.push(new THREE.Vector3(Math.sign(sx)*.088,1.43,.052),new THREE.Vector3(Math.sign(sx)*.098,1.34,.097),new THREE.Vector3(Math.sign(sx)*(.092+wave),1.26,.118),new THREE.Vector3(Math.sign(sx)*(.083+wave),1.17+length,.121));
else if(shoulder)path.push(new THREE.Vector3(sx*.112,1.425,-.07+cz*.02),new THREE.Vector3(sx*.132,1.35,-.094),new THREE.Vector3(sx*(.128+wave),1.24,-.108),new THREE.Vector3(sx*(.118+wave),1.1+length,-.112));
else path.push(new THREE.Vector3(sx*.1,1.42,-.112),new THREE.Vector3(sx*.112,1.33,-.124),new THREE.Vector3(sx*.118+wave,1.2,-.126),new THREE.Vector3(sx*.112+wave,1.03+length,-.124));
parts.push(lock(path,front?.046:.056,front?.017:.02));}
// Two short sweeps from the centre parting soften the hairline over the forehead.
for(const side of [-1,1])parts.push(lock([new THREE.Vector3(side*.004,1.664,.02),new THREE.Vector3(side*.03,1.652,.07),new THREE.Vector3(side*.058,1.622,.079),new THREE.Vector3(side*.077,1.575,.05),new THREE.Vector3(side*.084,1.52,.03)],.05,.014,14));
return merge(parts);
}

export function createCharacterMaterials(){
const canvas=(size,paint)=>{const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;};
let seed=7;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const strands=tone=>canvas(256,(ctx,size)=>{ctx.fillStyle=tone?'#e8e8e8':'#808080';ctx.fillRect(0,0,size,size);for(let i=0;i<420;i++){const v=tone?(random()>.5?255:90):(random()>.5?255:0);ctx.fillStyle=`rgba(${v},${v},${v},${tone?.10+random()*.22:.10+random()*.3})`;ctx.fillRect(random()*size,0,.6+random()*2.2,size);}});
const hairTone=strands(true);hairTone.colorSpace=THREE.SRGBColorSpace;hairTone.repeat.set(3,1);const hairRelief=strands(false);hairRelief.repeat.set(3,1);
const knit=canvas(64,(ctx,size)=>{ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);ctx.lineWidth=2.4;ctx.lineCap='round';for(let x=0;x<size;x+=8)for(let y=-4;y<size+4;y+=6){ctx.strokeStyle='#d8d8d8';ctx.beginPath();ctx.moveTo(x+1,y);ctx.lineTo(x+4,y+4);ctx.lineTo(x+7,y);ctx.stroke();ctx.strokeStyle='#3c3c3c';ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(x,y+5);ctx.stroke();}});knit.repeat.set(14,110);
const denim=canvas(64,(ctx,size)=>{ctx.fillStyle='#d9d9d9';ctx.fillRect(0,0,size,size);ctx.lineWidth=1.1;for(let i=-size;i<size*2;i+=3){ctx.strokeStyle=`rgba(255,255,255,${.25+random()*.3})`;ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size,size);ctx.stroke();ctx.strokeStyle=`rgba(60,60,60,${.10+random()*.16})`;ctx.beginPath();ctx.moveTo(i+1.5,0);ctx.lineTo(i+1.5+size,size);ctx.stroke();}});denim.colorSpace=THREE.SRGBColorSpace;denim.repeat.set(16,60);
return {
skin:new THREE.MeshStandardMaterial({color:'#e3b196',roughness:.58}),
hair:new THREE.MeshStandardMaterial({color:'#4a2c1b',map:hairTone,bumpMap:hairRelief,bumpScale:.9,roughness:.38}),
top:new THREE.MeshStandardMaterial({color:'#efe6d6',bumpMap:knit,bumpScale:.6,roughness:.96}),
bottoms:new THREE.MeshStandardMaterial({color:'#5d7896',map:denim,roughness:.86}),
shoes:new THREE.MeshStandardMaterial({color:'#f3f1ea',roughness:.55}),
sole:new THREE.MeshStandardMaterial({color:'#d8c7a4',roughness:.8}),
eye:new THREE.MeshStandardMaterial({color:'#1b120d',roughness:.18}),
iris:new THREE.MeshStandardMaterial({color:'#6b4a2c',roughness:.25}),
blush:new THREE.MeshStandardMaterial({color:'#e59f8e',roughness:.7,transparent:true,opacity:.5}),
white:new THREE.MeshStandardMaterial({color:'#f6f3ee',roughness:.3}),
lips:new THREE.MeshStandardMaterial({color:'#bd7470',roughness:.42})
};
}

// Joint angles in radians. Legs and arms: negative x-rotation swings the limb forward.
const POSE={
stand:{hip:HIP,lean:0,twist:0,legs:[{thigh:[0,.035],shin:0},{thigh:[-.12,.035],shin:.2}],arms:[{upper:[.03,.1],fore:-.2},{upper:[-.07,.11],fore:-.34}],head:[.02,.16]},
sit:{hip:.56,lean:-.03,twist:0,legs:[{thigh:[-1.27,.05],shin:1.27},{thigh:[-1.27,.05],shin:1.27}],arms:[{upper:[-.42,.1],fore:-.95},{upper:[-.42,.1],fore:-.95}],head:[.04,-.1]}
};
const UP=new THREE.Vector3(0,1,0),RIGHT=new THREE.Vector3(1,0,0),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),probe=new THREE.Vector3();
// One jointed figure. Every limb hangs from a group, so a pose is only a set of angles.
function figure(materials){
const root=new THREE.Group(),rig={root,legs:[],arms:[]};
const add=(parent,geometry,material,part)=>{const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.solid=true;if(part)mesh.userData.furniturePart=part;parent.add(mesh);return mesh;};
const ball=(parent,r,material,part,x=0,y=0,z=0,scale=[1,1,1])=>{const mesh=add(parent,new THREE.SphereGeometry(r,18,14),material,part);mesh.position.set(x,y,z);mesh.scale.set(...scale);return mesh;};
const ring=(parent,radius,tube,material,part,y,scale=[1,1,1],z=0)=>{const mesh=add(parent,new THREE.TorusGeometry(radius,tube,8,28),material,part);mesh.rotation.x=Math.PI/2;mesh.position.set(0,y,z);mesh.scale.set(scale[0],scale[1],1);mesh.userData.solid=false;return mesh;};
const hips=rig.hips=new THREE.Group();hips.position.y=HIP;root.add(hips);
// Everything above is authored at standing height, then hung from the hips.
const body=rig.body=new THREE.Group();body.position.y=-HIP;hips.add(body);
// Jeans: hips and seat, a waistband, back pockets and a fly seam.
add(body,loft([[.775,.058,.052,-.002],[.8,.146,.098,-.006],[.86,.172,.114,-.012],[.93,.16,.104,-.008],[1,.132,.091,-.002],[1.04,.121,.086]]),materials.bottoms,'bottoms');
ring(body,.118,.011,materials.bottoms,'bottoms',1.035,[1,.72]);
for(const side of [-1,1]){const pocket=add(body,softBoxGeometry(.078,.085,.008,.004),materials.bottoms,'bottoms');pocket.position.set(side*.072,.9,-.116);pocket.rotation.set(.1,side*-.32,0);pocket.userData.solid=false;}
// Jumper: a soft knit with shoulders that run into the sleeves, ribbed hem and collar.
add(body,loft([[.945,.158,.116,-.007],[.955,.163,.119,-.007],[.99,.152,.11,-.005],[1.05,.127,.097],[1.12,.129,.102,.002],[1.2,.142,.115,.01],[1.26,.149,.112,.007],[1.31,.158,.1],[1.35,.168,.09,-.002],[1.378,.15,.08,-.003],[1.4,.092,.066,-.002],[1.42,.056,.054,.002]],28),materials.top,'top');
ring(body,.158,.012,materials.top,'top',.952,[1,.73],-.007);ring(body,.05,.011,materials.top,'top',1.418,[1,.98],.003);
add(body,loft([[1.4,.04,.041,.004],[1.44,.036,.038,.008],[1.485,.037,.04,.012]],16),materials.skin,'skin');
// Head: skull, features and hair turn together.
const head=rig.head=new THREE.Group();head.position.set(0,1.44,.008);head.rotation.order='YXZ';body.add(head);const skull=new THREE.Group();skull.position.set(0,-1.44,-.008);head.add(skull);
add(skull,headGeometry(),materials.skin,'skin');
const iris=materials.iris||materials.eye,forward=new THREE.Vector3();
for(const side of [-1,1]){
const x=side*.031,y=1.55,z=faceZ(x,y),eye=new THREE.Group();eye.position.set(x,y,z-.0068);skull.add(eye);
// Eyeball set into its socket, the iris on its front: white, brown iris, pupil, highlight.
ball(eye,.0112,materials.white,null,0,0,0,[1.15,.95,.8]);ball(eye,.0062,iris,null,0,-.0006,.0064,[1,1,.5]);ball(eye,.003,materials.eye,null,0,-.0006,.0086,[1,1,.4]);ball(eye,.0015,materials.white,null,.0022,.0022,.0098);
// The upper lid is a narrow hood over the top of the eye, edged by the lash line.
const lid=add(eye,new THREE.SphereGeometry(.0124,20,8,0,Math.PI*2,0,.62),materials.skin,'skin');lid.rotation.x=-.12;lid.scale.set(1.15,.95,.86);lid.userData.solid=false;
const lashPoints=[-.0125,-.006,.001,.008,.013].map((dx,i)=>new THREE.Vector3(side*dx,[.0012,.0056,.0066,.0052,.0012][i],[.0056,.0086,.0092,.008,.0046][i]));
const lash=add(eye,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lashPoints),12,.0011,5),materials.eye);lash.userData.solid=false;
// A fine arched brow following the ridge.
const browPoints=[-.019,-.006,.008,.021].map((dx,i)=>{const bx=x+side*dx,by=1.5795+[-.0015,.0022,.0028,-.0012][i];return new THREE.Vector3(bx,by,faceZ(bx,by)+.0006);});
const brow=add(skull,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(browPoints),10,.0017,5),materials.hair,'hair');brow.userData.solid=false;
ball(skull,.0145,materials.skin,'skin',side*.0735,1.535,-.005,[.44,1,.68]);
// Wing of the nose.
ball(skull,.004,materials.skin,'skin',side*.0078,1.5095,faceZ(side*.0078,1.5095)-.0016,[1,.8,1]);
}
// Tip of the nose, and lips: a thinner upper lip over a fuller lower one.
ball(skull,.0058,materials.skin,'skin',0,1.5125,faceZ(0,1.5125)-.0008,[.9,.85,.9]);
const lipTone=materials.lips;
const lip=(y,rise,thick,width)=>{const points=[-1,-.5,0,.5,1].map(t=>{const x=t*width,ly=y+rise*(1-t*t);return new THREE.Vector3(x,ly,faceZ(x,ly)-thick*.35);}),tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,thick,8),p=tube.attributes.position;
// Taper to the corners of the mouth.
for(let i=0;i<p.count;i++){const t=Math.min(1,Math.abs(p.getX(i))/width),k=1-.75*t*t,c=points[2];p.setY(i,y+rise*(1-t*t)+(p.getY(i)-(y+rise*(1-t*t)))*k);}tube.computeVertexNormals();const mesh=add(skull,tube,lipTone);mesh.userData.solid=false;return mesh;};
lip(1.4822,.0012,.0034,.0185);lip(1.4752,-.0016,.0046,.0165);
add(skull,hairGeometry(),materials.hair,'hair').userData.solid=false;
for(const side of [-1,1]){
const shoulder=new THREE.Group();shoulder.position.set(side*.158,1.335,-.006);body.add(shoulder);
// The sleeve cap sits inside the jumper, so the shoulder reads as one soft line.
ball(shoulder,.046,materials.top,'top',side*-.012,-.008,0,[.9,1.1,1]);
add(shoulder,loft([[-.275,.035,.036],[-.14,.039,.041],[-.05,.043,.045],[0,.044,.046]],16),materials.top,'top');
const elbow=new THREE.Group();elbow.position.y=-.275;shoulder.add(elbow);
ball(elbow,.0355,materials.top,'top');add(elbow,loft([[-.235,.029,.03],[-.2,.03,.031],[-.08,.033,.034],[0,.035,.036]],16),materials.top,'top');
ring(elbow,.029,.0075,materials.top,'top',-.235,[1,1.03]);
const hand=new THREE.Group();hand.position.y=-.245;hand.rotation.set(-.12,0,side*-.06);elbow.add(hand);
// Palm, four slightly curled fingers and a thumb.
add(hand,loft([[-.085,.0105,.034,.002],[-.05,.0125,.037],[-.02,.0125,.031],[0,.015,.022]],14),materials.skin,'skin');
for(let f=0;f<4;f++){const z=-.026+f*.0172,length=[.058,.068,.064,.05][f],knuckle=new THREE.Group();knuckle.position.set(0,-.084,z);knuckle.rotation.z=side*(.22+f*.05);hand.add(knuckle);
const first=add(knuckle,new THREE.CapsuleGeometry(.0072,length*.5,4,8),materials.skin,'skin');first.position.y=-length*.28;const tipJoint=new THREE.Group();tipJoint.position.y=-length*.56;tipJoint.rotation.z=side*.42;knuckle.add(tipJoint);const tip=add(tipJoint,new THREE.CapsuleGeometry(.0064,length*.34,4,8),materials.skin,'skin');tip.position.y=-length*.2;}
const thumb=add(hand,new THREE.CapsuleGeometry(.0082,.038,4,8),materials.skin,'skin');thumb.position.set(side*-.008,-.05,.04);thumb.rotation.set(.62,0,side*-.25);
rig.arms.push({shoulder,elbow,side});
}
for(const side of [-1,1]){
const hip=new THREE.Group();hip.position.set(side*.088,0,-.004);hips.add(hip);
add(hip,loft([[-.405,.05,.053],[-.2,.066,.072],[-.06,.081,.086],[.01,.083,.088]],18),materials.bottoms,'bottoms');
const knee=new THREE.Group();knee.position.y=-.405;hip.add(knee);
ball(knee,.052,materials.bottoms,'bottoms');add(knee,loft([[-.365,.037,.039],[-.25,.039,.043,-.003],[-.1,.048,.053,-.006],[0,.051,.053]],18),materials.bottoms,'bottoms');
// Turned-up hem, a bare ankle, then a trainer.
ring(knee,.0375,.0075,materials.bottoms,'bottoms',-.362,[1,1.05]);
add(knee,loft([[-.4,.026,.029],[-.355,.028,.031]],12),materials.skin,'skin');
const foot=new THREE.Group();foot.position.y=-.44;knee.add(foot);
const upper=add(foot,softBoxGeometry(.09,.06,.245,.03),materials.shoes,'shoes');upper.position.set(0,.05,.046);
const toe=add(foot,softBoxGeometry(.09,.046,.1,.023),materials.shoes,'shoes');toe.position.set(0,.04,.128);
const sole=add(foot,softBoxGeometry(.098,.026,.262,.011),materials.sole);sole.position.set(0,.013,.05);
const collar=add(foot,new THREE.CylinderGeometry(.035,.04,.03,16),materials.shoes,'shoes');collar.position.set(0,.085,-.012);
for(let i=0;i<4;i++){const lace=add(foot,new THREE.CapsuleGeometry(.003,.04,3,6),materials.sole);lace.position.set(0,.083-i*.004,.03+i*.022);lace.rotation.z=Math.PI/2;lace.userData.solid=false;}
rig.legs.push({hip,knee,foot,side});
}
return rig;
}
// Set every joint from a pose, keep the shoes level, and (when standing) rest the lower
// foot on the floor so that a walking figure neither floats nor sinks.
function applyPose(rig,P,ground=true){
rig.hips.position.y=P.hip;rig.hips.rotation.set(0,P.twist||0,P.sway||0);rig.body.rotation.set(P.lean,-(P.twist||0)*1.6,-(P.sway||0)*.7);rig.head.rotation.set(P.head[0],P.head[1],0);
rig.arms.forEach((arm,i)=>{const a=P.arms[i];arm.shoulder.rotation.set(a.upper[0],0,arm.side*a.upper[1]);arm.elbow.rotation.x=a.fore;});
rig.legs.forEach((leg,i)=>{const l=P.legs[i];leg.hip.rotation.set(l.thigh[0],0,leg.side*l.thigh[1]);leg.knee.rotation.x=l.shin;
qa.copy(leg.hip.quaternion).multiply(leg.knee.quaternion).invert();qb.setFromAxisAngle(UP,leg.side*.14);leg.foot.quaternion.copy(qa).multiply(qb);if(l.foot){qb.setFromAxisAngle(RIGHT,l.foot);leg.foot.quaternion.multiply(qb);}});
if(!ground)return;
rig.root.updateMatrixWorld(true);const base=rig.root.getWorldPosition(new THREE.Vector3()).y;let lowest=Infinity;for(const leg of rig.legs)for(const z of [-.08,.18])lowest=Math.min(lowest,leg.foot.localToWorld(probe.set(0,0,z)).y-base);
// A stride lowers the hips a few centimetres at most; beyond that both feet are in the air.
rig.hips.position.y-=Math.min(lowest,P.drop??.06);
}
const mix=(a,b,t)=>a+(b-a)*t;
function blend(A,B,t){const pair=(p,q)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];return {drop:mix(A.drop??.06,B.drop??.06,t),hip:mix(A.hip,B.hip,t),lean:mix(A.lean,B.lean,t),twist:mix(A.twist||0,B.twist||0,t),sway:mix(A.sway||0,B.sway||0,t),head:pair(A.head,B.head),
legs:A.legs.map((l,i)=>({thigh:pair(l.thigh,B.legs[i].thigh),shin:mix(l.shin,B.legs[i].shin,t),foot:mix(l.foot||0,B.legs[i].foot||0,t)})),arms:A.arms.map((a,i)=>({upper:pair(a.upper,B.arms[i].upper),fore:mix(a.fore,B.arms[i].fore,t)}))};}
// Relaxed standing: weight even, with slow breathing and a small drift of the head.
function idlePose(time){const breath=Math.sin(time*1.7),drift=Math.sin(time*.45);
return {hip:HIP,lean:.012*breath,twist:.012*drift,sway:.01*drift,head:[.02+.012*breath,.1*Math.sin(time*.31)],legs:[{thigh:[.01,.04],shin:.02},{thigh:[-.03,.04],shin:.05}],arms:[{upper:[.03+.012*breath,.09],fore:-.16},{upper:[-.02-.012*breath,.09],fore:-.2}]};}
// Walking or running. phase advances by 2π per stride; pace runs from 0 (stroll) to 1 (run).
export function gaitPose(phase,pace=0){
const swing=mix(.46,.74,pace),bend=mix(.95,1.6,pace),armSwing=mix(.42,.95,pace),elbowBase=mix(-.28,-1.35,pace);
const leg=p=>{const s=Math.sin(p),lift=Math.max(0,Math.cos(p+.35));return {thigh:[-swing*s-mix(.04,.2,pace),.03],shin:.1+bend*Math.pow(lift,1.4)+mix(0,.25,pace)*Math.max(0,-s),foot:.22*Math.max(0,s)-.32*Math.max(0,Math.cos(p+1.9))};};
const arm=p=>{const s=Math.sin(p);return {upper:[armSwing*s+mix(0,.1,pace),mix(.09,.16,pace)],fore:elbowBase-mix(.25,.3,pace)*Math.max(0,-s)};};
return {drop:mix(.06,.17,pace),hip:HIP,lean:mix(.035,.2,pace),twist:mix(.07,.13,pace)*Math.sin(phase),sway:mix(.022,.03,pace)*Math.cos(phase),head:[mix(.0,-.1,pace),0],legs:[leg(phase),leg(phase+Math.PI)],arms:[arm(phase),arm(phase+Math.PI)]};}
// Seated on a seat of the given height (the top of the cushion).
function sitPose(seat=.47){const P=POSE.sit,drop=THREE.MathUtils.clamp((seat-.47)*1.9,-.5,.9);
return {...P,hip:seat+.09,legs:P.legs.map(l=>({thigh:[l.thigh[0]+drop*.42,l.thigh[1]],shin:l.shin-drop*.42}))};}

// One rigged figure; setCharacterPose gives the two still poses, animateCharacter the motion.
export function buildCharacter(materials,pose='stand'){
const character=new THREE.Group();character.name='Person';const rig=figure(materials);character.add(rig.root);character.userData.rig=rig;
return setCharacterPose(character,pose);
}
export function setCharacterPose(character,pose,seat){
const next=CHARACTER_POSES.includes(pose)?pose:'stand',rig=character.userData.rig;character.userData.pose=next;rig.root.name=next;
// A scanned person, when one has been loaded, takes over from the drawn figure.
if(character.userData.scanned){character.userData.scanned.setPose(next,seat);return character;}
applyPose(rig,next==='sit'?sitPose(seat):POSE.stand,next!=='sit');return character;
}
// Drive the figure for one frame. moving is 0-1 (how much of the gait shows), pace 0-1
// (walk to run), phase the stride angle, look a head turn in radians.
export function animateCharacter(character,{time=0,moving=0,pace=0,phase=0,look=0,sitting=0,seat=.47,walked=0}={}){
if(character.userData.scanned){character.userData.scanned.animate({time,moving,pace,phase,look,sitting,seat,walked});character.userData.pose=sitting>.5?'sit':'stand';return character;}
const rig=character.userData.rig;let P=idlePose(time);
if(moving>.001)P=blend(P,gaitPose(phase,pace),Math.min(1,moving));
if(sitting>.001)P=blend(P,sitPose(seat),Math.min(1,sitting));
P.head=[P.head[0],P.head[1]*(1-Math.min(1,moving))+look];
applyPose(rig,P,sitting<.999);character.userData.pose=sitting>.5?'sit':'stand';rig.root.name=character.userData.pose;return character;
}
