import test from 'node:test';
import assert from 'node:assert/strict';
import {library,registerLibrary,measureFloor,fitsFloor} from '../dist/furnish.js';
import {paintTargets} from '../dist/surface-editor.js';
import {furnitureBuilder} from '../dist/furniture-models.js';
import * as THREE from '../dist/vendor/three.module.js';

test('Ruler measures the floor in metres independently of camera elevation',()=>{
 assert.equal(measureFloor({x:1,y:4,z:2},{x:4,y:0,z:6}),'5.00 m');
 assert.equal(measureFloor({x:0,z:0},{x:.354,z:0}),'0.35 m');
});
test('Placement respects rotated furniture and the apartment outline',()=>{
 const room=[[0,0],[4,0],[4,3],[0,3]];
 const box={min:{x:-1,z:-.25},max:{x:1,z:.25}};
 assert.ok(!fitsFloor(box,.6,1.5,0,room));
 assert.ok(fitsFloor(box,.6,1.5,Math.PI/2,room));
});
test('Library products have stable ids and new models match their footprint labels',()=>{
 assert.equal(new Set(library.map(([id])=>id)).size,51);
 const factories=new Map();
 registerLibrary(factories,furnitureBuilder({wood:new THREE.MeshStandardMaterial()}));
 for(const [id,factory] of factories){
  const box=new THREE.Box3().setFromObject(factory.make());
  const size=box.getSize(new THREE.Vector3());
  // Half-centimetre values can land either side of the midpoint in Float32 geometry.
  const [width,depth]=library.find(row=>row[0]===id)[3].split('×').map(Number);
  assert.ok(Math.abs(width-size.x*100)<=.50001 && Math.abs(depth-size.z*100)<=.50001,id);
  assert.ok(box.min.y>-.001);
 }
});
test('Painting from either side of the hall group includes doors and never spills into other rooms',()=>{
 const groups={wall:'Hall',corner:'Hall',door:'Hall',entry:'Entry',office:'Office'};
 for(const id of ['door','wall','corner']){
  assert.deepEqual(paintTargets([id],groups).sort(),['corner','door','wall']);
 }
 assert.deepEqual(paintTargets(['office'],groups),['office']);
});

test('Product envelopes, floor contact, Carmo arm and feet, and seat heights in metres',()=>{
 const factories=new Map();
 registerLibrary(factories,furnitureBuilder({wood:new THREE.MeshStandardMaterial()}));
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b);
 for(const [id,w,d,h] of [['sofa-carmo-chaise',2.88,1.70,.71],['sofa-carmo',2.32,.91,.71],['sofa-togo',1.31,1.02,.70],['rug-beads',1.60,2.30,.015],['cot-mokee',.64,1.25,.84],['rug-birds',1.00,1.30,.01],['chest-storklinta',1.40,.50,.75],['desk-wall',2.68,.60,.73],['drawer-unit',.30,.50,.58],['toaster',.30,.17,.19],['stroller-yoyo',.44,.86,1.06]]){
  const piece=factories.get(id).make(),box=new THREE.Box3().setFromObject(piece);
  near(box.min.x,-w/2);near(box.max.x,w/2);
  near(box.min.z,-d/2);near(box.max.z,d/2);
  near(box.min.y,0);near(box.max.y,h);
  const heightAt=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,1,z),new THREE.Vector3(0,-1,0)).intersectObject(piece)[0].point.y;
  if(id==='sofa-carmo-chaise'){
   near(heightAt(.98,.72),.42);
   near(heightAt(1.33,-.25),.71);
   near(heightAt(-.78,-.25),.42);
   assert.equal(new THREE.Raycaster(new THREE.Vector3(-.78,1,.72),new THREE.Vector3(0,-1,0)).intersectObject(piece).length,0);
  }
  if(id==='sofa-carmo'){
   near(heightAt(-1.05,.1),.71);
   for(const x of [-.59,.11,.81])near(heightAt(x,.1),.42);
   for(const foot of piece.children.filter(m=>m.geometry.type==='CylinderGeometry'))near(new THREE.Box3().setFromObject(foot).max.y,.05);
  }
  if(id==='sofa-togo'){
   const pos=piece.children[0].geometry.attributes.position;
   const crown=Math.max(...Array.from({length:pos.count},(_,i)=>pos.getZ(i)>.1?pos.getY(i):0));
   near(crown,.38);
   for(const x of [-.3,.3])assert.ok(heightAt(x,.3)>.32);
  }
 }
});

test('Fixed fittings: Patraix lantern, Rania wall lamp and curtain panels in metres',()=>{
 const builder=furnitureBuilder({wood:new THREE.MeshStandardMaterial()});
 const size=object=>new THREE.Box3().setFromObject(object);
 const near=(a,b,slack=.012)=>assert.ok(Math.abs(a-b)<slack,a+' vs '+b);
 const lantern=size(builder.lantern(1.62));
 near(lantern.max.x-lantern.min.x,.70);near(lantern.min.y,-1.90);near(lantern.max.y,0);
 const lamp=size(builder.wallLamp());
 near(lamp.min.x,0);near(lamp.max.x,.18);near(lamp.max.y-lamp.min.y,.25);near(lamp.max.z-lamp.min.z,.18);
 const pan=size(builder.curtain(.38,3.00,.40));
 near(pan.max.x-pan.min.x,.38);near(pan.max.y-pan.min.y,2.60,.0001);near(pan.min.y,.40,.0001);
});

test('ÄNGSJÖN matches IKEA assembled dimensions and mounts at an 85 cm rim',()=>{
 const builder=furnitureBuilder({wood:new THREE.MeshStandardMaterial()});
 for(const offset of [0,.162]){
  const item=offset?builder.angsjon():builder.angsjon(0);
  const box=new THREE.Box3().setFromObject(item);
  assert.ok(box.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(.602,.688,.475))<.0001);
  assert.ok(Math.abs(box.min.y-offset)<.00001);
 }
});

test('Every catalogue id has one distinct thumbnail, independent of list order',async()=>{
 const {readFile}=await import('node:fs/promises');
 const css=await readFile(new URL('../dist/style.css',import.meta.url),'utf8');
 const cards=[...css.matchAll(/#products \[data-product="([^"]+)"\] i\{background-position:([^}]+)\}/g)];
 assert.deepEqual(cards.map(match=>match[1]).sort(),library.map(([id])=>id).sort());
 assert.equal(new Set(cards.map(match=>match[2])).size,library.length);
});

test('Viola has a 42 cm seat, independent fabric and frame, and floor glides',()=>{
 const chair=furnitureBuilder({}).viola();
 const bounds=object=>new THREE.Box3().setFromObject(object,true);
 const box=bounds(chair);
 assert.ok(Math.abs(box.min.y)<.0001);
 assert.ok(box.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(.46,.75,.48))<.001);
 const fabric=chair.children.filter(o=>o.userData.furniturePart==='upholstery');
 assert.equal(fabric.length,2);
 assert.ok(Math.abs(bounds(fabric[0]).max.y-.42)<.001);
 assert.notEqual(chair.children.find(o=>o.userData.furniturePart==='frame').material,fabric[0].material);
});

test('Vintage sideboard rests on the floor and has six independent pull meshes',()=>{
 const unit=furnitureBuilder({wood:new THREE.MeshStandardMaterial()}).vintageSideboard();
 const bounds=new THREE.Box3().setFromObject(unit,true);
 assert.ok(Math.abs(bounds.min.y)<.00001);
 assert.ok(bounds.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(2.4,.75,.45))<.00001);
 assert.equal(unit.children.filter(o=>o.userData.furniturePart==='frame').length,6);
});

test('Tikamoon Magda 2212 fits its envelope with all four feet on the floor',()=>{
 const unit=furnitureBuilder({wood:new THREE.MeshStandardMaterial()}).magda();
 const box=o=>new THREE.Box3().setFromObject(o,true);
 assert.ok(box(unit).getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(2,.81,.42))<.00001);
 const legs=unit.children.filter(o=>o.userData.furniturePart==='frame');
 assert.equal(legs.length,4);
 for(const leg of legs){
  assert.ok(Math.abs(box(leg).min.y)<.00001);
  assert.ok(Math.abs(box(leg).max.y-.33)<.00001);
 }
});

test('Argon turntable has a 42 × 36 cm base and a hinged cover',()=>{
 const deck=furnitureBuilder({}).turntable();
 const size=new THREE.Box3().setFromObject(deck).getSize(new THREE.Vector3());
 assert.ok(size.distanceTo(new THREE.Vector3(.42,.125,.36))<.0001);
 deck.getObjectByName('dust-cover').rotation.x=-1.24;
 assert.ok(new THREE.Box3().setFromObject(deck).max.y>.37);
});
