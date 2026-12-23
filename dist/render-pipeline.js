import {skylineLight} from './city.js?v=72cf5b32286e';
import * as THREE from 'three';
import {RoomEnvironment} from './vendor/addons/RoomEnvironment.js';
import {EffectComposer} from './vendor/addons/EffectComposer.js';
import {Pass} from './vendor/addons/Pass.js';
import {GTAOPass} from './vendor/addons/GTAOPass.js';
import {OutputPass} from './vendor/addons/OutputPass.js';
import {createSky} from './textures.js?v=72cf5b32286e';


// Avoid unrolling a copy of the full BRDF for every fitting. Use Three's
// original lighting math in a compact loop and skip only zero contributions.
// Shadow samplers require constant indexing, so retain the stock path there.
const roomLights=THREE.ShaderChunk.lights_fragment_begin.replace(
 /#pragma unroll_loop_start\s+for \( int i = 0; i < NUM_POINT_LIGHTS; i \+\+ \) \{[\s\S]*?#pragma unroll_loop_end/,
 loop=>`#if NUM_POINT_LIGHT_SHADOWS > 0
${loop}
#else
 for (int i = 0; i < NUM_POINT_LIGHTS; ++i) {
  pointLight = pointLights[i];
  if (pointLight.color == vec3(0.0)) continue;
  getPointLightInfo(pointLight, geometryPosition, directLight);
  if (!directLight.visible) continue;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
 }
#endif`
);

class ScenePass extends Pass{
constructor(draw){super();this.draw=draw;this.needsSwap=false;}
render(renderer,writeBuffer,readBuffer){this.draw(this.renderToScreen?null:readBuffer);}
}

export function createPipeline({renderer,scene,overlay,roots,windows}){
const fill=windowFill(roots,windows);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;

// Soft studio reflections for every material, in place of a flat ambient term.
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.03).texture;pmrem.dispose();
const sky=createSky(),flatBackground=new THREE.Color('#e9ebe4');scene.background=sky.texture;

const hemisphere=new THREE.HemisphereLight(0xffffff,0xb7b1a2,.6);scene.add(hemisphere);
const sun=new THREE.DirectionalLight(0xfff4e2,3.2),centre=new THREE.Vector3(7,1.5,4.3);
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12.5,right:12.5,top:12.5,bottom:-12.5,near:.5,far:110});sun.shadow.bias=-.0005;sun.shadow.normalBias=.022;
scene.add(sun,sun.target);sun.target.position.copy(centre);
const ground=new THREE.Mesh(new THREE.CircleGeometry(120,48),new THREE.ShadowMaterial({opacity:.2}));ground.rotation.x=-Math.PI/2;ground.position.y=-.26;ground.receiveShadow=true;ground.userData.noAO=true;ground.raycast=()=>{};scene.add(ground);

let camera=null;
function draw(target){
renderer.setRenderTarget(target);renderer.autoClear=true;
scene.background=camera.isOrthographicCamera?flatBackground:sky.texture;
renderer.render(scene,camera);
renderer.autoClear=false;
renderer.render(overlay,camera);
renderer.autoClear=true;
}

const size=new THREE.Vector2(2,2);let pixelRatio=1,quality='high',composer=null,gtao=null;
function buildComposer(){
const target=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});
composer=new EffectComposer(renderer,target);composer.addPass(new ScenePass(draw));
gtao=new GTAOPass(scene,camera,2,2,undefined,{radius:.4,distanceExponent:1,thickness:.24,scale:1.05,samples:24,screenSpaceRadius:false},{lumaPhi:5,depthPhi:2,normalPhi:3,radius:14,radiusExponent:1.3,rings:3,samples:24});
gtao.blendIntensity=.67;
// Glass and helpers must not darken what lies behind them.
const hide=gtao.overrideVisibility.bind(gtao);
gtao.overrideVisibility=()=>{hide();scene.traverse(object=>{if(!object.isMesh)return;const material=Array.isArray(object.material)?object.material[0]:object.material;if(object.userData.noAO||material.transparent)object.visible=false;});};
composer.addPass(gtao);composer.addPass(new OutputPass());
applySize();
}
function applySize(){
renderer.setPixelRatio(pixelRatio);renderer.setSize(size.x,size.y);
if(!composer)return;composer.setPixelRatio(pixelRatio);composer.setSize(size.x,size.y);
// Occlusion is low-frequency; computing it at CSS resolution keeps dense screens fast.
gtao.setSize(Math.max(2,Math.round(size.x*Math.min(pixelRatio,1.25))),Math.max(2,Math.round(size.y*Math.min(pixelRatio,1.25))));
}
function setSize(width,height,ratio){size.set(Math.max(2,width),Math.max(2,height));pixelRatio=ratio;applySize();}
function setQuality(next){quality=next;const map=next==='high'?4096:2048;if(sun.shadow.mapSize.x!==map){sun.shadow.mapSize.set(map,map);sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true;}}
function render(activeCamera,{ao=true,shadows=false,reach=.4}={}){
if(shadows)fill.refresh();
camera=activeCamera;if(shadows)renderer.shadowMap.needsUpdate=true;
if(quality!=='high'){draw(null);return;}
if(!composer)buildComposer();
// Contact shadows reach further when the model is seen from far away.
gtao.camera=camera;gtao.enabled=ao&&camera.isPerspectiveCamera;gtao.updateGtaoMaterial({radius:reach});
composer.render();
}
const sunDirection=new THREE.Vector3(0,1,0),white=[1,1,1],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// Haze for wide views; its density is zero unless a caller raises it.
scene.fog=new THREE.FogExp2(0xffffff,0);
// The shadow map normally hugs the apartment. Wide views spread it over the block.
let scope=12.5;
let indoors=false,currentLight;
function placeSun(){
 // Extend shadow depth toward the city without wasting resolution across the room.
 sun.position.copy(centre).addScaledVector(sunDirection,indoors?165:scope*2+10);
 sun.shadow.camera.far=indoors?205:scope*4+60;
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=indoors?-.00012:-.0005;
 if(currentLight)sun.intensity=currentLight.sunPower*(indoors&&!currentLight.night?skylineLight(currentLight.sunDirection):1);
}
function setInterior(value){
 if(indoors===value)return;
 indoors=value;
 placeSun();
 renderer.shadowMap.needsUpdate=true;
}
function setScope(half=12.5){if(Math.abs(half-scope)<.01)return;scope=half;const frustum=sun.shadow.camera;frustum.left=frustum.bottom=-half;frustum.right=frustum.top=half;frustum.far=half*4+60;frustum.updateProjectionMatrix();sun.shadow.normalBias=.022*Math.max(1,half/16);placeSun();renderer.shadowMap.needsUpdate=true;}
function setDaylight(light){
fill.strength.value=1-light.lamps;
currentLight=light;sunDirection.set(...light.sunDirection).normalize();placeSun();
sun.color.setRGB(...light.sunColor);
hemisphere.color.setRGB(...mix(light.skyTop,white,.5));hemisphere.groundColor.setRGB(...mix(light.skyHorizon,[.72,.69,.62],.7));hemisphere.intensity=.5*light.ambient;
scene.environmentIntensity=.55*light.ambient;
// The studio floor keeps a warm neutral tone and only dims with the daylight.
const groundTone=mix(light.skyHorizon,[.88,.87,.83],.8).map(v=>v*(.1+.9*light.ambient));
sky.update(light.skyTop,light.skyHorizon,groundTone);flatBackground.setRGB(...groundTone,THREE.SRGBColorSpace);scene.fog.color.setRGB(...mix(light.skyHorizon,groundTone,.4),THREE.SRGBColorSpace);
ground.material.opacity=.08+.16*Math.min(1,light.sunPower/3);
renderer.toneMappingExposure=light.exposure;renderer.shadowMap.needsUpdate=true;
}
return {render,setSize,setQuality,setDaylight,setScope,setInterior,sun,ground,get quality(){return quality;}};
}

// One batch of soft contact shadows for the floor and thin rugs. Kept outside
// the furniture hierarchy so these never affect picking, bounds or collision.
export function createContactShadows(scene){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64);
 fade.addColorStop(0,'rgba(34,24,16,.48)');
 fade.addColorStop(.52,'rgba(34,24,16,.24)');
 fade.addColorStop(1,'rgba(34,24,16,0)');
 ctx.fillStyle=fade;
 ctx.fillRect(0,0,128,128);
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 const batch=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),material,384);
 batch.frustumCulled=false;
 batch.count=0;
 scene.add(batch);
 const transform=new THREE.Object3D(),size=new THREE.Vector3(),centre=new THREE.Vector3();
 function shadow(x,y,z,angle,width,depth){
  transform.position.set(x,y+.019,z);
  transform.rotation.y=angle;
  transform.scale.set(width,1,depth);
  transform.updateMatrix();
  batch.setMatrixAt(batch.count++,transform.matrix);
 }
 return function update(objects,people,bounds){
  batch.count=0;
  material.opacity=.98;
  for(const object of objects){
   if(!object.visible||!object.parent.visible)continue;
   const {x,y,z}=object.position,angle=object.rotation.y;
   if(people.includes(object)){
    const bones=object.userData.scanned?.bones;
    if(bones){
     for(const foot of [bones.foot_l,bones.foot_r]){
      foot.getWorldPosition(centre);
      if(centre.y-y<.24)shadow(centre.x,y,centre.z,angle,.29,.45);
     }
    }else shadow(x,y,z,angle,.64,.48);
    continue;
   }
   const box=bounds(object);
   box.getSize(size);
   if(size.y<.05||box.min.y>.12)continue;
   if(object.userData.furniture.id.startsWith('plant-')){
    shadow(x,y,z,angle,.57,.57);
    continue;
   }
   // Ground the narrow metal glides and tapered posts individually.
   const id=object.userData.furniture.of||object.userData.furniture.id;
   const table=id==='dining-table';
   if(table||/^chair-(east|west)-/.test(id)){
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const dx of [-1,1])for(const dz of [-1,1]){
     const u=dx*(table?.4325:.234),v=dz*(table?.575:.264);
     shadow(x+u*c+v*s,y,z-u*s+v*c,angle,.17,.17);
    }
    if(object.userData.furniture.id==='dining-table')shadow(x,y+.743,z,angle,.32,.32);
   }
   box.getCenter(centre).applyQuaternion(object.quaternion).add(object.position);
   shadow(centre.x,y,centre.z,angle,size.x*1.35+.14,size.z*1.35+.14);
  }
  batch.instanceMatrix.needsUpdate=true;
 };
}

// Approximate diffuse sky fill from the visible area of each opening.
// Only indirect light is modulated. Direct sun and lamp shadows remain independent.
function windowFill(roots,windows){
 const strength={value:1},seen=new WeakSet();
 const sources=windows.map(({x,y,z,area})=>
  `sky += aperture(p,n,vec3(${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}),${area.toFixed(3)});`).join('\n');
 const header=`
 uniform float skyFill;
 float aperture(vec3 p,vec3 n,vec3 centre,float area){
   vec3 delta=centre-p;
   float d2=dot(delta,delta)+0.45;
   float incidence=max(0.0,dot(n,delta)*inversesqrt(d2));
   return (0.18+incidence)*area/(d2+area*0.52);
 }
 `;
 const fill=`
 {
   vec3 p=cameraPosition-(vec4(vViewPosition,0.0)*viewMatrix).xyz;
   vec3 n=normalize((vec4(normal,0.0)*viewMatrix).xyz);
   float sky=0.0;
   ${sources}
   float nearFloor=1.0-smoothstep(0.0,0.38,p.y);
   float edge=min(min(p.x,14.055-0.0346*p.z-p.x),8.674-p.z);
   float contact=1.0-0.38*nearFloor*(1.0-abs(n.y));
   contact*=1.0-0.37*(1.0-smoothstep(0.0,0.42,edge))*abs(n.y);
   vec3 bounce=vec3(0.53,0.47,0.405)+vec3(0.94,1.08,1.27)*min(sky,2.4);
   reflectedLight.indirectDiffuse*=contact*mix(vec3(1.0),bounce,skyFill);
   reflectedLight.indirectSpecular*=contact*mix(1.0,0.50+min(sky,1.3),skyFill);
 }
 `;
 function attach(m){
  if(!m?.isMeshStandardMaterial||seen.has(m))return;
  seen.add(m);
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-window-fill';
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);
   shader.uniforms.skyFill=strength;
   shader.fragmentShader=header+shader.fragmentShader.replace('#include <lights_fragment_begin>',roomLights).replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+fill);
  };
  m.needsUpdate=true;
 }
 return {strength,refresh(){
  for(const root of roots)root.traverse(({material})=>Array.isArray(material)?material.forEach(attach):attach(material));
 }};
}

// Three builds its camera list before visiting the shadow casters. Temporarily
// restore physical geometry only for that second traversal, including on relight.
export function installShadowGeometry(renderer,scene,restoreGeometry){
 const map=renderer.shadowMap,render=map.render;
 map.render=function(lights,world,camera){
  if(world!==scene||!lights.length||!this.enabled||!(this.autoUpdate||this.needsUpdate))
   return render.call(this,lights,world,camera);
  const undo=restoreGeometry();
  try{return render.call(this,lights,world,camera);}
  finally{undo();}
 };
}
