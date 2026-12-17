import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from '../dist/vendor/three.module.js';
import {stepPaxDoor,defaultPax,paxBuilder,paxDoors,quarterFront,validatePax} from '../dist/pax.js';
import {validateDesign,designFingerprint} from '../dist/design-format.js';

test('PAX frames and leaves fit the four standard runs',()=>{
 const {make,populate}=paxBuilder();
 for(const modules of [[.5],[1],[1,.5],[1,.75]]){
  const root=make(modules,defaultPax),width=modules.reduce((a,b)=>a+b);
  const {min,max}=new Box3().setFromObject(root);
  assert.ok(Math.abs(max.x-min.x-width+.002)<1e-6);
  assert.ok(Math.abs(max.y-2.364)<1e-6 && Math.abs(min.y)<1e-6);
  const parts=[];root.traverse(o=>{if(o.isMesh)parts.push(o.geometry.parameters);});
  assert.equal(parts.filter(p=>Math.abs(p.depth-.58)<1e-6).length,2*modules.length);
  const doors=parts.filter(p=>p.depth===.014);
  assert.deepEqual(doors.map(p=>p.width),modules.flatMap(m=>m===1?[.495,.495]:m===.75?[.495,.245]:[.495]));
  assert.ok(doors.every(p=>Math.abs(p.height-2.294)<1e-6));
  for(const [door,[colours]] of Object.entries(paxDoors))
   for(const finish of colours)populate(root,validatePax({...defaultPax,door,finish}));
 }
});

test('narrow fronts match when available and allow explicit overrides',()=>{
 assert.equal(quarterFront(defaultPax),'FORSAND-white');
 const style={...defaultPax,door:'BERGSBO'};
 assert.equal(quarterFront(style),'ÅHEIM-silver');
 assert.equal(quarterFront({...style,narrow:'FARDAL-white'}),'FARDAL-white');
 for(const bad of [{door:'__proto__'},{finish:'silver'},{narrow:'BERGSBO-white'}])
  assert.throws(()=>validatePax({...style,...bad}),/Unsupported PAX/);
});

test('design imports preserve PAX choices and accept legacy designs',()=>{
 const spec={surfaces:[],furnitureIds:[],finishes:[]};
 const base={format:'ivry-design',version:1,units:'metres',materials:{},textures:{},ceilings:{box:2.55,main:4},furniture:[]};
 const pax={...defaultPax,frame:'graphite',door:'BERGSBO',finish:'taupe'};
 const design=validateDesign({...base,pax},spec);
 assert.deepEqual(design.pax,pax);
 assert.notEqual(designFingerprint(design),designFingerprint(validateDesign(base,spec)));
});

test('independent wardrobe finishes survive export and are validated for copies',()=>{
 const base={format:'ivry-design',version:1,units:'metres',materials:{},textures:{},ceilings:{box:2.55,main:4},furniture:[],pax:defaultPax};
 const spec={surfaces:[],furnitureIds:[],finishes:[]};
 const office={...defaultPax,frame:'graphite',door:'BERGSBO',finish:'taupe'};
 const byId={'wardrobe-office':office,'wardrobe-office~1':defaultPax,shower:office};
 const design=validateDesign({...base,pax:{...defaultPax,byId}},spec);
 assert.deepEqual(design.pax.byId,byId);
 assert.notEqual(designFingerprint(design),designFingerprint(validateDesign(base,spec)));
 assert.throws(()=>validatePax({...defaultPax,byId:{shower:{...office,frame:'invalid'}}}),/Unsupported/);
 assert.throws(()=>validatePax({...defaultPax,byId:{desk:office}}),/Unknown wardrobe/);
});

test('office PAX keeps three doors and a left-facing 20 cm extension after restyling',()=>{
 const {make,populate}=paxBuilder();
 const root=make([1,.5],defaultPax,{sideUnit:true});
 for(const style of [defaultPax,{...defaultPax,door:'BERGSBO',frame:'graphite'}]){
  populate(root,style);
  const {min,max}=new Box3().setFromObject(root);
  assert.ok(Math.abs(min.x+.85)<1e-6&&Math.abs(max.x-.849)<1e-6);
  assert.ok(Math.abs(max.y-2.364)<1e-6);
  const doors=root.children.filter(o=>o.userData.hinge).map(o=>o.children[0]);
  assert.equal(doors.length,3);
  assert.ok(doors.every(o=>o.geometry.parameters.width===.495));
  const side=root.children.filter(o=>o.isMesh&&o.position.x<-.651);
  const shelves=side.filter(o=>o.geometry.parameters?.height===.018);
  assert.equal(shelves.length,9);
  assert.ok(shelves.every(o=>o.geometry.parameters.depth===.544));
 }
});

test('PAX leaves swing independently, reverse mid-motion and close flush after rotation',()=>{
 const {make,populate}=paxBuilder();
 const root=make([1,.75],defaultPax);
 root.rotation.y=Math.PI/2;
 const leaves=root.children.filter(o=>o.userData.hinge);
 const closed=new Box3().setFromObject(root);
 for(const pivot of leaves){
  const h=pivot.userData.hinge;
  h.open=true;
  stepPaxDoor(pivot,.1);
  assert.ok(Math.abs(pivot.rotation.y)>0&&Math.abs(pivot.rotation.y)<Math.PI/2);
  h.open=false;
  stepPaxDoor(pivot,1);
  assert.equal(Math.abs(pivot.rotation.y),0);
  h.open=true;
  stepPaxDoor(pivot,1);
  assert.ok(new Box3().setFromObject(root).max.x>closed.max.x+h.width-.06);
  assert.ok(leaves.every(o=>o===pivot||!o.rotation.y));
  h.open=false;
  stepPaxDoor(pivot,1);
  assert.ok(new Box3().setFromObject(root).equals(closed));
 }
 populate(root,{...defaultPax,door:'BERGSBO'});
 assert.ok(leaves.every(o=>!o.parent));
 assert.equal(root.children.filter(o=>o.userData.hinge).length,4);
});
