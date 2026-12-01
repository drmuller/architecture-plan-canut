import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createScannedPerson,findBone,aimBone} from '../dist/scanned-person.js';
const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
// A small skeleton with the scan's bone names, posed crooked as a scan would be.
const prefix='rp_test_',bones={},make=(name,parent,x,y,z)=>{const b=new THREE.Bone();b.name=prefix+name;b.position.set(x,y,z);if(parent)bones[parent].add(b);bones[name]=b;return b;};
make('root',null,0,0,0);make('hip','root',0,.85,0);make('spine_01','hip',0,.12,0);make('spine_02','spine_01',0,.12,0);make('spine_03','spine_02',0,.12,0);make('neck','spine_03',0,.14,0);make('head','neck',0,.09,0);
for(const [side,s] of [['l',1],['r',-1]]){make('upperarm_'+side,'spine_03',s*.15,.1,0);make('lowerarm_'+side,'upperarm_'+side,s*.2,-.15,.05);make('hand_'+side,'lowerarm_'+side,s*.05,-.24,.08);make('middle_01_'+side,'hand_'+side,0,-.08,0);
make('upperleg_'+side,'hip',s*.09,-.02,0);make('lowerleg_'+side,'upperleg_'+side,-s*.05,-.39,.06);make('foot_'+side,'lowerleg_'+side,.02,-.39,-.05);make('ball_'+side,'foot_'+side,0,-.08,.12);}
bones.hip.rotation.y=.25;bones.spine_03.rotation.y=-.2;bones.upperleg_r.rotation.z=.3;
const all=Object.values(bones),geometry=new THREE.BoxGeometry(.3,1.7,.2);geometry.translate(0,.85,0);const n=geometry.attributes.position.count;
geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Array(n*4).fill(0),4));geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Array.from({length:n*4},(_,i)=>i%4?0:1),4));
const mesh=new THREE.SkinnedMesh(geometry,new THREE.MeshStandardMaterial());const scene=new THREE.Group();scene.add(bones.root,mesh);scene.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(all));
assert.equal(findBone(all,'hip'),bones.hip);assert.equal(findBone(all,'foot_l'),bones.foot_l);assert.equal(findBone(all,'ip'),null,'whole names only');
// Aiming turns a bone so its child lies along the target.
const a=new THREE.Group(),c=new THREE.Group();a.add(c);c.position.set(1,0,0);new THREE.Group().add(a);aimBone(a,c,new THREE.Vector3(0,-1,0));a.updateWorldMatrix(true,true);const d=c.getWorldPosition(new THREE.Vector3());assert.ok(near(d.x,0,1e-6)&&near(d.y,-1,1e-6));
const clip=new THREE.AnimationClip('idle',2,[new THREE.QuaternionKeyframeTrack(prefix+'spine_02.quaternion',[0,2],[0,0,0,1,0,.05,0,.9987])]);
const person=createScannedPerson({scene,animations:[clip]});assert.ok(person.object.isObject3D&&person.height>1.5);
const world=name=>{person.object.updateMatrixWorld(true);return bones[name].getWorldPosition(new THREE.Vector3());};
// Every pose is finite; walking keeps a foot on the floor; sitting lowers the hips to the seat.
for(const opts of [{},{time:1.3},{moving:1,phase:.7},{moving:1,pace:1,phase:2.2},{sitting:1,seat:.48},{sitting:1,seat:.67}]){person.animate(opts);for(const b of all)for(const v of [...b.quaternion.toArray(),...b.position.toArray()])assert.ok(Number.isFinite(v),JSON.stringify(opts));}
for(let i=0;i<8;i++){person.animate({moving:1,phase:i/8*Math.PI*2});const lowest=Math.min(world('ball_l').y,world('ball_r').y,world('foot_l').y,world('foot_r').y);assert.ok(lowest<.12,'a foot near the floor at step '+i+': '+lowest);}
// Walking straightens the legs under her: the knees are no longer crossed.
person.animate({moving:1,phase:0});assert.ok(world('lowerleg_l').x>0&&world('lowerleg_r').x<0,'legs on their own sides');
person.animate({sitting:1,seat:.48});const low=world('hip').y;person.animate({sitting:1,seat:.67});assert.ok(world('hip').y-low>.15,'a higher seat lifts her');assert.ok(near(low,.56,.04),'hips just above a 48 cm seat: '+low);
person.setPose('stand');assert.ok(near(person.object.children[0].position.y,0),'standing she is on the floor');
console.log('PASS: the scanned person stands, walks with a foot on the floor, and sits at the height of the seat');
