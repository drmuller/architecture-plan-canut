import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {footprintOf,sortBoxes,resolveCircle,floorHeight,turnToward,chaseCamera} from '../dist/play-physics.js';
const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
const mesh=(w,h,d,x,y,z,turn=0,tilt=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));m.position.set(x,y,z);m.rotation.set(tilt,turn,0,'YXZ');m.updateMatrixWorld(true);return m;};
// A wall 4 m long, 20 cm thick and 2.5 m high, standing along x.
const wall=footprintOf(mesh(4,2.5,.2,2,1.25,0));assert.ok(near(wall.x,2)&&near(wall.z,0)&&near(wall.hx,2)&&near(wall.hz,.1)&&near(wall.y0,0)&&near(wall.y1,2.5));
// The figure stops with its edge on the wall face, and slides along it.
let p=resolveCircle(1.5,.2,.25,[wall]);assert.ok(p.touched&&near(p.z,.35)&&near(p.x,1.5));
p=resolveCircle(1.5,.6,.25,[wall]);assert.ok(!p.touched&&near(p.z,.6));
// Walking straight at it from far ends on the near side, never through.
let z=1,x=1;for(let i=0;i<200;i++){z-=.02;({x,z}=resolveCircle(x,z,.25,[wall]));}assert.ok(near(z,.35));
// A piece turned 30° keeps its own heading: contact is measured in its frame.
const turned=footprintOf(mesh(2,1,.6,5,.5,5,Math.PI/6));assert.ok(near(turned.hx,1)&&near(turned.hz,.3)&&near(Math.hypot(turned.cos,turned.sin),1));
const normal={x:Math.sin(Math.PI/6),z:Math.cos(Math.PI/6)};p=resolveCircle(5+normal.x*.4,5+normal.z*.4,.25,[turned]);
assert.ok(p.touched&&near((p.x-5)*normal.x+(p.z-5)*normal.z,.55,1e-6),'pushed out along the face normal');
// A corner between two walls holds the figure in the corner.
const side=footprintOf(mesh(.2,2.5,4,0,1.25,2));p=resolveCircle(.2,.2,.25,[wall,side]);assert.ok(p.x>=.35-1e-6&&p.z>=.35-1e-6);
// Starting inside a box (a door closed on the figure) leaves by the nearest face.
p=resolveCircle(2,.02,.25,[wall]);assert.ok(near(p.z,.35)&&near(p.x,2));
// A tilted mesh uses its world bounds.
const tilted=footprintOf(mesh(.4,1,.1,3,1,3,0,.5));assert.equal(tilted.cos,1);assert.ok(tilted.hz>.05&&tilted.y1>1.3);
// Sorting: a rug and a lintel do not block; a kerb is a step; a table does.
const rug=footprintOf(mesh(2,.014,3,8,.007,8)),kerb=footprintOf(mesh(.85,.125,1.5,9,.0625,2)),lintel=footprintOf(mesh(1,.4,.1,6,2.3,6)),table=footprintOf(mesh(.9,.03,1.2,7,.745,7));
const {blocking,low}=sortBoxes([wall,rug,kerb,lintel,table]);assert.deepEqual(blocking,[wall,table]);assert.deepEqual(low,[kerb]);
assert.ok(near(floorHeight(9,2,low),.125)&&floorHeight(12,2,low)===0);
// Turning takes the short way round, at a limited rate.
assert.ok(near(turnToward(3,-3,.1),3.1)&&near(turnToward(0,1,.25),.25)&&near(turnToward(0,.1,.25),.1));
// The camera sits behind the figure: with yaw 0 the figure looks along +z and the camera is at -z.
const cam=chaseCamera({x:1,y:1.4,z:1},0,.3,3);assert.ok(near(cam.x,1)&&cam.z<1&&cam.y>1.4&&near(Math.hypot(cam.x-1,cam.y-1.4,cam.z-1),3));
console.log('PASS: the figure is stopped by walls and furniture, slides along them, steps onto low things, and the camera follows behind');
