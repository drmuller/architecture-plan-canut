import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {furnitureBuilder,isolateFurnitureMaterials,applyFurnitureColours,setTableExtended,EXTENDING_TABLE,GLASS_COFFEE_TABLE} from '../dist/furniture-models.js';
import {validateDesign,designFingerprint} from '../dist/design-format.js';
const material=()=>new THREE.MeshStandardMaterial({color:'#b6b1a4'});
const builder=furnitureBuilder(Object.fromEntries(['wood','cloth','linen','blanket','metal','seam'].map(k=>[k,material()])));
const near=(a,b,t=.003)=>Math.abs(a-b)<=t;
const box=o=>{o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o);},size=o=>box(o).getSize(new THREE.Vector3());

// Dining table, product sheet: 120-240 x 90 cm, 76 cm high, top 2.9 cm, legs 66 cm tapering
// to 5 x 3.5 cm, and 82 cm wide where the extended top overhangs the frame.
assert.deepEqual([EXTENDING_TABLE.length,EXTENDING_TABLE.extendedLength,EXTENDING_TABLE.width,EXTENDING_TABLE.leafWidth,EXTENDING_TABLE.height,EXTENDING_TABLE.top,EXTENDING_TABLE.legs],[1.2,2.4,.9,.82,.76,.029,.66]);
const table=builder.extendingTable();let s=size(table);
assert.ok(near(s.x,.9)&&near(s.y,.76)&&near(s.z,2.4),'extended envelope '+s.toArray());assert.ok(near(box(table).min.y,0)&&table.userData.extending.extended);
const [first,second]=table.userData.extending.panels;
for(const panel of [first,second]){const p=size(panel);assert.ok(near(p.z,1.2)&&near(p.y,.029)&&near(p.x,.82,.006),'panel '+p.toArray());assert.ok(near(box(panel).max.y,.76));}
assert.ok(near(box(first).min.z,-1.2)&&near(box(second).max.z,1.2)&&near(box(first).max.z,box(second).min.z));
// The frame stays 120 x 90 whatever the top does: four legs with upright outer faces.
const legs=[];table.traverse(m=>{if(m.isMesh&&m.geometry.type==='BoxGeometry'){m.geometry.computeBoundingBox();if(near(m.geometry.boundingBox.max.y-m.geometry.boundingBox.min.y,.66))legs.push(m);}});
assert.equal(legs.length,4);const frame=new THREE.Box3();for(const leg of legs)frame.union(box(leg));const f=frame.getSize(new THREE.Vector3());assert.ok(near(f.x,.9)&&near(f.z,1.2)&&near(f.y,.66),'frame '+f.toArray());
for(const leg of legs){const p=leg.geometry.attributes.position,foot={x:[Infinity,-Infinity],z:[Infinity,-Infinity]};for(let i=0;i<p.count;i++)if(p.getY(i)<.001){foot.x=[Math.min(foot.x[0],p.getX(i)),Math.max(foot.x[1],p.getX(i))];foot.z=[Math.min(foot.z[0],p.getZ(i)),Math.max(foot.z[1],p.getZ(i))];}
 assert.ok(near(foot.x[1]-foot.x[0],.035,1e-6)&&near(foot.z[1]-foot.z[0],.05,1e-6),'foot section');for(const n of leg.geometry.attributes.normal.array)assert.ok(Number.isFinite(n));}
// Closed: one panel stored under the other, both inside the frame.
setTableExtended(table,false);s=size(table);assert.ok(near(s.x,.9)&&near(s.y,.76)&&near(s.z,1.2),'closed envelope '+s.toArray());
assert.ok(near(box(first).max.y,.76)&&box(second).max.y<box(first).min.y&&box(second).min.y>.68&&table.userData.bounds===null&&!table.userData.extending.extended);
setTableExtended(table,true);assert.ok(near(size(table).z,2.4));
// The table has its own stain: recolourable, and not tied to the joinery wood.
let parts=isolateFurnitureMaterials(builder.extendingTable());assert.deepEqual(Object.keys(parts),['timber']);applyFurnitureColours(parts,{timber:'#c9a57a'});assert.equal(parts.timber[0].material.color.getHexString(),'c9a57a');

// Coffee table, product sheet: 110.5 x 55.5 x 35.5 cm in 13 mm glass, with a glass shelf
// of 104 x 45 x 1 cm, 13.5 cm above the floor.
const coffee=builder.glassCoffeeTable();s=size(coffee);
assert.ok(near(s.x,.555)&&near(s.y,.355)&&near(s.z,1.105,.01),'coffee envelope '+s.toArray());assert.ok(near(box(coffee).min.y,0));
let bridge,shelf;coffee.traverse(m=>{if(!m.isMesh)return;if(m.geometry.type==='ExtrudeGeometry'&&near(size(m).x,.555,.001))bridge=m;const g=m.geometry.parameters;if(m.geometry.type==='BoxGeometry'&&g.width===.45&&g.depth===1.04)shelf=m;});
const b=size(bridge);assert.ok(near(b.x,.555,1e-6)&&near(b.y,.355,1e-6)&&near(b.z,1.105,1e-6),'glass bridge '+b.toArray());
// 13 mm glass: the opening under the top is the height less one thickness.
const inside=new THREE.Raycaster(new THREE.Vector3(0,.1,0),new THREE.Vector3(0,1,0)).intersectObject(bridge)[0];assert.ok(near(inside.point.y,.355-.013,1e-4),'underside of the top at '+inside.point.y);
const through=new THREE.Raycaster(new THREE.Vector3(0,.2,0),new THREE.Vector3(0,0,1)).intersectObject(bridge)[0];assert.ok(near(through.point.z,1.105/2-.013,1e-4),'inner face of the side pane');
assert.equal(shelf.geometry.parameters.height,.01);assert.ok(near(box(shelf).min.y,.135,1e-6));
// Clear glass casts no solid shadow yet can be clicked; chrome fittings do cast.
for(const m of [bridge,shelf])assert.ok(!m.castShadow&&m.userData.solidPick);let casting=0;coffee.traverse(m=>{if(m.isMesh&&m.castShadow)casting++;});assert.ok(casting>=12);
parts=isolateFurnitureMaterials(coffee);assert.deepEqual(Object.keys(parts),['glass']);applyFurnitureColours(parts,{glass:'#1c1c1c'});for(const entry of parts.glass)assert.equal(entry.material.color.getHexString(),'1c1c1c');

// Saved designs: the table's state is optional and the new parts can be coloured.
const spec={surfaces:['floor'],finishes:['oak'],furnitureIds:['dining-table','coffee-table']};
const old={format:'ivry-design',version:1,units:'metres',materials:{floor:{finish:'oak',tint:'#ffffff',roughness:.7,scale:1}},textures:{},furniture:[{id:'dining-table',x:1,z:1,angle:0},{id:'coffee-table',x:2,z:2,angle:0}],ceilings:{box:2.9,main:4}};
assert.equal(validateDesign(old,spec).diningTable,undefined);
const closed={...old,diningTable:{extended:false},furnitureColours:{'dining-table':{timber:'#7a5234'},'coffee-table':{glass:'#1c1c1c'}}};
assert.deepEqual(validateDesign(JSON.parse(JSON.stringify(closed)),spec),closed);assert.notEqual(designFingerprint(old),designFingerprint({...old,diningTable:{extended:false}}));
for(const bad of [{extended:'no'},{},null,'closed'])assert.throws(()=>validateDesign({...old,diningTable:bad},spec));
console.log('PASS: extending dining table and glass coffee table match their product sheets; state and colours are saved');
