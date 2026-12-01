import * as THREE from './vendor/three.module.js';
import {gaitPose} from './character-model.js?v=eb8add1e04c4';
// A scanned person (a rigged glTF with an idle clip) driven like the drawn figure: the idle
// plays when she stands, and walking, running and sitting are posed on her own skeleton.
// The scan's rest pose is its idle pose (crossed legs, a hand on the hip), so a neutral
// standing pose is derived from it once, by turning each limb to hang straight.
// Model space: y up, she faces +z, her left is +x.

const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0);
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),qc=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3();

// The bone whose name ends with this part ('hip', 'upperleg_l', ...), whatever the prefix.
export function findBone(bones,part){const pattern=new RegExp('(^|[_:])'+part+'$');return bones.find(bone=>pattern.test(bone.name))||null;}

// Turn bone so that the direction from it to child points along target (model space).
// The model must be at the origin, unrotated, while this runs.
export function aimBone(bone,child,target){
bone.parent.updateWorldMatrix(true,false);bone.updateWorldMatrix(false,true);
const from=child.getWorldPosition(va).sub(bone.getWorldPosition(vb)).normalize(),turn=qa.setFromUnitVectors(from,target.clone().normalize());
const world=bone.getWorldQuaternion(qb),parent=bone.parent.getWorldQuaternion(qc).invert();
bone.quaternion.copy(parent.multiply(turn.multiply(world)));bone.updateWorldMatrix(false,true);}
// Yaw a bone about the vertical so that the line from a to b runs along +x.
function square(bone,a,b){bone.updateWorldMatrix(true,true);const d=b.getWorldPosition(va).sub(a.getWorldPosition(vb));d.y=0;if(d.lengthSq()<1e-8)return;
const turn=qa.setFromUnitVectors(d.normalize(),X),world=bone.getWorldQuaternion(qb),parent=bone.parent.getWorldQuaternion(qc).invert();bone.quaternion.copy(parent.multiply(turn.multiply(world)));bone.updateWorldMatrix(false,true);}

export function createScannedPerson(gltf,{idleAt=4}={}){
const model=gltf.scene;let mesh=null;model.traverse(o=>{if(o.isSkinnedMesh&&!mesh)mesh=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData.noCap=true;o.frustumCulled=false;}});
if(!mesh)throw new Error('No skinned mesh in the model');
const bones=mesh.skeleton.bones,B=part=>findBone(bones,part),need=['hip','spine_01','spine_02','spine_03','neck','head','upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r','upperleg_l','lowerleg_l','foot_l','ball_l','upperleg_r','lowerleg_r','foot_r','ball_r'];
const bone=Object.fromEntries(need.map(part=>[part,B(part)]));const missing=need.filter(part=>!bone[part]);if(missing.length)throw new Error('Missing bones: '+missing.join(', '));
const mixer=new THREE.AnimationMixer(model),clip=gltf.animations[0],idle=clip?mixer.clipAction(clip).play():null;

// Rest (scanned) pose, then the neutral standing pose built from it.
mesh.skeleton.pose();model.updateMatrixWorld(true);
const hipRest=bone.hip.position.clone();
square(bone.hip,bone.upperleg_r,bone.upperleg_l);
for(const [a,b,target] of [['spine_01','spine_02',[0,1,-.03]],['spine_02','spine_03',[0,1,0]],['spine_03','neck',[0,1,.06]],['neck','head',[0,1,.12]]])aimBone(bone[a],bone[b],new THREE.Vector3(...target));
square(bone.spine_03,bone.upperarm_r,bone.upperarm_l);
for(const side of ['l','r']){const s=side==='l'?1:-1,aim=(a,b,x,y,z)=>aimBone(bone[a+'_'+side],bone[b+'_'+side],new THREE.Vector3(s*x,y,z));
aim('upperleg','lowerleg',.035,-1,.01);aim('lowerleg','foot',0,-1,-.03);aim('foot','ball',0,-.5,1);
aim('upperarm','lowerarm',.17,-1,-.02);aim('lowerarm','hand',.05,-1,.14);}
// Hands relax by the thighs, palms in.
for(const side of ['l','r']){const hand=bone['hand_'+side],middle=findBone(bones,'middle_01_'+side);if(middle)aimBone(hand,middle,new THREE.Vector3(side==='l'?.03:-.03,-1,.1));}
model.updateMatrixWorld(true);
const driven=bones.filter(b=>!/(eye|jaw|mouth|lid|brow|_end|thumb|index|middle|ring|pinky)/.test(b.name));
const neutral=new Map(driven.map(b=>[b,b.quaternion.clone()])),parentFrame=new Map(driven.map(b=>[b,b.parent.getWorldQuaternion(new THREE.Quaternion())]));
// How high the lowest foot bone stands above the floor when she stands straight.
const footBones=['foot_l','foot_r','ball_l','ball_r'].map(part=>bone[part]);const footRest=Math.min(...footBones.map(b=>b.getWorldPosition(va).y));const pelvisRest=bone.hip.getWorldPosition(va).y;
mesh.skeleton.pose();

const pose=new Map(),idleQ=new Map();
// Rotate a bone by an angle about a model axis, measured in its neutral parent frame.
const turn=(b,axis,angle,base=pose.get(b))=>{if(!angle)return;const frame=parentFrame.get(b);qa.setFromAxisAngle(axis,angle);qb.copy(frame).invert().multiply(qa).multiply(frame);base.premultiply(qb);};
function build(P){for(const b of driven)pose.set(b,(pose.get(b)||new THREE.Quaternion()).copy(neutral.get(b)));
turn(bone.hip,Y,P.twist||0);turn(bone.spine_02,X,P.lean*.6);turn(bone.spine_03,X,P.lean*.4);turn(bone.spine_02,Y,-(P.twist||0)*1.6);turn(bone.neck,X,(P.head?.[0]||0)-P.lean*.5);
['l','r'].forEach((side,i)=>{const leg=P.legs[i===0?1:0],arm=P.arms[i===0?1:0];
turn(bone['upperleg_'+side],X,leg.thigh[0]*(P.stride??1));turn(bone['lowerleg_'+side],X,leg.shin*(P.stride??1));turn(bone['foot_'+side],X,leg.foot||0);
turn(bone['upperarm_'+side],X,arm.upper[0]*(P.swing??1));turn(bone['lowerarm_'+side],X,arm.fore*(P.bend??1));});
return pose;}
// Seated on a seat of the given height: thighs level, shins down, hands on the thighs.
function sitAngles(seat){const drop=THREE.MathUtils.clamp((seat-.47)*1.9,-.5,.9);return {lean:-.04,twist:0,head:[.05,0],legs:[0,1].map(()=>({thigh:[-1.42+drop*.42,0],shin:1.42-drop*.42,foot:0})),arms:[0,1].map(()=>({upper:[-.12,0],fore:-.72}))};}

const object=new THREE.Group();object.name='Scanned person';object.add(model);
let lastTime=-1;
// Drive her for one frame. Same inputs as the drawn figure's animateCharacter.
function animate({time=0,moving=0,pace=0,phase=0,look=0,sitting=0,seat=.47}={}){
if(idle){const t=(idleAt+time)%clip.duration;if(t!==lastTime){mixer.setTime(t);lastTime=t;}}
for(const b of driven)idleQ.set(b,b.quaternion.clone());
const hipIdle=bone.hip.position.clone();let w=Math.min(1,moving),sw=Math.min(1,sitting);
// Her own proportions: a smaller arm swing than the drawn figure's, and a shorter running stride.
if(w>.001){const gait=build({...gaitPose(phase,pace),swing:THREE.MathUtils.lerp(.55,.7,pace),bend:THREE.MathUtils.lerp(.8,.85,pace),stride:THREE.MathUtils.lerp(1,.8,pace)});for(const b of driven)b.quaternion.slerp(gait.get(b),w);bone.hip.position.lerpVectors(hipIdle,hipRest,w);}
if(sw>.001){const sit=build(sitAngles(seat));for(const b of driven)b.quaternion.slerp(sit.get(b),sw);bone.hip.position.lerp(hipRest,sw);}
if(look)bone.head.quaternion.premultiply(qa.setFromAxisAngle(Y,look*.6));
// Keep her on the floor while walking; lower her onto the seat when sitting.
model.position.y=0;object.updateMatrixWorld(true);let shift=0;
if(w>.001&&sw<.5){const lowest=Math.min(...footBones.map(b=>b.getWorldPosition(va).y-object.getWorldPosition(vb).y));shift=-Math.min(lowest-footRest,THREE.MathUtils.lerp(.06,.17,pace))*w;}
if(sw>.001)shift=THREE.MathUtils.lerp(shift,seat+.08-pelvisRest,sw);
model.position.y=shift;return object;}
function setPose(name,seat){animate(name==='sit'?{sitting:1,seat:seat??.47}:{});}
setPose('stand');
return {object,mesh,bones:bone,animate,setPose,height:new THREE.Box3().setFromObject(object).max.y};
}
