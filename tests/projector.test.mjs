import test from 'node:test';
import assert from 'node:assert/strict';
import {projectionTarget} from '../dist/projector.js';

test('Projector centres on the nearest solid bay and tracks rotation',()=>{
 const front={a:[0,5],b:[7,5],thick:.1,h:4,openings:[{at:4,width:1}]};
 const side={a:[7,0],b:[7,5],thick:.1,h:4,openings:[]};
 const walls=[side,front,{...front,a:[0,3],b:[7,3],h:.51}];
 const origin={x:1,z:1};
 const hit=projectionTarget(origin,0,walls);
 assert.equal(hit.wall,front);
 assert.equal(hit.center,2);
 assert.equal(hit.side,-1);
 assert.equal(hit.width,2.54);
 const turned=projectionTarget(origin,Math.PI/2,walls);
 assert.equal(turned.wall,side);
 assert.equal(turned.center,2.5);
 assert.equal(turned.side,1);
 assert.equal(projectionTarget({x:4.5,z:1},0,walls),null);
 assert.equal(projectionTarget(origin,Math.PI,walls),null);
});
