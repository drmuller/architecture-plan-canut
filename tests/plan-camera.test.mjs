import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraMotion} from '../dist/view-joystick.js';
import {planLayers} from '../dist/plan-layers.js';

test('Floor motion follows the camera heading and remains consistent across frame rates',()=>{
 const motion=(keys,heading=0,dt=.1,plan=false)=>cameraMotion(new Set(keys),heading,5,dt,plan);
 const forward=motion(['w']);
 assert.ok(forward.z<0);
 assert.ok(Math.abs(motion(['w'],Math.PI/2).x-forward.z)<1e-8);
 const diagonal=motion(['w','d']);
 assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)+forward.z)<1e-8);
 assert.equal(motion(['shift','arrowup'],0,.05).z,forward.z);
 assert.ok(motion(['q']).yaw<0);
 assert.equal(motion(['e'],0,.1,true).yaw,0);
});

test('DET layers include both architectural drawings and independent utility paths',()=>{
 for(const layer of ['before','after','hot','cold','soil','waste','heating','air','wires']){
  assert.match(planLayers[layer],/^M[MLC0-9. ]+$/);
 }
 assert.notEqual(planLayers.before,planLayers.after);
 assert.ok(planLayers.cold.includes('144.63 380.57'));
 assert.ok(planLayers.hot.includes('144.64 383.57'));
});

test('Room framing fits floor and furniture corners on tall and wide screens',async()=>{
 const {roomPose}=await import('../dist/view-joystick.js');
 const {PerspectiveCamera,Vector3}=await import('../dist/vendor/three.module.js');
 for(const aspect of [.52,1,1.8])for(const bounds of [[2.26,3.98,4.55,1.85,8,66],[4.38,6.8,2.74,3.75,-17,59]]){
  const [x,z,w,d]=bounds,{p,t}=roomPose(bounds,aspect);
  const camera=new PerspectiveCamera(40,aspect,.01,100);
  camera.position.fromArray(p);camera.lookAt(...t);camera.updateMatrixWorld();
  for(const a of [-1,1])for(const b of [-1,1])for(const y of [0,1.56]){
   const point=new Vector3(x+a*w/2,y,z+b*d/2).project(camera);
   assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<.9);
  }
 }
});
