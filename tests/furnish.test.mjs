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
 assert.equal(new Set(library.map(([id])=>id)).size,24);
 const factories=new Map();
 registerLibrary(factories,furnitureBuilder({wood:new THREE.MeshStandardMaterial()}));
 for(const [id,factory] of factories){
  const box=new THREE.Box3().setFromObject(factory.make());
  const size=box.getSize(new THREE.Vector3());
  assert.equal(library.find(row=>row[0]===id)[3],[size.x,size.z].map(v=>Math.round(v*100)).join('×'));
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
