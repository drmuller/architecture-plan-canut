import test from 'node:test';
import assert from 'node:assert/strict';
import {diningChairPlaces,tidyDiningLayout} from '../dist/furniture-models.js';

for(const extended of [false,true]){
 test('Six clear places at the '+(extended?'extended':'closed')+' dining table',()=>{
  const seats=Object.values(diningChairPlaces(0,0,0,extended));
  assert.equal(seats.length,6);
  for(const [i,p] of seats.entries()){
   assert.ok(Math.abs(p.x ? Math.cos(p.angle) : Math.sin(p.angle))<.001);
   assert.ok(p.x*Math.sin(p.angle)+p.z*Math.cos(p.angle)<0);
   for(const q of seats.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.55);
  }
 });
 test('Restore a rotated '+(extended?'extended':'closed')+' table without disturbing the lounge',()=>{
  const table={id:'dining-table',x:10,z:5,angle:1.2};
  const old=diningChairPlaces(10,5,1.2,extended,true);
  const updated=diningChairPlaces(10,5,1.2,extended);
  const lounge={id:'armchair-south',x:8,z:6,angle:0};
  const custom={id:'chair-west-0',x:9,z:7,angle:.5};
  const stray={...table,id:'armchair-north'};
  const items=[table,lounge,custom,stray,{...stray,id:'copy',of:stray.id},
   {id:'chair-east-2',...old['chair-east-2']},{...table,id:'chair-west-1'}];
  const result=tidyDiningLayout(items,extended);
  assert.deepEqual(result,[table,lounge,custom,{...stray,removed:true},
   {id:'chair-east-2',...updated['chair-east-2']},{id:'chair-west-1',...updated['chair-west-1']}]);
  assert.deepEqual(tidyDiningLayout(result,extended),result);
 });
}
