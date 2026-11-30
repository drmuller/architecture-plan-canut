import assert from 'node:assert/strict';
import {headingOf,polarOf,orbitTo,headingFromFraction,fractionFromHeading,heightFromFraction,fractionFromHeight,pedestal} from '../dist/view-sliders.js';
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t,length=v=>Math.hypot(v.x,v.y,v.z);
const offset={x:6,y:9,z:8},radius=length(offset);
// Turning keeps the distance and the height; only the heading changes.
for(const heading of [-180,-90,0,37,135,180]){const next=orbitTo(offset,heading,polarOf(offset));assert.ok(near(length(next),radius,1e-9)&&near(next.y,offset.y,1e-9));assert.ok(near(Math.cos((headingOf(next)-heading)*Math.PI/180),1,1e-9));}
// The height bar is a lift: the camera keeps its place on the plan and its line of sight.
const bounds={min:{x:-1,y:0,z:-1},max:{x:15.5,y:3,z:11}},eye={x:9,y:6,z:9},aim={x:7,y:0,z:5},unit=(a,b)=>{const d={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z},l=length(d);return {x:d.x/l,y:d.y/l,z:d.z/l};},sight=unit(eye,aim);
for(const height of [.4,1.6,3,6,9]){const next=pedestal(eye,aim,height,bounds);assert.deepEqual([next.position.x,next.position.y,next.position.z],[eye.x,height,eye.z]);
 const after=unit(next.position,next.target);assert.ok(near(after.x,sight.x,1e-9)&&near(after.y,sight.y,1e-9)&&near(after.z,sight.z,1e-9),'line of sight kept at '+height+' m');assert.ok(near(next.target.y,0,1e-9),'orbit point on the floor');}
// A level or upward view has no floor point, so the orbit point keeps its distance.
const level=pedestal({x:5,y:1.6,z:5},{x:9,y:1.6,z:5},2.2,bounds);assert.deepEqual(level.position,{x:5,y:2.2,z:5});assert.ok(near(level.target.x,9)&&near(level.target.y,2.2)&&near(level.target.z,5));
// When the line of sight would leave the model, the orbit point stays inside its bounds.
const far=pedestal({x:19,y:16,z:21},{x:7,y:1,z:4.3},30,bounds);assert.deepEqual([far.position.x,far.position.y,far.position.z],[19,30,21]);
for(const axis of ['x','y','z'])assert.ok(far.target[axis]>=bounds.min[axis]&&far.target[axis]<=bounds.max[axis]);
const low=pedestal({x:19,y:16,z:21},{x:7,y:1,z:4.3},1.6,bounds);assert.deepEqual([low.target.x,low.target.y,low.target.z],[15.5,0,11]);
// The bar's scale is geometric: its middle is the height of a ceiling, not of the sky.
assert.ok(near(heightFromFraction(0,.3,30),.3)&&near(heightFromFraction(1,.3,30),30)&&near(heightFromFraction(.5,.3,30),3)&&near(heightFromFraction(9,.3,30),30));
for(const height of [.3,1.2,1.65,4,16,30])assert.ok(near(heightFromFraction(fractionFromHeight(height,.3,30),.3,30),height,1e-9));assert.equal(fractionFromHeight(.01,.3,30),0);assert.equal(fractionFromHeight(90,.3,30),1);
// The turn bar covers the whole circle, with heading 0 (seen from the street side) in the middle.
assert.equal(headingFromFraction(.5),0);assert.equal(headingFromFraction(0),-180);assert.equal(headingFromFraction(1),180);assert.equal(fractionFromHeading(0),.5);assert.ok(near(fractionFromHeading(90),.75)&&near(fractionFromHeading(-90),.25)&&near(fractionFromHeading(270),.25));
for(const degrees of [-170,-45,0,60,179])assert.ok(near(headingFromFraction(fractionFromHeading(degrees)),degrees,1e-9));
assert.ok(near(headingOf({x:0,y:1,z:5}),0)&&near(headingOf({x:5,y:1,z:0}),90)&&near(polarOf({x:0,y:4,z:0}),0)&&near(polarOf({x:3,y:0,z:0}),Math.PI/2));
console.log('PASS: the turn bar orbits at a fixed distance and height; the height bar lifts the camera without turning it');
