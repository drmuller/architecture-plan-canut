import * as THREE from "../dist/vendor/three.module.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {electricalPoints,electricalMounts} from '../dist/electrical.js';

test('20.1 distinct points, power types, shared T controls and blind feeds',()=>{
 const category=k=>electricalPoints.filter(r=>r[2]===k);
 assert.equal(new Set(electricalPoints.map(r=>r[0])).size,electricalPoints.length);
 assert.ok(electricalPoints.every(([, , , ,x,y])=>x>=75&&x<=1445&&y>=190&&y<=1080));
 const outlets=category('Outlet');
 assert.equal(outlets.length,53);
 assert.deepEqual(['16A','High 16A','Hood 16A','Controlled 16A','20A','32A'].map(s=>outlets.filter(r=>r[3]===s).length),[30,19,1,1,1,1]);
 assert.equal(category('Control').length,18);
 assert.ok(category('Control').every(r=>r[6]===120));
 assert.deepEqual(category('Control').filter(r=>r[3].startsWith('T ·')).map(r=>r[3]),['T · push-button','T · dimmer','T · dimmer']);
 assert.equal(category('Service').filter(r=>r[3]==='BSO feed').length,6);
 assert.equal(category('Fan').length,3);
});

const app=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const env=vm.createContext({mainH:4,boxH:2.48});
for(const [start,end] of [['const anchors=','const footprint='],['const plasterHeight=','const furnitureMaterials='],['function wallHeight(','let aboveRooms=']]){
 const code=app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
 vm.runInContext(code,env);
}
test('DET 00.3 clear widths, 30.4 ceiling zones and partial wall heights',()=>{
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
 const {X,ceilingAt,wallHeight}=env;
 near(X(666)-X(424),2.735);near(X(924)-X(673),2.68);
 near(X(669.5),5.80);near(X(1386),13.755);
 for(const [x,z,h] of [[1,6,3.385],[4,6,3.385],[7,6,3.385],[8,1,3.385],[9,1,2.48],[9,2.6,2.38],[12,5,3.88]])near(ceilingAt(x,z),h);
 near(wallHeight({a:[5.8,5],b:[5.8,8],h:4}),3.385);
 near(wallHeight({capped:true}),2.55);
 env.mainH=4.2;
 for(const h of [1.2,2.07,2.36])near(wallHeight({h}),h);
});

test('Corridor paint covers both ceiling legs and the step closes up to the deck',()=>{
 const ceiling=new THREE.MeshBasicMaterial(),paint=new THREE.MeshBasicMaterial();
 Object.assign(env,{THREE,mats:{ceiling,'corridor-corner':paint}});
 for(const [start,end] of [['function slab(','polygon(architecture,footprint'],['function buildCorridorCeiling(','function makeCeilings(']])
  vm.runInContext(app.slice(app.indexOf(start),app.indexOf(end)),env);
 const {X,Z}=vm.runInContext('({X,Z})',env);
 for(const deck of [4,4.2]){
  const roof=new THREE.Group(),level=deck-.615;
  env.buildCorridorCeiling(roof,level,deck,2.55,X(936)-.035,Z(435),Z(576)+.035);
  roof.updateMatrixWorld();
  const hit=(origin,dir)=>new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...dir)).intersectObjects(roof.children)[0];
  for(const [x,z,material] of [[6,4.35,paint],[8.1,2.4,paint],[4,6,ceiling],[8,1,ceiling]]){
   const h=hit([x,1,z],[0,1,0]);
   assert.ok(Math.abs(h.point.y-level)<1e-5);
   assert.equal(h.object.material[0]??h.object.material,material);
  }
  for(const z of [3,4.25])for(const y of [level+.025,deck-.2,deck-.04])
   assert.ok(hit([10,y,z],[-1,0,0]));
  assert.equal(hit([10,2.8,3],[-1,0,0]).object.name,'Entry upper return');
  assert.equal(hit([10,2.8,4.25],[-1,0,0]),undefined);
 }
});

test('Each socket and control has a separate wall mount at its nominal height',()=>{
 vm.runInContext(app.match(/const eastFace=[^;]+;/)[0],env);
 const mounts=electricalMounts(vm.runInContext('({X,Z,sde,eastFace})',env));
 const points=electricalPoints.filter(row=>['Control','Outlet'].includes(row[2]));
 assert.equal(mounts.size,71);
 for(const row of points){
  const mount=mounts.get(row[0]);
  assert.equal(mount.row,row);
  const {x,y,z,rotation}=mount;
  assert.ok([x,y,z,rotation].every(Number.isFinite));
  if(typeof row[6]==='number')assert.equal(y,row[6]/100);
  for(const other of mounts.values()){
   if(other===mount||other.rotation!==rotation)continue;
   assert.ok(Math.hypot(x-other.x,z-other.z)>=.082||Math.abs(y-other.y)>=.082,row[0]+' overlaps '+other.row[0]);
  }
 }
});

test('Entry cap fits between the painted wall tops without coplanar overlap',()=>{
 const caps=[];
 const scope=vm.createContext({mainH:4,mats:{},plasterHeight:()=>3.385,joineryHeight:()=>2.55,boxRoof:{},slab:(_,outline)=>caps.push(outline)});
 vm.runInContext(app.slice(app.indexOf('const anchors='),app.indexOf('const footprint=')),scope);
 scope.buildCorridorCeiling=()=>{};
 scope.roof={};
 vm.runInContext(app.slice(app.indexOf('const west=X(936)'),app.indexOf('for(let z=.17;')),scope);
 const [bath,entry]=caps;
 assert.ok(Math.abs(entry[0][0]-env.X(936)-.035)<1e-6);
 assert.ok(Math.abs(entry[1][0]-env.X(1076)+.035)<1e-6);
 assert.ok(Math.abs(entry[2][1]-vm.runInContext('Z(576)-.035',scope))<1e-6);
 assert.equal(bath[3][1],entry[0][1]);
});
