import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {wallSightBoxes,sightLevel,needsClearance,limitBoom,turnPlayCamera} from '../dist/play-physics.js';

const point=(x,y,z)=>new THREE.Vector3(x,y,z);
const lens=point(0,1.8,3),head=point(0,1.6,0),torso=point(0,1.2,0);
function solid(x,bottom,width,height){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,.1));
 mesh.position.set(x,bottom+height/2,1.5);
 return {mesh,bottom,height,top:bottom+height};
}

test('Door openings transmit sight even when the lintel and jambs belong to one wall',()=>{
 const parts=[solid(-1,0,1,3),solid(1,0,1,3),solid(0,2.1,1,.9)];
 const boxes=wallSightBoxes({parts,h:3},3);
 assert.equal(sightLevel(boxes,lens,head,torso),0);
 const camera=lens.clone();
 limitBoom(head,camera,[{boxes}]);
 assert.ok(camera.equals(lens));
 assert.equal(sightLevel(boxes,point(2,1.8,3),head,torso),2);
});

test('A shortened wall still blocks the original sight line, and the camera stops in front',()=>{
 const part=solid(0,0,2,3);
 part.mesh.scale.y=.035;
 part.mesh.position.y=.0525;
 const boxes=wallSightBoxes({parts:[part],h:3},3);
 assert.equal(sightLevel(boxes,lens,head,torso),2);
 const camera=lens.clone();
 limitBoom(head,camera,[{boxes}]);
 assert.ok(camera.z>1.25&&camera.z<1.31);
 assert.equal(sightLevel(boxes,camera,head,torso),0);
});

test('Partial obstructions must persist, full obstructions clear immediately, and recovery waits',()=>{
 const boxes=wallSightBoxes({parts:[solid(0,0,2,1.58)],h:3},3);
 assert.equal(sightLevel(boxes,lens,head,torso),1);
 const state={};
 assert.equal(needsClearance(state,1,0),false);
 assert.equal(needsClearance(state,0,80),false);
 assert.equal(needsClearance(state,1,100),false);
 assert.equal(needsClearance(state,1,215),true);
 assert.equal(needsClearance(state,0,400),true);
 assert.equal(needsClearance(state,0,500),false);
 assert.equal(needsClearance(state,2,510),true);
});

test('POV reverses both look axes without changing third-person controls',()=>{
 const chase={pov:false,yaw:0,pitch:0},eyes={pov:true,yaw:0,pitch:0};
 for(const camera of [chase,eyes])turnPlayCamera(camera,.3,.2);
 assert.equal(chase.yaw,-.3);
 assert.equal(chase.pitch,.2);
 assert.equal(eyes.yaw,.3);
 assert.equal(eyes.pitch,-.2);
 turnPlayCamera(eyes,0,2);
 assert.equal(eyes.pitch,-1.35);
});
