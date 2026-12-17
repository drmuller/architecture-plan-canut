import test from 'node:test';
import assert from 'node:assert/strict';
import {livingPresets,livingArrangement,diningChairPlaces,EXTENDING_TABLE,GLASS_COFFEE_TABLE} from '../dist/furniture-models.js';

for(const preset of livingPresets)test(preset.name+' keeps the dining set together and the lounge accessible',()=>{
 const extra={id:'baby-gym',x:4,z:8,angle:0};
 const start=[extra,{id:'person',x:12,z:7,angle:0}];
 const result=livingArrangement(preset,start);
 assert.deepEqual(livingArrangement(preset,result.furniture),result);
 assert.deepEqual(start[0],extra);
 assert.equal(start[1].x,12);
 const items=new Map(result.furniture.map(o=>[o.id,o]));
 assert.equal(items.size,result.furniture.length);
 assert.deepEqual(items.get(extra.id),extra);
 const {x,z,angle}=items.get('dining-table'),{extended}=result.diningTable;
 const half=(extended?EXTENDING_TABLE.extendedLength:EXTENDING_TABLE.length)/2;
 assert.ok(x-half-8.63>=.9&&13.755-x-half>=.9);
 const chairs=result.furniture.filter(o=>o.id.startsWith('chair-')&&!o.removed);
 assert.equal(chairs.length,extended?6:4);
 const positions=diningChairPlaces(x,z,angle,extended);
 for(const chair of chairs){
  assert.equal(chair.group,'dining');
  assert.equal(chair.x,positions[chair.id].x);
  assert.equal(chair.z,positions[chair.id].z);
 }
 const coffee=items.get('coffee-table'),carmo=items.get('sofa-carmo~1');
 const gap=Math.abs(carmo.x-coffee.x)-.91/2-GLASS_COFFEE_TABLE.depth/2;
 assert.ok(gap>=.38&&gap<=.45);
 if(!preset.window)assert.ok(carmo.x-.91/2-8.63>=1);
 for(const [id,target] of [['light-patraix-0',items.get('dining-table')],['light-patraix-1',coffee]]){
  assert.equal(items.get(id).x,target.x);
  assert.equal(items.get(id).z,target.z);
 }
});
