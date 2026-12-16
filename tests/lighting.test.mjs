import test from 'node:test';
import assert from 'node:assert/strict';
import {createLighting,electricalPoints} from '../dist/electrical.js';

test('Each DET control operates a light and the two bathroom rockers work independently',()=>{
 for(const [id,,type] of electricalPoints){
  const lights=createLighting();
  if(type!=='Control'){assert.deepEqual(lights.options(id),[]);continue;}
  assert.equal(lights.options(id).length,id==='C11'?2:1);
  const [name]=lights.press(id);
  assert.equal(lights.level(name),1);
  if(id==='C11'){
   assert.equal(lights.level('bathroom mirror'),0);
   lights.press(id,1);
   lights.press(id);
   assert.equal(lights.level(name),0);
   assert.equal(lights.level('bathroom mirror'),1);
  }
 }
});

test('Two-way pairs share a circuit and manual choices survive changes in daylight',()=>{
 const lights=createLighting();
 for(const [a,b] of [['C03','C05'],['C04','C07']]){
  const [key]=lights.press(a);
  assert.deepEqual(lights.press(b),[key,0]);
 }
 lights.setAuto(1);
 assert.equal(lights.level('bedroom light'),0);
 assert.equal(lights.level('shower spots'),0);
 assert.equal(lights.level('WC'),1);
 lights.reset();
 assert.equal(lights.level('bedroom light'),1);
});

test('Both corridor dimmers share a level, the push-button remembers it and kitchen stays independent',()=>{
 const lights=createLighting();
 for(const [id,level] of [['C12',1],['C13',.6],['C14',.25],['C12',0],['C12',.25],['C13',0],['C14',1]]){
  assert.deepEqual(lights.press(id),['corridor',level]);
  assert.equal(lights.level('kitchen'),0);
 }
 for(const level of [1,.6,.25,0])assert.deepEqual(lights.press('C17'),['kitchen',level]);
 assert.equal(lights.level('corridor'),1);
});

test('First use brightens a faint dusk glow and switches off full evening light',()=>{
 const lights=createLighting();
 lights.setAuto(.04);
 assert.deepEqual(lights.press('C13'),['corridor',1]);
 assert.deepEqual(lights.press('C10'),['WC',1]);
 lights.setAuto(1);
 assert.deepEqual(lights.press('C09'),['office',0]);
});

test('Switches preserve visible light count and update power without changing the daylight rig',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const {PointLight}=await import('../dist/vendor/three.module.js');
 const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
 const lighting=createLighting();
 const lampLights=Array.from({length:4},()=>Object.assign(new PointLight(),{name:'corridor',userData:{power:2}}));
 const portable=new PointLight();
 const context={lighting,lampLights,plates:new Map(),lampShades:new Map(),bindShade(){},
  movableObjects:[{userData:{lamp:portable,furniture:{id:'lamp'}}}],portableCircuits:{lamp:'plug-in lamps'}};
 const update=runInNewContext(source.slice(source.indexOf('let lightingPending='),source.indexOf('function buildCorridorCeiling('))+'\nrefreshLighting',context);
 update();
 assert.equal(portable.intensity,0);
 for(const id of ['C12','C13','C14','C12','C16','C16']){
  const [name]=lighting.press(id);
  update(name);
  for(const light of lampLights){
   assert.equal(light.visible,true);
   assert.equal(light.intensity,2*lighting.level('corridor'));
  }
  assert.equal(portable.visible,true);
  assert.equal(portable.intensity,2.6*lighting.level('plug-in lamps'));
 }
});
