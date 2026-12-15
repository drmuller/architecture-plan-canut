import test from 'node:test';
import assert from 'node:assert/strict';
import {LYON} from '../dist/lyon-data.js';
import {LANDMARKS,landmarkPosition} from '../dist/part-dieu.js';
import {skylineLight} from '../dist/city.js';
import {SITE} from '../dist/building-intro.js';

test('Local terrain and city records have valid geometry and plausible elevations',()=>{
 assert.equal(LYON.terrain.length,101*101);
 assert.ok(LYON.terrain.every(Number.isFinite));
 assert.ok(LYON.blocks.length>150);
 for(const [base,roof,rings] of LYON.blocks){
  assert.ok(base<roof&&roof-base<100);
  assert.ok(rings[0].length>=3);
  assert.ok(rings.flat(2).every(Number.isFinite));
 }
});

test('Five Part-Dieu towers project southeast at true angular scale',()=>{
 assert.equal(LANDMARKS.length,5);
 for(const [,east,south,roof] of LANDMARKS){
  const [x,y,z]=landmarkPosition(east,south,roof);
  const bearing=SITE.facadeBearing-Math.atan2(x-13.18,z-9.3)*180/Math.PI;
  assert.ok(bearing>132&&bearing<146);
  assert.ok(Math.abs(bearing-Math.atan2(east,-south)*180/Math.PI)<1e-6);
  assert.ok(y>18&&y<90);
 }
});

test('Distant terrain screens the low sun and leaves high sun clear',()=>{
 assert.equal(LYON.horizon.length,2048);
 const highest=LYON.horizon.indexOf(Math.max(...LYON.horizon));
 const angle=(highest+.5)*Math.PI*2/2048;
 assert.equal(skylineLight([Math.sin(angle),.01,Math.cos(angle)]),0);
 assert.equal(skylineLight([Math.sin(angle),1,Math.cos(angle)]),1);
});

test('Exterior buildings stay clear of both bedrooms at apartment height',()=>{
 // Sample the bedroom strip every 10 cm, including the western window reveal.
 function contains(ring,x,z){
  let inside=false;
  for(let i=0;i<ring.length;i++){
   const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
   if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
 }
 for(const [base,roof,[outer,...holes]] of LYON.blocks){
  if(base>=4||roof<=0)continue;
  for(let x=0;x<5.7;x+=.1)for(let z=5;z<8.67;z+=.1){
   if(contains(outer,x,z))assert.ok(holes.some(h=>contains(h,x,z)),`Exterior block inside bedroom at ${x},${z}`);
  }
 }
});
