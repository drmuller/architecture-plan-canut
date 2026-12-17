import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {furnitureBuilder,isolateFurnitureMaterials,applyFurnitureColours} from '../dist/furniture-models.js';

const material=()=>new THREE.MeshStandardMaterial();
const builder=furnitureBuilder({wood:material(),linen:material(),blanket:material()});
test('Pillows rest on the mattress and the striped percale follows the fabric',()=>{
 const bed=builder.stripedBed(1.6,2);
 const pillows=bed.children.filter(o=>o.name==='Pillow');
 assert.equal(pillows.length,2);
 const parts=isolateFurnitureMaterials(bed);
 applyFurnitureColours(parts,{bedding:'#87a999'});
 for(const p of pillows){
  const bounds=new THREE.Box3().setFromObject(p,true);
  assert.ok(Math.abs(bounds.min.y-.62)<.004);
  assert.ok(bounds.max.y>.79&&bounds.min.z>-.965);
  assert.ok(bounds.max.x<.8&&bounds.min.x>-.8);
  assert.ok(p.getObjectByName('Pillow piping'));
  assert.equal(p.material.color.getHexString(),'87a999');
  assert.equal(p.material.userData.boxProject,undefined);
  assert.equal(p.material.map.repeat.x,1/.17);
 }
 assert.equal(builder.bed(.9,2).children.filter(o=>o.name==='Pillow').length,1);
});
test('Sewn panels have finite normals and UVs, with a continuous drop over the foot',()=>{
 const bed=builder.stripedBed(1.6,2);
 for(const name of ['Duvet','Turned hem','Pillow']){
  const geo=bed.getObjectByName(name).geometry;
  for(const key of ['normal','position','uv'])assert.ok(geo.attributes[key].array.every(Number.isFinite));
  assert.ok(geo.index.count/3<15000);
 }
 const bounds=new THREE.Box3().setFromObject(bed.getObjectByName('Duvet'));
 assert.ok(bounds.min.y<.45&&bounds.min.y>.25);
 assert.ok(bounds.max.z>1&&bounds.max.z<1.10);
});
