import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {furnitureBuilder,isolateFurnitureMaterials,applyFurnitureColours,DINING_CHAIR,LOUNGE_SOFA,FOLDING_ARMCHAIR} from '../dist/furniture-models.js';
const material=()=>new THREE.MeshStandardMaterial({color:'#b6b1a4'});
const builder=furnitureBuilder(Object.fromEntries(['wood','cloth','linen','blanket','metal','seam'].map(k=>[k,material()])));
const near=(a,b,t=.006)=>Math.abs(a-b)<=t;
const box=o=>{o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o);},size=o=>box(o).getSize(new THREE.Vector3());
const part=(object,name)=>{const b=new THREE.Box3();object.updateMatrixWorld(true);object.traverse(m=>{if(m.isMesh&&m.userData.furniturePart===name)b.expandByObject(m);});return b;};

// Dining chair, product sheet: 49.5 x 54.5 x 79.5 cm; seat 46 x 45.5 cm at 48 cm;
// backrest 46 x 23 cm; arms 25 cm above the seat; 17 mm tube.
const chair=builder.armDiningChair();let s=size(chair);
assert.ok(near(s.x,.495)&&near(s.y,.795)&&near(s.z,.545),'chair envelope '+s.toArray());assert.ok(box(chair).min.y>-.001);
const seat=part(chair,'upholstery'),seatSize=seat.getSize(new THREE.Vector3());assert.ok(near(seatSize.x,.46)&&near(seatSize.z,.455)&&near(seat.max.y,.48,.002),'seat '+seatSize.toArray()+' top '+seat.max.y);
const rest=part(chair,'backrest'),restSize=rest.getSize(new THREE.Vector3());assert.ok(near(restSize.x,.46)&&near(restSize.y,.23,.012)&&near(rest.max.y,.795,.004)&&rest.max.z<seat.min.z+.03,'backrest '+restSize.toArray());
// The arms are the highest tube, 25 cm above the seat, and the frame is the widest part.
let armTop=0;chair.traverse(m=>{if(m.isMesh&&m.geometry.type==='CylinderGeometry'&&m.userData.furniturePart==='frame')armTop=Math.max(armTop,new THREE.Box3().setFromObject(m).max.y);});assert.ok(near(armTop,.48+.25,.004),'arm height '+armTop);
assert.equal(DINING_CHAIR.tube,.017);assert.deepEqual(Object.keys(isolateFurnitureMaterials(chair)).sort(),['backrest','frame','upholstery']);
// The seat faces +z: the backrest is behind the origin.
assert.ok(rest.max.z<0&&seat.max.z>.2);

// Sofa, product sheet: 198 x 99 cm, 83 cm with back cushions, backrest 69 cm, seat 40 cm
// high and 186 cm wide, 6 cm armrests, 14 cm clear underneath.
const sofa=builder.loungeSofa();s=size(sofa);const sb=box(sofa);
assert.ok(near(s.x,1.98)&&near(s.y,.83)&&near(s.z,.99),'sofa envelope '+s.toArray());
// Its back stays where the earlier sofa's back was, 41.5 cm behind the origin.
assert.ok(near(sb.min.z,-LOUNGE_SOFA.originToBack,.002)&&near(sb.max.z,.99-.415,.004));
let lowestFabric=Infinity,arms=0,pads=0;sofa.traverse(m=>{if(!m.isMesh||!m.userData.furniturePart)return;const b=new THREE.Box3().setFromObject(m),d=b.getSize(new THREE.Vector3());lowestFabric=Math.min(lowestFabric,b.min.y);
 if(near(d.x,.06,.001)){arms++;assert.ok(near(b.max.y,.69,.002),'armrest height '+b.max.y);}
 if(near(b.max.y,.40,.002)&&d.y<.11){pads++;assert.ok(near(d.x*2,1.86,.02));}});
assert.equal(arms,2);assert.equal(pads,2);assert.ok(near(lowestFabric,.14,.002),'clearance '+lowestFabric);
// Seat depth: from the front edge back to the loose cushions is 48 cm.
const small=part(sofa,'bedding');assert.ok(near(sb.max.z-small.max.z,.48,.03),'seat depth '+(sb.max.z-small.max.z));
assert.deepEqual(Object.keys(isolateFurnitureMaterials(sofa)).sort(),['bedding','upholstery']);

// Armchair, stated size: 77 wide, 89 deep, 80 high.
const armchair=builder.foldingArmchair();s=size(armchair);
assert.ok(near(s.x,FOLDING_ARMCHAIR.width)&&near(s.y,FOLDING_ARMCHAIR.height)&&near(s.z,FOLDING_ARMCHAIR.depth),'armchair envelope '+s.toArray());assert.ok(box(armchair).min.y>-.001);
const parts=isolateFurnitureMaterials(armchair);assert.deepEqual(Object.keys(parts).sort(),['bedding','timber','upholstery']);
applyFurnitureColours(parts,{upholstery:'#2f5d50'});assert.equal(parts.upholstery[0].material.color.getHexString(),'2f5d50');
for(const object of [chair,sofa,armchair])object.traverse(m=>{if(m.isMesh){assert.ok(m.castShadow&&m.receiveShadow);for(const n of m.geometry.attributes.normal.array)assert.ok(Number.isFinite(n));}});
console.log('PASS: dining chair, lounge sofa and corduroy armchair match their stated dimensions');
