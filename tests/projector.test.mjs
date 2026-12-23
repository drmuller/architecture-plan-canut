import test from 'node:test';
import assert from 'node:assert/strict';
import {projectionTarget,tabletopSupport,tabletopDevice} from '../dist/projector.js';

test('Projector follows the optical axis and tracks rotation',()=>{
 const front={a:[0,5],b:[7,5],thick:.1,h:4,openings:[{at:4,width:1}]};
 const side={a:[7,0],b:[7,5],thick:.1,h:4,openings:[]};
 const walls=[side,front,{...front,a:[0,3],b:[7,3],h:.51}];
 const origin={x:1,z:1};
 const hit=projectionTarget(origin,0,walls);
 assert.equal(hit.wall,front);
 assert.equal(hit.center,1);
 assert.equal(hit.side,-1);
 assert.equal(hit.width,1.88);
 const turned=projectionTarget(origin,Math.PI/2,walls);
 assert.equal(turned.wall,side);
 assert.ok(Math.abs(turned.center-1)<1e-8);
 const angled=projectionTarget(origin,.25,walls);
 assert.ok(Math.abs(angled.center-(1+Math.tan(.25)*(4-.056)))<1e-8);
 const edge=projectionTarget({x:3.7,z:1},0,walls);
 assert.equal(edge.center,3.7);
 assert.ok(Math.abs(edge.width-.48)<1e-8);
 assert.equal(turned.side,1);
 assert.equal(projectionTarget({x:4.5,z:1},0,walls),null);
 assert.equal(projectionTarget(origin,Math.PI,walls),null);
});

test('Projector placement uses the top under the pointer, not the floor behind it',()=>{
 const table={position:{x:1,z:2},rotation:{y:0},userData:{furniture:{id:'oak-table~1',of:'oak-table'}}};
 const bounds=()=>({min:{x:-.8,z:-.4},max:{x:.8,z:.4,y:.75}});
 const ray={origin:{x:1,y:2,z:3.25},direction:{x:0,y:-1,z:-1}};
 const floor={x:1,z:1.25};
 assert.equal(tabletopSupport([table],bounds,floor),null);
 assert.deepEqual(tabletopSupport([table],bounds,floor,ray),{root:table,height:.75,x:1,z:2});
 assert.equal(tabletopSupport([table],bounds,{x:1,z:2.39}),null);
 table.rotation.y=Math.PI/2;
 assert.equal(tabletopSupport([table],bounds,{x:1,z:2.39}).height,.75);
 table.userData.furniture.removed=true;
 assert.equal(tabletopSupport([table],bounds,floor,ray),null);
});

test('The highest available support wins and its decorations do not determine height',()=>{
 const desk={position:{x:0,z:0},rotation:{y:0},userData:{furniture:{id:'desk-wall'},projectorTop:.73}};
 const drawer={...desk,userData:{furniture:{id:'drawer-unit'}}};
 const bounds=o=>({min:{x:-.15,z:-.25},max:{x:.15,z:.25,y:o===desk?1.3:.58}});
 assert.equal(tabletopSupport([drawer,desk],bounds,{x:0,z:0}).height,.73);
});

test('The toaster rests whole on a worktop, off the sink, whether original or copied',()=>{
 assert.ok(tabletopDevice('toaster'));assert.ok(!tabletopDevice('stroller-yoyo'));assert.ok(!tabletopDevice(undefined));
 const span=(x,half)=>({position:{x,z:.32},rotation:{y:0},userData:{furniture:{id:'worktop'},projectorTop:.9,half}});
 const tops=[span(.35,.35),span(1.6,.4)],bounds=o=>({min:{x:-o.userData.half,z:-.31},max:{x:o.userData.half,z:.31,y:.9}});
 const seat=x=>tabletopSupport(tops,bounds,{x,z:.05},null,'toaster',0);
 // Dropped at the very end and against the wall, it slides in until its base fits.
 const end=seat(.01);
 assert.equal(end.height,.9);assert.ok(Math.abs(end.x-.15)<1e-9);assert.ok(Math.abs(end.z-.095)<1e-9);
 assert.ok(Math.abs(seat(.69).x-.55)<1e-9);
 assert.equal(seat(.95),null);
});
