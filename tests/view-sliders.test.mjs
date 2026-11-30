import assert from 'node:assert/strict';
import {headingOf,polarOf,orbitTo,headingFromFraction,fractionFromHeading,polarFromFraction,fractionFromPolar} from '../dist/view-sliders.js';
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t,length=v=>Math.hypot(v.x,v.y,v.z);
const offset={x:6,y:9,z:8},radius=length(offset);
// Turning keeps the distance and the height; only the heading changes.
for(const heading of [-180,-90,0,37,135,180]){const next=orbitTo(offset,heading,polarOf(offset));assert.ok(near(length(next),radius,1e-9)&&near(next.y,offset.y,1e-9));assert.ok(near(Math.cos((headingOf(next)-heading)*Math.PI/180),1,1e-9));}
// Raising or lowering keeps the distance and the heading; only the height changes.
const heading=headingOf(offset);let last=-Infinity;for(const fraction of [0,.25,.5,.75,1]){const polar=polarFromFraction(fraction,.02,Math.PI*.49),next=orbitTo(offset,heading,polar);
 assert.ok(near(length(next),radius,1e-9)&&near(headingOf(next),heading,1e-6));assert.ok(next.y>last);last=next.y;assert.ok(near(fractionFromPolar(polar,.02,Math.PI*.49),fraction,1e-9));}
// The ends of the height bar are the lowest allowed view and straight overhead.
assert.ok(near(polarFromFraction(0,.02,1.5),1.5)&&near(polarFromFraction(1,.02,1.5),.02)&&near(polarFromFraction(7,.02,1.5),.02)&&near(fractionFromPolar(3,.02,1.5),0));
// The turn bar covers the whole circle, with heading 0 (seen from the street side) in the middle.
assert.equal(headingFromFraction(.5),0);assert.equal(headingFromFraction(0),-180);assert.equal(headingFromFraction(1),180);assert.equal(fractionFromHeading(0),.5);assert.ok(near(fractionFromHeading(90),.75)&&near(fractionFromHeading(-90),.25)&&near(fractionFromHeading(270),.25));
for(const degrees of [-170,-45,0,60,179])assert.ok(near(headingFromFraction(fractionFromHeading(degrees)),degrees,1e-9));
assert.ok(near(headingOf({x:0,y:1,z:5}),0)&&near(headingOf({x:5,y:1,z:0}),90)&&near(polarOf({x:0,y:4,z:0}),0)&&near(polarOf({x:3,y:0,z:0}),Math.PI/2));
console.log('PASS: the camera scrollbars turn and raise the view without changing its target or distance');
