import {projectionTarget,tabletopSupport} from './projector.js?v=4cb8b4ac6b8a';
import {setupInventory} from './inventory.js?v=4cb8b4ac6b8a';
import {planLabel,setupElectrical,electricalMounts,createLighting} from './electrical.js?v=4cb8b4ac6b8a';
import {dressBookcase} from './shelf-details.js?v=4cb8b4ac6b8a';
import {stepPaxDoor,paxBuilder,paxFrames,paxFinishes,paxDoors,narrowFronts,defaultPax,quarterFront} from './pax.js?v=4cb8b4ac6b8a';
import {library,registerLibrary,fitsFloor,measureFloor} from './furnish.js?v=4cb8b4ac6b8a';
import {createCity} from './city.js?v=4cb8b4ac6b8a';
import {cityMaterials} from './building-intro.js?v=4cb8b4ac6b8a';
import {softBoxGeometry,livingPresets,livingArrangement,diningChairPlaces,tidyDiningLayout,createFurnitureMaterials,furnitureBuilder,isolateFurnitureMaterials,applyFurnitureColours,setTableExtended,EXTENDING_TABLE,GLASS_COFFEE_TABLE} from './furniture-models.js?v=4cb8b4ac6b8a';
import {buildCharacter,createCharacterMaterials,setCharacterPose,animateCharacter} from './character-model.js?v=4cb8b4ac6b8a';
import {footprintOf,sortBoxes,resolveCircle,overlap,freeSpot,floorHeight,turnToward,chaseCamera,reachInside,distanceToSegment,wallSightBoxes,sightLevel,needsClearance,limitBoom,turnPlayCamera,gameStick,walkVector,actionScore} from './play-physics.js?v=4cb8b4ac6b8a';
import {createScannedPerson} from './scanned-person.js?v=4cb8b4ac6b8a';
import {GLTFLoader} from './vendor/addons/GLTFLoader.js';
import {paintTargets,nextSurfaceSelection,rememberColour,selectionGeometry} from './surface-editor.js?v=4cb8b4ac6b8a';
import {configureTiles,boxProject} from './surface-materials.js?v=4cb8b4ac6b8a';
import {casementBars,WINDOW_SILL,WINDOW_HEAD,KITCHEN_SILL} from './window-pattern.js?v=4cb8b4ac6b8a';
import {finishMap,reliefMap,RELIEF_DEPTH,PLANK_TILE} from './textures.js?v=4cb8b4ac6b8a';
import {createPipeline,createContactShadows} from './render-pipeline.js?v=4cb8b4ac6b8a';
import {daylightFor,formatTime,compassPoint} from './daylight.js?v=4cb8b4ac6b8a';
import {sunPosition,sunTimes,toInstant,localTime,isDate} from './solar.js?v=4cb8b4ac6b8a';
import {createBuildingIntro,introStage,introCamera,introCaption,INTRO_SECONDS,SITE} from './building-intro.js?v=4cb8b4ac6b8a';
import {roomForeground,roomPose,cameraMotion,createViewJoystick,orbitOffset,compassDirections} from './view-joystick.js?v=4cb8b4ac6b8a';
import {createWalkthrough,buildWalkPoints} from './walkthrough.js?v=4cb8b4ac6b8a';
import {TOUR_SHOTS,tourFrame,tourCaptionAlpha} from './tour.js?v=4cb8b4ac6b8a';
import {DESIGN_FORMAT,MAX_DESIGN_BYTES,MAX_FURNITURE_COPIES,validateDesign,designFingerprint,resolveDesignTexture} from './design-format.js?v=4cb8b4ac6b8a';
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
const $=id=>document.getElementById(id), wrap=$('canvas-wrap'),query=new URLSearchParams(location.search);
const scene=new THREE.Scene(),overlay=new THREE.Scene();
const perspective=new THREE.PerspectiveCamera(40,1,.04,180);const orthographic=new THREE.OrthographicCamera(-10,10,6.7,-6.7,.04,180);let camera=perspective;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});wrap.append(renderer.domElement);
let walkthrough=null,walkReturnView='overview';
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.21;controls.rotateSpeed=.56;controls.minZoom=.4;controls.maxZoom=8;controls.minDistance=.35;controls.maxDistance=60;controls.maxPolarAngle=Math.PI*.49;controls.zoomSpeed=.8;controls.panSpeed=1;
// Zoom toward the pointer and pan across the floor rather than up into the sky.
controls.zoomToCursor=true;controls.screenSpacePanning=false;
const touchFirst=matchMedia('(pointer:coarse)').matches;
// Rendering is on demand: anything that changes the picture calls invalidate().
let renderFrames=3,shadowsDirty=true;
// True in either eye-level mode: the dot-to-dot walkthrough or the third-person play mode.
const play={active:false};const roaming=()=>!!(typeof walkthrough!=='undefined'&&walkthrough?.active||play.active);
function invalidate(shadows=true){renderFrames=Math.max(renderFrames,2);if(shadows)shadowsDirty=true;}
const catalog=[{id:'paint',name:'Couleur personnalisée',desc:'Votre couleur',color:'#ffffff',kind:'plain'},{id:'inox',name:'Inox brossé',desc:'Inox brossé · chant de 5 mm',color:'#bec5c8',kind:'metal'},{id:'oak',name:'Chêne naturel',desc:'Bois chaud légèrement veiné',color:'#c7a776',kind:'wood'},{id:'walnut',name:'Noyer fumé',desc:'Bois brun foncé à grain ouvert',color:'#796047',kind:'wood'},{id:'honey',name:'Chêne miel',desc:'Bois doré aux tons chauds',color:'#b68a50',kind:'wood'},{id:'chalk',name:'Blanc craie',desc:'Blanc minéral mat',color:'#f1efe5',kind:'plain'},{id:'sage',name:'Vert sauge',desc:'Vert doux et terreux',color:'#929e83',kind:'plain'},{id:'clay',name:'Argile',desc:'Enduit terre cuite',color:'#b77d63',kind:'plain'},{id:'stone',name:'Calcaire',desc:'Texture minérale fine et nuancée',color:'#ccc8b5',kind:'stone'},{id:'charcoal',name:'Anthracite',desc:'Pierre sombre',color:'#485654',kind:'stone'},{id:'tile-blue',name:'Bleu de la salle de bains',desc:'Carrelage bleu émaillé autour de la baignoire et du lavabo',color:'#7d9cc4',kind:'plain'},{id:'tile-sky',name:'Bleu ciel',desc:'Carrelage bleu clair du sol de la salle de bains',color:'#93b1d6',kind:'plain'},{id:'tile-cream',name:'Crème',desc:'Carrelage blanc cassé émaillé',color:'#eeebdd',kind:'plain'},{id:'tile-grey',name:'Gris chaud',desc:'Carrelage gris beige au-dessus de la baignoire',color:'#d5d1c1',kind:'plain'},{id:'tile-terracotta',name:'Terre cuite',desc:'Carrelage brun rouge du sol et du lavabo de la salle d’eau',color:'#8e4535',kind:'plain'},{id:'corridor-red',name:'Rouge du couloir',desc:'Peinture rouge profond du couloir',color:'#993c24',kind:'plain'},{id:'entry-yellow',name:'Jaune de l’entrée',desc:'Peinture jaune chaud de l’entrée',color:'#f1d06a',kind:'plain'},{id:'lino',name:'Linoléum bleu gris',desc:'Linoléum mat des plans de travail',color:'#56636a',kind:'plain'},{id:'sand',name:'Laque sable',desc:'Laque beige des placards hauts',color:'#cfc4a3',kind:'plain'},{id:'blue',name:'Bleu de la poutre',desc:'Bleu gris inspiré de la vue 3D',color:'#7d9da5',kind:'plain'}];
const defaults={mainbeam:{finish:'walnut',tint:'#ffffff',roughness:.9,scale:1},countertop:{finish:'lino',tint:'#ffffff',roughness:.7,scale:1},floor:{finish:'oak',tint:'#ffffff',roughness:.75,scale:1},walls:{finish:'chalk',tint:'#ffffff',roughness:.9,scale:1},joinery:{finish:'oak',tint:'#ffffff',roughness:.75,scale:1},beams:{finish:'walnut',tint:'#ffffff',roughness:.9,scale:1},stone:{finish:'stone',tint:'#ffffff',roughness:.8,scale:1},ceiling:{finish:'chalk',tint:'#ffffff',roughness:1,scale:1}};
const surfaceMeta={},surfaceParents={},surfaceAliases={},wallGroups={};let savedFinishes={};
// Colours the owners gave to pieces of the default arrangement.
const homeColours={'sofa-togo~1':{upholstery:'#723a12'}};
const furnitureParts=new Map();let furnitureColours=structuredClone(homeColours);
// A saved finish that is exactly a former default was never chosen by anyone; the current
// default (from the architect's drawings) replaces it.
const formerDefaults={tile:{finish:'chalk',tint:'#ffffff',roughness:.65,scale:1},wall:{finish:'chalk',tint:'#ffffff',roughness:.9,scale:1}},architectWalls=new Set();
const architectTiles=new Set(['sdb-north','sdb-east','sdb-south','sdb-west','sdb-floor','sdb-laundry-return','sde-north','sde-east','sde-south','sde-west','sde-floor','sde-recess-228','sde-recess-286','sde-recess-383']);
function unchosen(key,value){const former=formerDefaults[key]||(architectTiles.has(key)?formerDefaults.tile:architectWalls.has(key)?formerDefaults.wall:null);return !!former&&!!value&&['finish','tint','roughness','scale'].every(k=>String(value[k])===String(former[k]));}
let state=structuredClone(defaults);try{const saved=savedFinishes=JSON.parse(localStorage.getItem('ivry-finishes-v1'));if(saved)for(const k in defaults)if(saved[k]&&catalog.some(f=>f.id===saved[k].finish)&&!unchosen(k,saved[k]))state[k]={...defaults[k],...saved[k]};}catch{}
let recentColours=[];try{const saved=JSON.parse(localStorage.getItem('ivry-recent-colours-v1'));if(Array.isArray(saved))recentColours=saved.filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,12);}catch{}
const selectedSurfaces=new Set(),surfaceOverlays=[];
const mats={},customTextures={};const basic=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
let seed=1234;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
// How each surface is textured: laid planks on the floor, veneer on joinery, sawn timber
// overhead. Floors use their own metre-scaled UVs; everything else is box-projected so
// grain and plaster keep one density across split and cut-away walls.
const surfaceStyle={floor:{variant:'planks',ownUV:true},stone:{ownUV:true},joinery:{variant:'veneer'},'kitchen-cladding':{variant:'veneer'},beams:{variant:'timber',grain:'x'},mainbeam:{variant:'timber',grain:'z'},countertop:{grain:'x'}};
function ownTexture(material,slot,shared,repeat){
if(material.userData[slot]){material.userData[slot].dispose();material.userData[slot]=null;}
if(!shared)return null;const copy=shared.clone();copy.repeat.set(repeat,repeat);copy.needsUpdate=true;material.userData[slot]=copy;return copy;
}
const worktopLayers=[];
function applyMaterial(key){
const s=state[key],f=catalog.find(f=>f.id===s.finish),style=surfaceStyle[key]||{},tiled=surfaceMeta[key]?.tile;
if(!mats[key]){mats[key]=key==='countertop'?new THREE.MeshPhysicalMaterial():basic('#ffffff');mats[key].userData.surfaceKey=key;if(!tiled&&!style.ownUV)boxProject(mats[key],{space:'world',grain:style.grain||'y'});}
const m=mats[key];invalidate();
if(tiled){m.map=null;m.color.set(f.color).multiply(new THREE.Color(s.tint));m.roughness=Number(s.roughness);m.metalness=0;configureTiles(m,surfaceMeta[key].axis);m.needsUpdate=true;return;}
const custom=customTextures[key],wood=f.kind==='wood',variant=wood?style.variant||'veneer':null,tileSize=variant==='planks'?PLANK_TILE:1;
if(custom){custom.repeat.set(s.scale,s.scale);ownTexture(m,'ownMap',null);m.map=custom;m.color.set(s.tint);}
else{m.map=ownTexture(m,'ownMap',finishMap(f,variant),s.scale/tileSize);m.color.set(m.map?'#ffffff':f.color).multiply(new THREE.Color(s.tint));}
// Surface relief: plank joints, open grain, honed stone or fine plaster.
const inox=key==='countertop'&&f.kind==='metal'&&!custom;
const reliefKind=inox?'brush':custom||f.kind==='metal'?null:wood?variant:f.kind==='stone'?'stone':'plaster';
m.bumpMap=ownTexture(m,'ownRelief',reliefKind&&reliefMap(reliefKind),reliefKind==='plaster'?1.4:s.scale/tileSize);m.bumpScale=reliefKind?RELIEF_DEPTH[reliefKind]:1;
if(key==='countertop'){
 m.anisotropy=inox?.62:0;
 m.anisotropyRotation=Math.PI/2;
 for(const update of worktopLayers)update(inox);
}
m.roughness=Number(s.roughness);m.metalness=f.kind==='metal'&&!custom?1:0;m.envMapIntensity=m.metalness?1.25:1;m.needsUpdate=true;if(key==='joinery')syncFurnitureWood();}
function syncFurnitureWood(){const base=catalog.find(f=>f.id===state.joinery.finish),colour=new THREE.Color(base.color).multiply(new THREE.Color(state.joinery.tint));for(const [id,parts] of furnitureParts){for(const entry of parts.wood||[])entry.original.copy(colour);applyFurnitureColours(parts,furnitureColours[id]);}}
function addSurface(key,label,{tile=false,axis='x',parent=null,group='Faces des murs',initial=null}={}){
surfaceMeta[key]={label,tile,axis,group,parent};if(parent)surfaceParents[key]=parent;
defaults[key]=structuredClone(initial||(tile?{finish:'chalk',tint:'#ffffff',roughness:.65,scale:1}:defaults[parent||'walls']));
const saved=savedFinishes?.[key];state[key]=structuredClone(saved&&catalog.some(f=>f.id===saved.finish)&&!unchosen(key,saved)?{...defaults[key],...saved}:(!initial&&state[parent])||defaults[key]);
applyMaterial(key);mats[key].userData.surfaceKey=key;return mats[key];
}
// Bathroom (SDB) colours after the architect's views: sky-blue floor, cream walls, the bath
// wall blue to 1.20 m and warm grey above, blue round the bath and the basin.
const sdbTile=finish=>({finish,tint:'#ffffff',roughness:.45,scale:1}),sdbColours={north:'tile-cream',east:'tile-grey',south:'tile-cream',west:'tile-cream',floor:'tile-sky'};
for(const room of ['sdb','sde'])for(const face of ['north','east','south','west','floor'])addSurface(`${room}-${face}`,`${room==='sdb'?'Salle de bains':'Salle d’eau'} · ${face==='floor'?'sol':'mur '+wallLabel(face)}${room==='sdb'&&face==='east'?' · au-dessus de 1,20 m':''}`,{tile:true,axis:face==='floor'?'floor':['east','west'].includes(face)?'z':'x',group:room==='sdb'?'Salle de bains · carreaux de 5 × 5 cm':'Salle d’eau · carreaux de 5 × 5 cm',initial:sdbTile(room==='sdb'?sdbColours[face]:face==='floor'?'tile-terracotta':'tile-cream')});
addSurface('sdb-blue','Salle de bains · bande bleue, tablier et crédence',{tile:true,axis:'z',group:'Salle de bains · carreaux de 5 × 5 cm',initial:sdbTile('tile-blue')});
Object.keys(state).forEach(applyMaterial);
// Fixed fittings: lacquer and sanitaryware, brushed metal, water and window glass.
const white=new THREE.MeshStandardMaterial({color:'#efece4',roughness:.5}),dark=new THREE.MeshStandardMaterial({color:'#3a423e',roughness:.45}),metal=new THREE.MeshStandardMaterial({color:'#b3b9b7',roughness:.26,metalness:.92}),water=new THREE.MeshStandardMaterial({color:'#cfe0de',roughness:.06,metalness:.15}),tile=basic('#e3ded1',.55);
const glass=new THREE.MeshStandardMaterial({color:'#e3f0ef',transparent:true,opacity:.13,roughness:.03,envMapIntensity:1.8,depthWrite:false});
let architecture=new THREE.Group(),furn=new THREE.Group(),roof=new THREE.Group(),boxRoof=new THREE.Group(),joists=new THREE.Group(),beam=new THREE.Group(),zones=new THREE.Group(),dims=new THREE.Group(),lamps=new THREE.Group(),lampGlow=new THREE.Group();scene.add(architecture,furn,roof,boxRoof,joists,beam,zones,dims,lamps,lampGlow);const walls=[],roomLabels=[],dimensionLabels=[],lampLights=[];let mainH=4,boxH=2.48;
// DET 30.4 and 40.2–3. Box slider controls the bathroom datum.
const plasterHeight=()=>mainH-.615,entryHeight=()=>boxH-.10,joineryHeight=()=>boxH+.07;
function ceilingAt(x,z){
 if(x>=X(936)-.035&&z<=Z(435)&&x<=X(1130)+.045)return boxH;
 if(x>=X(936)-.035&&z>Z(435)&&z<=Z(576)+.035&&x<=X(1076)+.035)return entryHeight();
 return x<X(931)?plasterHeight():mainH-.12;
}
function box(parent,x,y,z,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.castShadow=!mat.transparent;m.receiveShadow=true;parent.add(m);return m;}
function cyl(parent,x,y,z,r,h,mat){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40),mat);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// Movable objects keep every component together and rotate about their centre.
const movableObjects=[];
const furnitureMaterials=createFurnitureMaterials(),detailedFurniture=furnitureBuilder(furnitureMaterials);
function placeFurniture(group,parent,x,z,rotation=0){group.position.set(x,0,z);group.rotation.y=rotation;parent.add(group);return group;}
// A piece registered with its factory can be duplicated: each copy is built afresh.
const furnitureFactories=new Map();
registerLibrary(furnitureFactories,detailedFurniture);
function registerFurniture(object,id,label,make=null){
object.userData.furniture={id,label,original:{x:object.position.x,z:object.position.z,angle:object.rotation.y}};if(make)furnitureFactories.set(id,{make,label});
furnitureParts.set(id,isolateFurnitureMaterials(object));syncFurnitureWood();movableObjects.push(object);return object;
}
// Six chairs round the extending table, in the table's own frame: two a side within the
// frame (seats 19 cm under the top, arms clear of the side rails), one at each end, which
// sits further out when the table is open. Rotation turns the whole set with the table.
function piece(make,x,z,rotation,id,label){return registerFurniture(placeFurniture(make(),furn,x,z,rotation),id,label,make);}
function groupFurniture(start,id,label,x,z){
const pieces=furn.children.slice(start),group=new THREE.Group();group.position.set(x,0,z);furn.add(group);
for(const piece of pieces){piece.position.x-=x;piece.position.z-=z;group.add(piece);}
return registerFurniture(group,id,label);
}
// Widths along the façade from the architect's plan (DET 00.3, 1:50): 291.5 | 10 | 273.5 |
// 10 | 268 | 10 | 512.5 cm. x and z are measured from the inner faces of the outer walls.
const anchors=[[151,0],[417,2.915],[424,3.015],[666,5.75],[673,5.85],[924,8.53],[931,8.63],[1386,13.755],[1413,14.055]];
function X(p){for(let i=1;i<anchors.length;i++)if(p<=anchors[i][0]){const [a,b]=anchors[i-1],[c,d]=anchors[i];return b+(p-a)/(c-a)*(d-b)}return 14.055+(p-1413)/89.7}const Z=p=>(p-271)/89.7;
// Plan pixels for a distance in metres, for walls placed from the plan's written dimensions.
function Xi(m){for(let i=1;i<anchors.length;i++)if(m<=anchors[i][1]){const [a,b]=anchors[i-1],[c,d]=anchors[i];return a+(m-b)/(d-b)*(c-a)}return 1413+(m-14.055)*89.7}const Zi=m=>271+m*89.7;
// Shower room (SDE), from the plan's dimensions, measured from its south wall: 0.98 m wide
// at the door end, 1.20 m in front of the basin, 1.47 m in the two recesses, 1.56 m in the
// shower. West to east: shower 85.5 | wall 10 | 53.5 | recess 58 | 52 | recess 44 | to the door.
const sde={south:Z(710)-.05};Object.assign(sde,{east:sde.south-.98,mid:sde.south-1.20,recess:sde.south-1.47,shower:sde.south-1.56,back:sde.south-1.81,tiles:2.10,
steps:[[0,.855,'shower'],[.855,1.49,'mid'],[1.49,2.07,'recess'],[2.07,2.59,'mid'],[2.59,3.03,'recess'],[3.03,X(566)+.035,'east']]});
const footprint=[[0,sde.back],[X(566),sde.back],[X(566),Z(600)],[X(827),Z(600)],[X(827),0],[X(1413),0],[X(1386),Z(1049)],[0,Z(1049)]];
// Inner face of the east wall, which leans 30 cm over the depth of the apartment.
const eastFace=z=>X(1413)-(X(1413)-X(1386))*z/Z(1049);
function polygon(parent,points,y,mat){const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
// A solid floor slab closes the model underneath.
function slab(parent,points,top,thickness,mat){const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}),mat);mesh.rotation.x=-Math.PI/2;mesh.position.y=top-thickness;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
polygon(architecture,footprint,0,mats.floor);slab(architecture,footprint,-.004,.25,basic('#b5b3a8',.95));
polygon(architecture,[[X(1134),0],[X(1413),0],[eastFace(Z(571)),Z(571)],[X(1134),Z(571)]],.014,mats.stone);
polygon(architecture,[[0,sde.back],[X(566),sde.back],[X(566),Z(710)],[0,Z(710)]],.018,mats['sde-floor']);
// The shower-room tiles run on into the passage beside the bedroom-1 wardrobe.
polygon(architecture,[[2.08,Z(710)],[X(420.5)-.05,Z(710)],[X(420.5)-.05,sde.south+.77],[2.08,sde.south+.77]],.018,mats['sde-floor']);
polygon(architecture,[[X(936),0],[X(1130),0],[X(1130),Z(435)],[X(936),Z(435)]],.018,mats['sdb-floor']);
polygon(architecture,[[X(827),0],[X(936),0],[X(936),Z(435)],[X(827),Z(435)]],.018,mats.stone);
// Trim each wall solid from its original bottom; never scale the wall group.
// Lintels disappear below their fixed underside, leaving doors open to the cut.
function applyWallCut(w,ceilingHeight,cutHeight){
for(const part of w.parts){
const delta=ceilingHeight-w.h;
const bottom=part.bottom+(part.topAnchored?delta:0);
const top=part.top+(part.followsCeiling?delta:0);
const visibleHeight=Math.max(0,Math.min(top,cutHeight)-bottom);
part.mesh.visible=visibleHeight>0.00001;
part.mesh.scale.y=visibleHeight/part.height;
part.mesh.position.y=bottom+visibleHeight/2;
}
}
const brass=new THREE.MeshStandardMaterial({color:'#ad8854',metalness:.78,roughness:.36});
const sashPaint=new THREE.MeshStandardMaterial({color:'#e3ded2',roughness:.37});
function casement(g,start,width,y,height,room,thick,bars){
 const centre=start+width/2;
 box(g,centre,y,0,width,height,.012,glass);
 // Recessed glass, stepped timber profiles and a projecting sill with a returned apron.
 for(const p of bars.posts){
  box(g,start+p.x,y+p.from,0,p.width,p.to-p.from,.074,sashPaint);
  box(g,start+p.x,y+p.from,room*.039,p.width*.62,p.to-p.from,.014,white);
 }
 for(const r of bars.rails){
  const mid=start+(r.from+r.to)/2;
  box(g,mid,y+r.y-r.height/2,0,r.to-r.from,r.height,.07,sashPaint);
  box(g,mid,y+r.y-r.height*.29,room*.038,r.to-r.from,r.height*.58,.012,white);
 }
 box(g,centre,y-.036,0,width+.10,.036,thick+.12,white);
 box(g,centre,y-.093,room*(thick/2+.011),width+.052,.057,.024,sashPaint);
 box(g,centre,y-.049,room*(thick/2+.022),width+.085,.013,.047,white);
 const latch=y+bars.handle.y;
 cyl(g,centre,y+.069,room*.055,.006,height-.138,brass);
 for(const offset of [.14,height-.14])box(g,centre,y+offset,room*.054,.032,.025,.024,brass);
 box(g,centre,latch-.07,room*.055,.038,.14,.026,brass);
 box(g,centre,latch-.012,room*.085,.018,.024,.052,brass);
 cyl(g,centre,latch-.08,room*.115,.013,.16,dark);
}
// A wall is built from several boxes. Where two of them meet, the end face of one lies
// inside the wall; the sun treats it as lit and it can flicker through as a bright
// hairline. So neighbouring pieces overlap by a millimetre, their buried end faces are
// not drawn, and the sides of each opening are lined separately from sill to head.
const SEAL=.001,buriedFace=new THREE.MeshBasicMaterial({visible:false});
function buryEnds(mesh,start,end){if(!(start||end))return mesh;const faces=Array.isArray(mesh.material)?[...mesh.material]:Array(6).fill(mesh.material);if(end)faces[0]=buriedFace;if(start)faces[1]=buriedFace;mesh.material=faces;return mesh;}
function wall(a,b,thick=.07,h=mainH,openings=[],out=null,material=mats.walls,lowBox=false,skirting=true,joined=[false,false],trim=null){const g=new THREE.Group();architecture.add(g);const len=Math.hypot(b[0]-a[0],b[1]-a[1]);g.position.set(a[0],0,a[1]);g.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);const room=out&&Math.sin(g.rotation.y)*out[0]+Math.cos(g.rotation.y)*out[1]>0?-1:1;const cuts=[0,len,...openings.flatMap(o=>[o.at,o.at+o.width])].sort((a,b)=>a-b);for(let i=0;i<cuts.length-1;i++){const s=Math.max(0,cuts[i]),e=Math.min(len,cuts[i+1]);if(e-s<.001)continue;const o=openings.find(o=>(s+e)/2>o.at&&(s+e)/2<o.at+o.width);if(!o)buryEnds(box(g,(s+e)/2,0,0,e-s+SEAL,h,thick,material),s>0||joined[0],e<len||joined[1]);else{if(o.sill)buryEnds(box(g,(s+e)/2,0,0,e-s+SEAL,o.sill,thick,material),s>0,e<len);const top=(o.sill||0)+o.height;if(h>top)buryEnds(box(g,(s+e)/2,top,0,e-s+SEAL,h-top,thick,material),s>0,e<len);const lining=Array.isArray(material)?material[0]:material;for(const [x,turn] of [[s,1],[e,-1]]){if(x<=.001||x>=len-.001)continue;const jamb=new THREE.Mesh(new THREE.PlaneGeometry(thick,o.height),lining);jamb.position.set(x,(o.sill||0)+o.height/2,0);jamb.rotation.y=turn*Math.PI/2;jamb.castShadow=jamb.receiveShadow=true;g.add(jamb);}if(o.window)casement(g,s,e-s,o.sill,o.height,room,thick,casementBars(e-s,o.height));}}
// Skirting// Skirting stops at door jambs instead of bridging the opening.
if(skirting)for(let i=0;i<cuts.length-1;i++){
const s=Math.max(0,cuts[i]),e=Math.min(len,cuts[i+1]);if(e-s<.001)continue;
const opening=openings.find(o=>(s+e)/2>o.at&&(s+e)/2<o.at+o.width);
// A board on each room side (not one block through the wall, which would hide the cut face).
if(!opening||opening.sill)for(const side of out?[room]:[-1,1]){
 const paint=trim?.[side>0?0:1]||white;
 box(g,(s+e)/2,0,side*(thick/2+.002),e-s,.095,.012,paint);
 box(g,(s+e)/2,.087,side*(thick/2+.006),e-s,.012,.014,paint);
}
}
const parts=g.children.map(mesh=>{const height=mesh.geometry.parameters.height,bottom=mesh.position.y-height/2,top=bottom+height;return{mesh,height,bottom,top,followsCeiling:Math.abs(top-h)<.00001};});
walls.push({g,a,b,out,h,lowBox,parts,thick,openings,cutHeight:h});return g;}
function wallLabel(label){return label.replace(/\b(Hall|Exterior|north|south|west|east|floor)\b/g,part=>({Hall:'Couloir',Exterior:'Extérieur',north:'nord',south:'sud',west:'ouest',east:'est',floor:'sol'})[part]);}
function roomAt(x,z){
if(z>=Z(710)){if(x<X(420.5))return 'Chambre 1';if(x<X(669.5))return 'Chambre 2';if(x<X(927.5))return 'Bureau';return 'Séjour';}
// The outer masonry extends past the inside corners of the wet rooms.
if(x<X(566)&&z>=sde.back-.01)return 'Salle d’eau';
if(z<Z(435)&&x<X(827))return 'WC';
if(x>=X(936)&&x<=X(1130)&&z<Z(435))return 'Salle de bains';
if(x>=X(827)&&x<X(936)&&z<Z(435))return 'WC';
if(x>X(1130))return 'Cuisine';if(x>X(936)&&z<Z(600))return 'Entrée';if(x>X(927.5))return 'Séjour';return 'Hall';
}
const wallLabelCounts={};
// Outer walls (given ext) stand outside the plan line, which is their inner face; ext lengthens
// them past their ends so that the corners close.
function w(ax,az,bx,bz,t=.07,h=mainH,o=[],out=null,mat=mats.walls,lb=false,ext=null){
if(mat!==mats.walls)return wall([X(ax),Z(az)],[X(bx),Z(bz)],t,h,o,out,mat,lb);
// Split long partitions at room boundaries so neighbouring rooms stay independent.
let a=[X(ax),Z(az)],b=[X(bx),Z(bz)];if(ext){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;a=[a[0]-ux*ext[0]+out[0]*t/2,a[1]-uz*ext[0]+out[1]*t/2];b=[b[0]+ux*ext[1]+out[0]*t/2,b[1]+uz*ext[1]+out[1]*t/2];o=o.map(open=>({...open,at:open.at+ext[0]}));}
const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
const cuts=[0,1];const boundaries=az===bz?[420.5,566,669.5,827,936,1130].map(X):ax===bx?[435,576,600,710].map(Z):[];
for(const v of boundaries){const q=az===bz?(v-a[0])/dx:(v-a[1])/dz;if(q>.001&&q<.999&&!o.some(open=>q*len>open.at+.001&&q*len<open.at+open.width-.001))cuts.push(q);}
cuts.sort((a,b)=>a-b);let result;
for(let i=0;i<cuts.length-1;i++){
const from=cuts[i],to=cuts[i+1],start=[a[0]+dx*from,a[1]+dz*from],end=[a[0]+dx*to,a[1]+dz*to],mid=[(start[0]+end[0])/2,(start[1]+end[1])/2];
const rooms=[],faces=[1,-1].map(side=>{const outside=out&&(nx*side*out[0]+nz*side*out[1]>.5);const room=outside?'Exterior':roomAt(mid[0]+nx*side*(t/2+.12),mid[1]+nz*side*(t/2+.12));const direction=Math.abs(nx)>.5?(nx*side>0?'west':'east'):(nz*side>0?'north':'south');const label=wallLabel(room)+' · mur '+wallLabel(direction);const count=wallLabelCounts[label]=(wallLabelCounts[label]||0)+1;const key=`wall-${ax}-${az}-${bx}-${bz}-${i}-${side>0?'a':'b'}`;if(!outside&&['Salle de bains','Salle d’eau'].includes(room))surfaceAliases[key]=(room==='Salle de bains'?'sdb-':'sde-')+direction;
// The corridor is painted deep red and the entry yellow, as on the architect's views.
const paint=outside?null:room==='Hall'?'corridor-red':room==='Entrée'?'entry-yellow':null;if(paint)architectWalls.add(key);rooms.push(outside?'Exterior':room);
// Faces are picked together: the whole corridor at once, elsewhere one wall of a room.
wallGroups[key]=room==='Hall'?'Hall':room+' · '+direction;
const face=addSurface(key,label+(count>1?' · section '+count:''),{parent:'walls',group:outside?'Faces extérieures':'Faces des murs',initial:paint?{finish:paint,tint:'#ffffff',roughness:.9,scale:1}:null});
// Break depth ties on crossing cut tops. Keep trim and joinery in front.
face.polygonOffset=true;
face.polygonOffsetUnits=Math.abs(dx)>Math.abs(dz)?4:8;
return face;});
const openings=o.filter(open=>open.at<to*len&&open.at+open.width>from*len).map(open=>({...open,at:open.at-from*len}));
// In the corridor the skirting, the door reveals and the wall ends are painted like the wall.
const hall=rooms.indexOf('Hall'),edge=faces[hall<0?0:hall];
result=wall(start,end,t,h,openings,out,[edge,edge,edge,edge,faces[0],faces[1]],lb,true,[i>0,i<cuts.length-2],[rooms[0]==='Hall'?faces[0]:null,rooms[1]==='Hall'?faces[1]:null]);
}
return result;
}
// Exterior: real window gaps, thick masonry and a slightly tapered east wall.
w(151,Zi(sde.shower),151,1049,.43,4,[],[-1,0],mats.walls,false,[sde.shower-sde.back,0]);
// The shower room's north side is solid masonry stepped as on the plan; each step is one block.
for(const [x0,x1,face] of sde.steps)w(Xi(x0),Zi(sde[face]),Xi(x1),Zi(sde[face]),sde[face]-sde.back,4,[],[0,-1],mats.walls,false,[0,0]);
// Beside the front door the corner of the wall is cut off (a 22 cm chamfer) from the floor
// to the height of the door, and the cut ends in a rounded top. The two walls stop short
// of the corner, which is built separately below (cornerCut).
const cornerCut={x:X(827),z:Z(600)+.10,leg:.22,height:2.42,radius:.16,depth:.38};
w(566,600,Xi(cornerCut.x-cornerCut.depth),600,.20,4,[],[0,-1]);w(827,Zi(cornerCut.z-cornerCut.leg),827,271,.38,4,[{at:cornerCut.z-cornerCut.leg-Z(550),width:1.0,height:2.5}],[-1,0],mats.walls,false,[0,0]);w(827,271,1413,271,.43,4,[],[0,-1],mats.walls,false,[.38,.43]);
// Windows follow a photograph of the rooms: glazing from about 0.90 m to 2.90 m, and the
// kitchen window, of the same design, starting above the worktop.
const kitchenWindow={at:.48,width:1.7,sill:KITCHEN_SILL,height:WINDOW_HEAD-KITCHEN_SILL,window:true};
w(1413,271,1386,1049,.43,4,[kitchenWindow],[1,0],mats.walls,false,[0,0]);
const facadeWindows=[[172,327],[466,575],[676,786],[930,1080],[1178,1332]].map(([a,b])=>({at:X(a),width:X(b)-X(a),sill:WINDOW_SILL,height:WINDOW_HEAD-WINDOW_SILL,window:true}));w(151,1049,1386,1049,.43,4,facadeWindows,[0,1],mats.walls,false,[.43,.43]);const facadeWall=walls[walls.length-1];
// Bedroom partitions, corridor doors and the red entry / bathroom box.
w(420.5,710,420.5,1049,.10);w(669.5,710,669.5,1049,.10);w(927.5,710,927.5,1049,.10);
const WARDROBE_H=2.36;
// Bedroom 1 is open to its shower room above a 2.36 m wall that backs the wardrobe; the 82.5 cm
// gap beside the wardrobe is the way in. Further east the partition stays full height.
w(151,710,Xi(2.08),710,.10,WARDROBE_H);
// DET 60.1: two shower-room doors and a single bedroom door.
const sdeCupboardStart=3.025,sdeCupboardEnd=sdeCupboardStart+1.01;
wall([sdeCupboardStart,Z(710)+.59],[sdeCupboardEnd,Z(710)+.59],.07,WARDROBE_H);
wall([sdeCupboardEnd+.035,Z(710)+.05],[sdeCupboardEnd+.035,Z(710)+.625],.07,WARDROBE_H);
w(151,710,927.5,710,.10,4,[{at:sdeCupboardStart,width:1.01,height:WARDROBE_H},{at:0,width:X(416),height:4},{at:X(335),width:X(416)-X(335),height:2.2},{at:X(572),width:X(661)-X(572),height:2.2},{at:X(682),width:X(751)-X(682),height:2.2}]);
w(566,600,566,710,.07,4,[{at:sde.east-Z(600)+.10,width:.80,height:2.1}]);
// The box: WC ~116 | wall | ML 73.5 | 67.5 | bath 70 | 9 cm wall to the kitchen (plan).
w(936,271,936,435,.07);
w(936,435,936,576,.07,boxH,[{at:.035,width:.93,height:2.38}],null,mats.walls,true);
w(827,435,936,435,.07,4,[{at:.08,width:.80,height:2.1}]);
w(936,435,1130,435,.07,boxH,[{at:X(987)-X(936),width:X(1064)-X(987),height:2.1}],null,mats.walls,true);
// White partitions step inward below the bath; the 62 cm cupboard sits outside.
w(1130,271,1130,435,.09,boxH,[],null,mats.walls,true);
// Thin wood cladding only on the kitchen face; the bathroom keeps its plaster wall.
// Align the finished face with the adjacent 62 cm cupboard fronts.
const claddingInner=X(1130)+.045,claddingOuter=X(1076)+.035+.64;
addSurface('kitchen-cladding','Cuisine · mur en bois',{parent:'joinery'});
const kitchenCladding=wall([(claddingInner+claddingOuter)/2,Z(271)],[(claddingInner+claddingOuter)/2,Z(435)+.035],claddingOuter-claddingInner,boxH,[],null,mats['kitchen-cladding'],true,false);
kitchenCladding.name='Habillage bois côté cuisine';walls[walls.length-1].capped=true;
w(1076,435,1076,576,.07,boxH,[],null,mats.walls,true);
w(936,576,1076,576,.07,boxH,[],null,mats.walls,true);
{// Painted with the corridor, and picked with it.
const c=cornerCut,paint=addSurface('corridor-corner','Couloir · pan coupé',{parent:'walls',group:'Faces des murs',initial:{finish:'corridor-red',tint:'#ffffff',roughness:.9,scale:1}}),group=new THREE.Group(),parts=[];architecture.add(group);wallGroups['corridor-corner']='Hall';architectWalls.add('corridor-corner');
// One prism per slice: the full corner block less a triangle of the given leg.
const slice=(leg,bottom,top)=>{const shape=new THREE.Shape(),x0=c.x-c.depth,z0=c.z-c.leg,points=leg>.002?[[x0,z0],[c.x,z0],[c.x,c.z-leg],[c.x-leg,c.z],[x0,c.z]]:[[x0,z0],[c.x,z0],[c.x,c.z],[x0,c.z]];points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
const geometry=new THREE.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});geometry.rotateX(-Math.PI/2);geometry.translate(0,-(top-bottom)/2,0);const mesh=new THREE.Mesh(geometry,paint);mesh.position.y=(bottom+top)/2;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.solid=true;group.add(mesh);parts.push({mesh,height:top-bottom,bottom,top,followsCeiling:top===4});};
const spring=c.height-c.radius,steps=10;slice(c.leg,0,spring);
// The rounded top: the cut narrows along a quarter circle until the corner is square again.
for(let i=0;i<steps;i++){const t0=i/steps,t1=(i+1)/steps;slice(c.leg*Math.sqrt(1-((t0+t1)/2)**2),spring+t0*c.radius,spring+t1*c.radius);}
slice(0,c.height,4);walls.push({g:group,a:[c.x-c.depth,c.z],b:[c.x,c.z],out:null,h:4,lowBox:false,parts,cutHeight:4});}
// Thin tiled linings on the bathroom side only; plaster and wooden joinery remain behind.
// Their world-space grid stays metric through every cutaway and height adjustment.
function tileWall(room,face,a,b,h,openings=[],low=false,out=null){return wall(a,b,.004,h,openings,out,mats[`${room}-${face}`],low,false);}
const skin=.011;
// Bathroom (SDB). A 19 cm lining stands in front of the north wall; above the head of the
// bath it stops at 1.20 m, leaving a tiled niche. Cream tiles north and south, warm grey on
// the bath wall above a blue band, blue in the niche.
const sdbRoom={west:X(936)+.035,east:X(1130)-.045,south:Z(435)-.035,lining:.19};Object.assign(sdbRoom,{ml:sdbRoom.west+.735,bath:sdbRoom.east-.70,niche:sdbRoom.east-.48,partition:.94});
addSurface('sdb-blue-sides','Salle de bains · niche et côtés de la crédence',{tile:true,axis:'x',group:'Salle de bains · carreaux de 5 × 5 cm',initial:sdbTile('tile-blue')});
addSurface('sdb-laundry-return','Salle de bains · mur peint près du lavabo',{parent:'walls',initial:{finish:'paint',tint:'#efedd6',roughness:.9,scale:1}});
{const r=sdbRoom,above=[{at:0,width:9,height:1.20}];
wall([r.west,r.lining/2],[r.niche,r.lining/2],r.lining,boxH,[],null,mats.walls,true,false);wall([r.niche,r.lining/2],[r.east,r.lining/2],r.lining,1.20,[],null,mats.walls,false,false);
tileWall('sdb','north',[r.ml,r.lining+skin],[r.niche,r.lining+skin],boxH,[],true);tileWall('sdb','north',[r.niche,r.lining+skin],[r.east,r.lining+skin],1.20);
tileWall('sdb','blue-sides',[r.niche,skin],[r.east,skin],boxH,above,true);tileWall('sdb','blue',[r.niche+skin,0],[r.niche+skin,r.lining],boxH,above,true);
box(architecture,(r.niche+r.east)/2,1.20,r.lining/2,r.east-r.niche,.004,r.lining,mats['sdb-blue-sides']);
tileWall('sdb','south',[r.west+.49,r.south-skin],[r.east,r.south-skin],boxH,[{at:X(987)-r.west-.49,width:X(1064)-X(987),height:2.1}],true);
tileWall('sdb','east',[r.east-skin,0],[r.east-skin,r.south],boxH,[],true);tileWall('sdb','blue',[r.east-skin-.003,r.lining],[r.east-skin-.003,r.south],1.20);
// The ML cupboard: a 7 cm painted partition towards the basin, and its door on the room side.
wall([r.west,r.partition],[r.ml+.0125,r.partition],.07,boxH,[],null,mats['sdb-laundry-return'],true,false);}
// Shower room (SDE): cream tiles to 2.10 m and white paint above; the shower sits behind a
// 10 cm tiled wing wall, 55.5 cm long, with its entrance beside it.
for(const key of ['recess-228','recess-286','recess-383'])addSurface('sde-'+key,'Salle d’eau · retour '+({'recess-228':'près de la douche','recess-286':'à gauche du lavabo','recess-383':'à droite du lavabo'}[key]),{tile:true,axis:'z',group:'Salle d’eau · carreaux de 5 × 5 cm',initial:sdbTile('tile-cream')});
for(const [x0,x1,face] of sde.steps)if(face!=='recess'||x0<2)tileWall('sde','north',[x0,sde[face]+skin],[x1,sde[face]+skin],sde.tiles);
tileWall('sde','recess-228',[.855-skin,sde.shower],[.855-skin,sde.mid],sde.tiles);tileWall('sde','recess-286',[1.49+skin,sde.recess],[1.49+skin,sde.mid],sde.tiles);tileWall('sde','recess-383',[2.07-skin,sde.recess],[2.07-skin,sde.mid],sde.tiles);tileWall('sde','recess-383',[3.03+skin,sde.mid],[3.03+skin,sde.east],sde.tiles);
wall([.905,sde.mid],[.905,sde.south-.645],.10,2.07,[],null,mats['sde-recess-228'],false,false);
tileWall('sde','west',[skin,sde.shower],[skin,sde.south],sde.tiles);
tileWall('sde','south',[0,sde.south-skin],[2.08,sde.south-skin],sde.tiles);tileWall('sde','south',[sdeCupboardEnd,sde.south-skin],[X(566),sde.south-skin],sde.tiles);
tileWall('sde','east',[X(566)-.035-skin,sde.east],[X(566)-.035-skin,sde.south],sde.tiles,[{at:.10,width:.80,height:2.1}]);
// Bedroom 1's wardrobe stands against the wall, between a 25 cm filler and a 7 cm end wall.
wall([2.045,sde.south+.10],[2.045,sde.south+.77],.07,WARDROBE_H,[],null,mats.walls,false,false);wall([0,sde.south+.745],[.25,sde.south+.745],.05,WARDROBE_H,[],null,mats.walls,false,false);
const lighting=createLighting(),lampShades=new Map(),plates=new Map();
const portableCircuits={
 'light-rania-0':'left reading light','light-rania-1':'right reading light',
 'light-patraix-0':'dining','light-patraix-1':'lounge',
 'lamp-living':'plug-in lamps','side-table-lamp':'plug-in lamps'
};
// The stock bulb and fabric materials are shared by all lamps. Clone once
// per circuit so changing one shade never lights up another room.
function bindShade(root,name){
 root.traverse(mesh=>{
  const material=mesh.material;
  if(material!==furnitureMaterials.glow&&material!==furnitureMaterials.opal)return;
  const key=name+material.uuid;
  if(!lampShades.has(key))lampShades.set(key,{name,material:material.clone(),power:material===furnitureMaterials.glow?3.4:1.5});
  mesh.material=lampShades.get(key).material;
 });
}
let lightingPending=false;
function refreshLighting(changed){
 function apply(lamp,name){
  if(changed&&changed!==name)return;
  const level=lighting.level(name);
  // Three keys every lit shader by visible light count. Keep the same
  // lights registered and change only their uniforms, including at zero.
  lamp.intensity=level>.02?(lamp.userData.power||2.6)*level:0;
 }
 for(const lamp of lampLights)apply(lamp,lamp.name);
 for(const object of movableObjects){
  const lamp=object.userData.lamp;
  if(!lamp)continue;
  const f=object.userData.furniture,name=portableCircuits[f.of||f.id];
  if(name)bindShade(object,name);
  apply(lamp,name);
 }
 for(const {name,material,power} of lampShades.values())material.emissiveIntensity=lighting.level(name)*power;
 for(const [id,plate] of plates){
  lighting.options(id).forEach(([name],i)=>{
   const level=lighting.level(name);
   if(plate.userData.dial){
    const tick=plate.children[2],angle=(.5-level)*4;
    tick.rotation.z=angle;tick.position.set(-.014*Math.sin(angle),.014*Math.cos(angle),.027);
   }
   else plate.children[2+i].rotation.x=level>.02?-.075:.075;
  });
 }
 lightingPending=true;
}
// DET 30.4. The red L-shaped corridor ends at the timber ceiling.
function buildCorridorCeiling(parent,level,deck,west,step,back){
 const edge=X(931),end=Z(710),hall=X(827),shower=X(566);
 const cap=(outline,material)=>slab(parent,outline,level+.06,.06,material);
 cap([[0,sde.back],[shower,sde.back],[shower,end],[0,end]],mats.ceiling);
 cap([[0,end],[edge,end],[edge,Z(1049)],[0,Z(1049)]],mats.ceiling);
 cap([[hall,0],[west,0],[west,step],[hall,step]],mats.ceiling);
 const corridor=cap([[hall,step],[west,step],[west,back],[edge,back],
  [edge,end],[shower,end],[shower,Z(600)],[hall,Z(600)]],[mats['corridor-corner'],mats.ceiling]);
 corridor.name='Plafond du couloir';
 // Only close the ceiling step. Leave the space above the entry open.
 box(parent,edge-.035,level+.06,end/2,.07,deck-level-.06,end,mats.ceiling).name='Décroché du plafond';
}
function makeCeilings(){for(const g of [roof,boxRoof,joists,beam,zones,dims,lamps,lampGlow]){while(g.children.length){const m=g.children.pop();m.traverse(o=>o.geometry?.dispose());m.parent=null;}}for(const l of dimensionLabels)l.el.remove();dimensionLabels.length=0;lampLights.length=0;
const mainShape=[[X(931),0],[X(1413),0],[X(1386),Z(1049)],[X(931),Z(1049)]];
// Boards over the joists, and plain plaster ceilings over the bedrooms, hall and shower room.
slab(roof,mainShape,mainH+.045,.045,mats.beams);
const plasterOutline=[[0,sde.back],[X(566),sde.back],[X(566),Z(600)],[X(827),Z(600)],[X(827),0],[X(931),0],[X(931),Z(1049)],[0,Z(1049)]];
const west=X(936)-.035,step=Z(435),east=X(1130)+.045,back=Z(576)+.035;
buildCorridorCeiling(roof,plasterHeight(),mainH,west,step,back);
const bathOutline=[[west,0],[east,0],[east,step],[west,step]];
const entryOutline=[[west,step],[X(1076)+.035,step],[X(1076)+.035,back],[west,back]];
// Full-height end walls already occupy the perimeter. Stop the caps at
// their inside faces so the plaster cannot compete with the painted tops.
const innerWest=west+.07,innerEast=X(1076)-.035;
slab(boxRoof,[[innerWest,0],[east,0],[east,step],[innerWest,step]],joineryHeight(),.07,mats.ceiling);
slab(boxRoof,[[innerWest,step],[innerEast,step],[innerEast,back-.07],[innerWest,back-.07]],joineryHeight(),.17,mats.ceiling);
for(let z=.17;z<Z(1049);z+=.32){const right=eastFace(z),left=X(931);box(joists,(left+right)/2,mainH-.12,z,right-left,.12,.10,mats.beams)}
box(beam,X(1148),mainH-.52,Z(1049)/2,.30,.52,Z(1049),mats.mainbeam);
// Keep the light sources active when the cutaway hides their ceiling.
const hang=(name,x,z,height,ceiling,radius)=>{
 const p=detailedFurniture.pendant(ceiling-height,radius);
 p.position.set(x,ceiling,z);lamps.add(p);bindShade(p,name);
};
const glowAt=(name,x,y,z,power,reach=7)=>{
 const light=new THREE.PointLight('#ffe0b8',0,reach,1.7);
 light.position.set(x,y,z);light.userData.power=power;light.name=name;
 lampGlow.add(light);lampLights.push(light);
};
for(const object of movableObjects)if(object.userData.hang)object.userData.hang.position.y=mainH;
for(const dx of [-.45,.45])hang('kitchen',kitchen.peninsula.x+dx,kitchen.peninsula.z,1.72,mainH,.12);
glowAt('kitchen',kitchen.peninsula.x,1.6,kitchen.peninsula.z,3);
for(const [name,x] of [['bedroom light',1.47],['second bedroom',4.3],['office',7.15]]){
 hang(name,x,7,2.45,plasterHeight(),.2);glowAt(name,x,2.3,7,3.6);
}
const spot=(name,x,z,y=plasterHeight(),power=2.2,reach=3.6)=>{
 const disk=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.016,24),furnitureMaterials.glow);
 disk.position.set(x,y-.009,z);
 (y===plasterHeight()?roof:boxRoof).add(disk);bindShade(disk,name);
 glowAt(name,x,y-.22,z,power,reach);
};
spot('corridor',X(654),Z(637));spot('corridor',X(860),Z(638));spot('corridor',X(860),Z(469));
spot('corridor',X(983),Z(469),entryHeight(),1.6,2.6);
spot('WC',X(862),Z(359),plasterHeight(),2,3);
spot('bathroom spot',X(1010),Z(351),boxH);
spot('shower spots',X(187),Z(621));spot('shower spots',X(455),Z(643));
glowAt('shower mirror',2.2,1.85,sde.mid+.26,1.25,2.1);
glowAt('bathroom mirror',sdbRoom.west+.32,1.85,1.39,1.25,2.1);
const red=new THREE.MeshBasicMaterial({color:'#d68473',transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});const blue=new THREE.MeshBasicMaterial({color:'#668fab',transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false});polygon(zones,mainShape,.042,blue);
polygon(zones,plasterOutline,.043,new THREE.MeshBasicMaterial({color:'#ae6276',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));polygon(zones,bathOutline,.052,red);
polygon(zones,entryOutline,.052,new THREE.MeshBasicMaterial({color:'#e4b934',transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}));zones.visible=$('zone-colors').checked;
const dimLine=(a,b,text)=>{const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);dims.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color:'#58755d'})));for(const p of [a,b])box(dims,p[0],p[1]-.04,p[2],.035,.08,.16,mats.walls);label(text,'',new THREE.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),true)};
for(const [a,b,txt]of[[0,2.915,'2,915 m'],[3.015,5.75,'2,735 m'],[5.85,8.53,'2,68 m'],[8.63,13.755,'5,125 m']])dimLine([a,.08,9.25],[b,.08,9.25],txt);
dimLine([14.65,0,3],[14.65,mainH,3],mainH.toFixed(2).replace('.',',')+' m');dimLine([10.65,0,3.9],[10.65,entryHeight(),3.9],entryHeight().toFixed(2).replace('.',',')+' m');dimLine([6,0,6],[6,plasterHeight(),6],plasterHeight().toFixed(3).replace('.',',')+' m');dims.visible=$('dimensions').checked;
}const labelRooms={'Chambre 1':'bedroom-1','Chambre 2':'bedroom-2','Bureau':'office','Séjour':'living','Cuisine':'kitchen','Entrée + SDB':'entry','Salle d’eau':'shower'};
function label(name,area,pos,isDim=false){const el=document.createElement(labelRooms[name]?'button':'div');el.className='room-label'+(isDim?' dim':'');el.textContent=name;if(area){const s=document.createElement('span');s.textContent=area;el.append(s)}if(labelRooms[name]){el.dataset.room=labelRooms[name];el.title='Voir cette pièce';}$('labels').append(el);(isDim?dimensionLabels:roomLabels).push({el,pos});}
// Kitchen after the architect's drawings (PRO ind. 2): a 64 cm run of oak base units along
// the north wall with a blue-grey linoleum worktop on a birch-ply edge, 5 cm white tiles up
// to sand-coloured wall cupboards, the oven under the hob, and a 91 x 184 cm peninsula
// against the window wall, 100 cm in front of the run.
addSurface('kitchen-uppers','Cuisine · placards hauts',{parent:'joinery',initial:{finish:'sand',tint:'#ffffff',roughness:.55,scale:1}});
addSurface('kitchen-splash','Cuisine · crédence',{tile:true,axis:'x',group:'Cuisine · carreaux de 5 × 5 cm'});
const kitchen={west:X(1076)+.035+.64,depth:.64,plinth:.10,carcassTop:.87,top:.90,upperBottom:1.45,upperTop:2.20,upperDepth:.35,gap:.004},kitchenRun=eastFace(kitchen.depth/2)-kitchen.west;
const ply=new THREE.MeshStandardMaterial({color:'#dcc7a3',roughness:.6}),ovenGlass=new THREE.MeshStandardMaterial({color:'#121414',roughness:.12,metalness:.4}),hobGlass=new THREE.MeshStandardMaterial({color:'#0d0f10',roughness:.08,metalness:.2}),hobRing=new THREE.MeshStandardMaterial({color:'#7c2a22',roughness:.4,emissive:'#3a0d08'});
// Swap the cap without moving the sink or hob. The steel lip projects past the ply.
function worktop(parent,x0,x1,z0,z1,y){
 const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
 const base=box(parent,x,y-.03,z,w,.028,d,ply);
 const cap=box(parent,x,y-.002,z,w-.004,.002,d-.004,mats.countertop);
 const sheet=cap.geometry,steel=softBoxGeometry(w+.002,.005,d+.002,.0012);
 function update(inox){
  cap.geometry=inox?steel:sheet;
  cap.position.y=y-(inox?.0025:.001);
  base.scale.y=inox?.025/.028:1;
  base.position.y=y-.03+(inox?.0125:.014);
 }
 worktopLayers.push(update);
 update(mats.countertop.metalness>0);
}
// Door fronts of a run, with 4 mm shadow gaps.
function fronts(parent,x0,widths,y0,y1,z,material,depth=.019){let x=x0;const out=[];for(const width of widths){out.push(box(parent,x+width/2,y0,z,width-kitchen.gap,y1-y0,depth,material));x+=width;}return out;}
{const k=kitchen,x0=k.west,x1=x0+kitchenRun,hobX=x0+kitchenRun*.73,sinkX=x0+kitchenRun*.31,ovenW=.60,left=hobX-ovenW/2-x0,right=x1-hobX-ovenW/2;
// Carcass, recessed plinth and doors: three doors, the oven, one door.
box(furn,(x0+x1)/2,0,.27,kitchenRun,k.plinth,.54,dark);
box(furn,(x0+x1)/2,k.plinth,.30,kitchenRun,k.carcassTop-k.plinth,.60,dark);
fronts(furn,x0,[left/3,left/3,left/3],k.plinth,k.carcassTop,.6095,mats.joinery);fronts(furn,hobX+ovenW/2,[right],k.plinth,k.carcassTop,.6095,mats.joinery);
// Built-in oven under the hob: a drawer below, dark glass door, steel control band and handle.
box(furn,hobX,k.plinth,.6095,ovenW-k.gap,.115,.019,mats.joinery);
kitchen.oven={x:hobX,width:ovenW,door:[box(furn,hobX,.22,.612,ovenW-.01,.49,.012,ovenGlass),box(furn,hobX,.665,.635,.46,.016,.016,metal)]};box(furn,hobX,.71,.613,ovenW-.01,.10,.014,metal);
for(const dx of[-.12,0,.12])cyl(furn,hobX+dx+.12,.75,.62,.016,.02,metal).rotation.x=Math.PI/2;
worktop(furn,x0,x1,0,k.depth,k.top);
// A 4 cm linoleum upstand, then 5 cm tiles to the wall cupboards.
box(furn,(x0+x1)/2,k.top,.006,kitchenRun,.04,.012,mats.countertop);
const splash=wall([x0,.002],[x1,.002],.004,k.upperBottom-k.top-.04,[],null,mats['kitchen-splash'],false,false);splash.position.y=k.top+.04;
// Undermount sink and a high swan-neck tap.
box(furn,sinkX,k.top-.0015,.33,.50,.002,.40,metal);box(furn,sinkX,k.top-.001,.33,.44,.0025,.34,dark);
cyl(furn,sinkX+.06,k.top,.09,.022,.03,metal);cyl(furn,sinkX+.06,k.top+.03,.09,.012,.26,metal);
const spout=new THREE.Mesh(new THREE.TorusGeometry(.07,.011,10,24,Math.PI),metal);spout.position.set(sinkX+.06,k.top+.29,.16);spout.rotation.y=Math.PI/2;spout.castShadow=true;furn.add(spout);cyl(furn,sinkX+.06,k.top+.19,.23,.012,.10,metal);
// Induction hob flush in the worktop.
box(furn,hobX,k.top,.32,.58,.004,.51,hobGlass);for(const [dx,dz,r] of [[-.15,-.11,.085],[.15,-.11,.065],[-.15,.11,.065],[.15,.11,.09]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.003,6,40),hobRing);ring.rotation.x=-Math.PI/2;ring.position.set(hobX+dx,k.top+.0045,.32+dz);furn.add(ring);}
// Flat sand-lacquered wall cupboards, run to the window wall.
const upperCount=5;box(furn,(x0+x1)/2,k.upperBottom,k.upperDepth/2-.01,kitchenRun,k.upperTop-k.upperBottom,k.upperDepth-.02,dark);
fronts(furn,x0,Array(upperCount).fill(kitchenRun/upperCount),k.upperBottom,k.upperTop,k.upperDepth-.0095,mats['kitchen-uppers']);
// Peninsula against the window wall: oak sides on a recessed plinth, worktop overhanging
// 25 cm on the living side for the stools.
const p0=1.64,p1=2.55,pz=(p0+p1)/2,pe=eastFace(pz),pw=pe-1.84;kitchen.peninsula={x:(pw+pe)/2,z:pz,west:pw,east:pe,front:p1};
box(furn,(pw+pe)/2+.01,0,p0+.34,pe-pw-.06,k.plinth,.56,dark);
box(furn,(pw+pe)/2+.01,k.plinth,p0+.34,pe-pw-.02,k.carcassTop-k.plinth,.64,mats.joinery);
worktop(furn,pw,pe,p0,p1,k.top);
}
makeCeilings();
// Built-in furniture is separate from the plaster partitions, with its own
// carcass, doors and shelves, fitted flush to the walls and box ceiling.
const boxFurn=new THREE.Group();boxFurn.name='Placard d’entrée et bibliothèque du séjour';furn.add(boxFurn);
// Built to the 2.55 m joinery datum; the 64 cm deep cupboard faces the kitchen.
const cabinetH=2.55,cabinetDeep=.64,cabinetRearFace=X(1076)+.035,cabinetBack=cabinetRearFace+.0125,cabinetFront=cabinetRearFace+cabinetDeep-.011;
function furnitureSection(name,a,b){const g=new THREE.Group();g.name=name;boxFurn.add(g);return {g,a,b};}
function finishFurnitureSection(section){const parts=section.g.children.map(mesh=>{const height=mesh.geometry.parameters?.height??mesh.geometry.boundingBox.getSize(new THREE.Vector3()).y,bottom=mesh.position.y-height/2,top=bottom+height;const followsCeiling=Math.abs(top-cabinetH)<.00001;return{mesh,height,bottom,top,followsCeiling,topAnchored:followsCeiling&&height<.05};});walls.push({...section,out:null,h:cabinetH,lowBox:true,isFurniture:true,capped:true,parts,cutHeight:cabinetH});}
const cupboardStart=Z(435)+.035,cupboardEnd=Z(600),cupboardDepth=cupboardEnd-cupboardStart;
const tallCupboard=furnitureSection('Placard côté cuisine de 64 cm de profondeur',[cabinetFront,cupboardStart],[cabinetFront,cupboardEnd]);
box(tallCupboard.g,cabinetBack,0,(cupboardStart+cupboardEnd)/2,.025,cabinetH,cupboardDepth,mats.joinery);
for(const z of [cupboardStart+.0125,cupboardEnd-.0125])box(tallCupboard.g,cabinetRearFace+cabinetDeep/2,0,z,cabinetDeep,cabinetH,.025,mats.joinery);
for(const y of [0,cabinetH-.025])box(tallCupboard.g,cabinetRearFace+cabinetDeep/2,y,(cupboardStart+cupboardEnd)/2,cabinetDeep,.025,cupboardDepth,mats.joinery);
// Three columns of handleless doors, as drawn: the first two split at 1.55 m, the last full
// height. A full-height round oak pull stands at the edge of each column.
const pullMaterial=mats.joinery,tallColumns=[];
for(let i=0;i<3;i++){const width=cupboardDepth/3,z=cupboardStart+(i+.5)*width,splits=i<2?[[0,1.55],[1.55,cabinetH]]:[[0,cabinetH]];
const column={z,width,leaves:[]};tallColumns.push(column);for(const [y0,y1] of splits)column.leaves.push(box(tallCupboard.g,cabinetFront,y0,z,.022,y1-y0-(y1<cabinetH?.004:0),width-.008,mats.joinery));
const pull=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,cabinetH-.10,16),pullMaterial);pull.position.set(cabinetFront+.03,.10+(cabinetH-.10)/2,z+width/2-.02);pull.castShadow=pull.receiveShadow=true;tallCupboard.g.add(pull);column.leaves.push(pull);}
finishFurnitureSection(tallCupboard);
const shelfLeft=X(936)-.035,shelfRight=cabinetRearFace,shelfX=(shelfLeft+shelfRight)/2,shelfW=shelfRight-shelfLeft,shelfBack=Z(576)+.035,shelfFront=Z(600),shelfDepth=shelfFront-shelfBack;
const bookcase=furnitureSection('Bibliothèque du séjour',[shelfLeft,shelfFront],[shelfRight,shelfFront]);
box(bookcase.g,shelfX,0,shelfBack+.01,shelfW,cabinetH,.02,mats.joinery);
for(const x of [shelfLeft+.0125,shelfX,shelfRight-.0125])box(bookcase.g,x,0,(shelfBack+shelfFront)/2,.025,cabinetH,shelfDepth,mats.joinery);
// As drawn: two columns of open shelves, every 40 cm above 0.96 m, over four doors.
for(const y of [.0,.94,1.36,1.76,2.16,cabinetH-.025])box(bookcase.g,shelfX,y,(shelfBack+shelfFront)/2,shelfW,.025,shelfDepth,mats.joinery);
for(const column of [0,1])for(const half of [0,1]){const w=shelfW/4;box(bookcase.g,shelfLeft+(column*2+half+.5)*w,.02,shelfFront-.0125,w-.006,.92,.025,mats.joinery);}
dressBookcase(bookcase.g,shelfX,shelfFront,shelfW);
finishFurnitureSection(bookcase);
function wardrobe(modules,x,z,rotation,id,label,options){
 return piece(()=>pax.make(modules,paxStyle,options),x,z,rotation,id,label);
}
const pax=paxBuilder(furnitureMaterials.wood);
// The owners' wardrobe finishes: taupe in bedroom 1, oak fronts elsewhere, an oak frame in the office.
const homePax={"frame":"white","door":"FORSAND","finish":"taupe","narrow":"auto","byId":{"wardrobe-office":{"frame":"oak","door":"FORSAND","finish":"oak","narrow":"auto"},"wardrobe-2":{"frame":"white","door":"FORSAND","finish":"oak","narrow":"auto"},"shower":{"frame":"white","door":"FORSAND","finish":"oak","narrow":"auto"},"wardrobe-1":{"frame":"taupe","door":"FORSAND","finish":"taupe","narrow":"auto"},"recess":{"frame":"white","door":"FORSAND","finish":"oak","narrow":"auto"}}};
let paxStyle=structuredClone(homePax),paxTarget='wardrobe-1';
function wardrobeStyle(id){
 const {byId,...base}=paxStyle;
 return byId?.[id]||base;
}
function styleCopy(root,source){
 if(!root.userData.pax)return;
 const id=root.userData.furniture.id;
 const byId={...paxStyle.byId};
 if(source&&byId[source])byId[id]=byId[source];
 else delete byId[id];
 paxStyle={...paxStyle,byId};
 pax.populate(root,wardrobeStyle(id));
}
furnitureFactories.set('pax100',{label:'PAX 100',make:()=>pax.make([1],paxStyle)});
// Standard 58 cm frames plus 2 cm fronts. Leave the existing room partitions in place.
wardrobe([1,.75],1.13,sde.south+.40,0,'wardrobe-1','Chambre 1 · PAX 175');
placeFurniture(pax.make([1],paxStyle,{id:"shower",label:"Salle d’eau · PAX 100"}),furn,sdeCupboardStart+.505,Z(710)+.25,Math.PI);
wardrobe([.5],sdeCupboardEnd+.07+.255,Z(710)+.35,0,'wardrobe-2','Chambre 2 · PAX 50');
wardrobe([1,.5],7.55,Z(710)+.35,0,'wardrobe-office','Bureau · PAX 150 + étagères en chêne de 20 cm',{sideUnit:true});
function bed(x,z,w,d,rot,id,label){piece(()=>detailedFurniture.bed(w,d),x,z,rot,id,label);}
// Bonsoirs percale set in Rayure émeraude: fitted sheet 140 x 190, duvet cover 200 x 200
// and two 65 x 65 pillowcases.
piece(()=>detailedFurniture.stripedBed(1.6,2),1.34,Z(912),Math.PI/2,'bed-1','Chambre 1 · lit');
// The living-room sofa is the owners' three-seat lounge sofa (198 x 99 cm), back to the dining set.
piece(()=>detailedFurniture.loungeSofa(),11.25,6.85,Math.PI/2,'sofa-living','Séjour · canapé');piece(()=>detailedFurniture.auron(),X(924)-.50,Z(900),-Math.PI/2,'sofa-office','Bureau · canapé-lit AURON');
function chair(x,z,rot,id,label){return piece(()=>detailedFurniture.chair(),x,z,rot,id,label);}
// The dining table is the owners' extending table (120-240 x 90 cm), shown closed, with
// their six armchairs: two along each side and one at each end, with clearance for the arms.
// Table and chairs form one group that moves together.
const diningTable=piece(()=>detailedFurniture.extendingTable(),9.70,6.70,0,'dining-table','Table à manger');
const chairPlaces=diningChairPlaces(diningTable.position.x,diningTable.position.z,0,false);
// The end chairs in the supplied December layout are tucked in asymmetrically.
Object.assign(chairPlaces['chair-east-2'],{x:9.75,z:5.95});
Object.assign(chairPlaces['chair-west-2'],{x:9.60,z:7.35});
for(const [id,label] of [['chair-west-0','Chaise · ouest 1'],['chair-west-1','Chaise · ouest 2'],['chair-east-0','Chaise · est 1'],['chair-east-1','Chaise · est 2'],['chair-east-2','Chaise · côté cuisine'],['chair-west-2','Chaise · côté fenêtre']]){const p=chairPlaces[id];piece(()=>detailedFurniture.armDiningChair(),p.x,p.z,p.angle,id,label);}
// End chairs of an older version, the single bed the cot replaced and the small office desk
// the wall-to-wall top replaced; designs that still
// list them load without them.
const retiredFurnitureIds=['chair-north','chair-south','bed-2','desk'];
// Living room as the owners arranged it: the sofa against the dining side facing east,
// the glass coffee table in front of it, the corduroy armchair at the window end.
piece(()=>detailedFurniture.glassCoffeeTable(),12.55,6.80,0,'coffee-table','Table basse');
piece(()=>detailedFurniture.sofa(.82),10.5,5.95,-.4969679957365552,'armchair-north','Fauteuil · côté cuisine');piece(()=>detailedFurniture.foldingArmchair(),13.10,8.10,THREE.MathUtils.degToRad(220),'armchair-south','Fauteuil · côté fenêtre');
piece(()=>detailedFurniture.classica(),6.45,Z(982),0,'desk-chair','Bureau · chaise Classica');
// Kusama pumpkin print above the cot, on the wall shared with the office.
piece(()=>detailedFurniture.kusamaPrint(),X(666),7.2,Math.PI,'print-kusama','Chambre 2 · affiche citrouille de Kusama');
// Three counter stools on the living-room side of the kitchen peninsula.
for(const [i,dx] of [-.58,0,.58].entries())piece(()=>detailedFurniture.stool(),kitchen.peninsula.x+dx,kitchen.peninsula.front+.08,Math.PI,'stool-'+i,'Cuisine · tabouret '+(i+1));
// Soft furnishings, plants and a reading lamp. They are registered after the original
// pieces, so older saved layouts keep their order and gain these at their default places.
piece(()=>detailedFurniture.rug(2.6,3.3),12.25,6.55,0,'rug-living','Séjour · tapis');
piece(()=>detailedFurniture.rug(1.5,2.2),2.75,Z(912),0,'rug-bedroom','Chambre 1 · tapis');
// Bedroom 2 is the child's room: the bird rug in the middle, the cot along the office wall
// clear of the door, the chest of drawers against the bedroom 1 wall, facing it.
piece(()=>detailedFurniture.birds(),4.29,7.10,0,'rug-birds','Chambre 2 · tapis Oiseaux');
piece(()=>detailedFurniture.cot(),5.38,7.20,0,'cot-mokee','Chambre 2 · lit bébé');
piece(()=>detailedFurniture.storklinta(),3.275,7.00,Math.PI/2,'chest-storklinta','Chambre 2 · commode');
piece(detailedFurniture.babyGym,4.29,8.19,Math.PI,'baby-gym','Chambre 2 · tapis d’éveil');
piece(detailedFurniture.teddies,4.99,8.06,Math.PI+.18,'baby-teddies','Chambre 2 · ours en peluche');
piece(detailedFurniture.toyTrain,4.87,6.21,.31,'baby-train','Chambre 2 · train en bois');
piece(detailedFurniture.stacker,3.69,8.07,.2,'baby-stacker','Chambre 2 · anneaux à empiler');
// Curtains and wall lamps are fixed to their walls: they show with the furniture and step
// aside with the wall when it is cut away for the camera.
const wallFixtures=[];
function fixture(object,wall,x,y,z,rotation=0){object.position.set(x,y,z);object.rotation.y=rotation;furn.add(object);wallFixtures.push({object,wall});return object;}
// Fixed electrical fittings follow the host wall when it drops away.
const fittings=electricalMounts({X,Z,sde,eastFace});
{
 const porcelain=basic('#eeeae1',.46),rim=basic('#bcb7ad',.55),hole=basic('#322f2c',.7);
 const templates=new Map();
 function fitting(type){
  if(templates.has(type))return templates.get(type).clone();
  const g=new THREE.Group();
  box(g,0,-.041,.006,.082,.082,.012,porcelain);
  function disc(x,y,z,r,depth,mat){
   const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,depth,24),mat);
   m.rotation.x=Math.PI/2;m.position.set(x,y,z);g.add(m);
  }
  if(type==='socket'){
   disc(0,0,.013,.023,.003,rim);
   disc(0,0,.015,.020,.002,porcelain);
   for(const x of [-.0095,.0095])disc(x,0,.0165,.0029,.001,hole);
   disc(0,.01,.021,.0025,.01,brass);
  }else if(type==='dial'){
   disc(0,0,.019,.021,.014,porcelain);
   box(g,0,.01,.027,.002,.008,.002,hole);
  }else{
   box(g,0,-.028,.013,.056,.056,.003,rim);
   const count=type==='double'?2:1;
   for(let i=0;i<count;i++)box(g,(i-(count-1)/2)*.027,-.026,.016,.054/count-.002,.052,.006,porcelain).rotation.x=.075;
  }
  templates.set(type,g);return g.clone();
 }
 for(const [id,{row,x,y,z,rotation}] of fittings){
  const type=row[2]==='Outlet'?'socket':/dimmer/i.test(row[3])?'dial':row[3]==='Double switch'?'double':'rocker';
  const plate=fitting(type);
  if(row[2]==='Control'){
   plate.userData.controlId=id;
   plate.userData.dial=type==='dial';
   plates.set(id,plate);
  }
  plate.name=id+' · '+row[3];
  const point=new THREE.Vector2(x,z);
  let nearest=Infinity,host;
  for(const w of walls){
   const a=new THREE.Vector2(...w.a),axis=new THREE.Vector2(...w.b).sub(a);
   if(!axis.lengthSq()||Math.abs(axis.normalize().dot(new THREE.Vector2(Math.sin(rotation),Math.cos(rotation))))>.1)continue;
   const length=a.distanceTo(new THREE.Vector2(...w.b));
   const distance=a.addScaledVector(axis,THREE.MathUtils.clamp(point.clone().sub(a).dot(axis),0,length)).distanceTo(point);
   if(distance<nearest){nearest=distance;host=w;}
  }
  fixture(plate,host,x,y,z,rotation);
 }
}
{const face=Z(1049),rodMetal=new THREE.MeshStandardMaterial({color:'#2b2a27',roughness:.45,metalness:.5}),track=new THREE.MeshStandardMaterial({color:'#f3f1ec',roughness:.6});
// Living room: Bonsoirs Médina blackout pans, 140 x 260 cm, on eyelets, one each side of
// both windows. The rod sits just above the window head, so a 260 cm drop ends 37 cm above the floor.
for(const win of facadeWindows.slice(3)){const z=face-.22,top=WINDOW_HEAD+.10,rod=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,win.width+.30,12),rodMetal);rod.rotation.z=Math.PI/2;rod.castShadow=true;
fixture(rod,facadeWall,win.at+win.width/2,top-.04,z);
for(const end of [win.at-.15,win.at+win.width+.15]){const knob=new THREE.Mesh(new THREE.SphereGeometry(.024,12,10),rodMetal);fixture(knob,facadeWall,end,top-.04,z);}
for(const x of [win.at+.14,win.at+win.width-.14])fixture(detailedFurniture.curtain(.38,top,top-2.60,{colour:'#d8cab0'}),facadeWall,x,0,z);}
// Bedroom 1: Heytens Roma sheer, made to measure, floor length on a white track, one panel each side.
{const win=facadeWindows[0],z=face-.22,top=WINDOW_HEAD+.08,rail=new THREE.Mesh(new THREE.BoxGeometry(win.width+.30,.022,.03),track);
fixture(rail,facadeWall,win.at+win.width/2,top+.011,z);
for(const x of [win.at+.16,win.at+win.width-.16])fixture(detailedFurniture.curtain(.34,top,.015,{fold:.07,depth:.028,colour:'#e6dcc6',opacity:.82}),facadeWall,x,0,z);}
}
// Office: an oak desk top from wall to wall under the window, with the screen and laptop on
// it and a narrow drawer unit below, each a piece of its own.
piece(()=>detailedFurniture.wallDesk(X(924)-X(673)),(X(673)+X(924))/2,Z(1049)-.30,0,'desk-wall','Bureau · plateau mural');
piece(()=>detailedFurniture.proDisplay(),6.45,Z(1049)-.20,Math.PI,'display-pro','Bureau · Pro Display XDR');
piece(()=>detailedFurniture.macbook(),7.55,Z(1049)-.32,Math.PI,'macbook-pro','Bureau · MacBook Pro');
piece(()=>detailedFurniture.drawerUnit(),7.45,Z(1049)-.27,Math.PI,'drawer-unit','Bureau · caisson');
// Lights are ordinary pieces, so they can be selected and dragged like furniture. A pendant
// is built round the spot on the floor below it; a wall lamp round the foot of its wall.
function light(make,x,z,rotation,id,label){return piece(()=>{const g=new THREE.Group(),lamp=make(g);g.add(lamp);g.userData.lamp=lamp.userData.lamp;return g;},x,z,rotation,id,label);}
// Living room: the pair of Patraix linen lanterns (about 70 cm across), their undersides 2.10 m up.
for(const [i,dz] of [-.55,.55].entries())light(g=>{const lamp=detailedFurniture.lantern(4-2.38);lamp.position.y=mainH;g.userData.hang=lamp;return lamp;},12.45,6.45+dz,0,'light-patraix-'+i,'Séjour · suspension Patraix '+(i+1));
// Bedroom 1: the pair of Rania wall lamps behind the bed, one over each pillow, centred 1.50 m up.
for(const [i,dz] of [-.55,.55].entries())light(()=>{const lamp=detailedFurniture.wallLamp();lamp.position.y=1.50;return lamp;},0,Z(912)+dz,0,'light-rania-'+i,'Chambre 1 · applique Rania '+(i+1));
piece(()=>detailedFurniture.plant(1.55),11.60,8.25,0,'plant-living','Séjour · plante');
piece(()=>detailedFurniture.plant(1.2),8.15,Z(1012),0,'plant-office','Bureau · plante');
piece(()=>detailedFurniture.floorLamp(),10.95,8.1,0,'lamp-living','Séjour · lampadaire');
// A small green side table at the kitchen end of the sofa, with the white table lamp.
piece(()=>detailedFurniture.sideTableWithLamp(),8.85,5.15,0,'side-table-lamp','Séjour · table d’appoint et lampe');
// Hall wardrobe faces away from the back of the bookcase.
wardrobe([1,.5],(X(936)+X(1076))/2,Z(576)-.035-.30,Math.PI,'cupboard-entry','Entrée · PAX 150');
// Default arrangement: the second armchair is put away, and the dining set is one group.
{const spare=movableObjects.find(o=>o.userData.furniture.id==='armchair-north');spare.userData.furniture.removed=spare.userData.furniture.defaultRemoved=true;spare.visible=false;}
for(const object of movableObjects)if(object===diningTable||/^chair-(west|east)-/.test(object.userData.furniture.id))object.userData.furniture.group=object.userData.furniture.defaultGroup='dining';
// Table-top accents travel with the furniture they sit on.
const accent=(id,item,x,y,z)=>{
 const root=movableObjects.find(o=>o.userData.furniture.id===id);
 root.userData.projectorTop=y;
 item.position.set(x,y,z);root.add(item);
};
accent('dining-table',detailedFurniture.vase(),0,EXTENDING_TABLE.height,0);accent('coffee-table',detailedFurniture.books(),-.04,GLASS_COFFEE_TABLE.height,.2);
const fruitBowl=detailedFurniture.bowl();fruitBowl.position.set(kitchen.peninsula.east-.45,kitchen.top,kitchen.peninsula.z-.12);furn.add(fruitBowl);
// People give the rooms their scale. Each is a scanned person once their model has loaded;
// until then, or if it cannot be loaded (for example when the page is opened as a single
// file), the drawn figure stands in.
const people=[];
function addPerson(id,label,x,z,angle,url,options){const figure=registerFurniture(placeFurniture(buildCharacter(createCharacterMaterials()),furn,x,z,angle),id,label);figure.userData.personName=label.replace(/^Person · /,'');people.push(figure);
new GLTFLoader().load(url,gltf=>{try{const scanned=createScannedPerson(gltf,options);figure.userData.rig.root.visible=false;figure.add(scanned.object);figure.userData.scanned=scanned;
scanned.setPose(figure.userData.pose,figure.userData.seat);furnitureParts.set(id,{});figure.userData.bounds=null;if(selectedFurniture===figure)furnitureColourUI(true);play.dirty=true;shadowsDirty=true;invalidate();}catch(error){console.warn('Scanned person not used:',error.message);}},undefined,()=>{});
return figure;}
const sophia=addPerson('person','Personnage · Sophia',12.4,3.62,.62,'models/person.glb',{idleAt:4});
// Nathan stands beside the second sofa.
const nathan=addPerson('person-nathan','Personnage · Nathan',11.326164320182572,5.21145314453912,7.43505917790549,'models/person-nathan.glb',{walkMetres:2.902});
nathan.userData.seat=.40;setCharacterPose(nathan,'stand',.40);
// The person you control in Play, and whose pose the panel sets when no one is selected.
let person=sophia;
// Bathroom fittings traced from the plan: ML cupboard NW, basin SW, bath east.
// Fixed plumbing keeps existing saved movable-furniture layouts compatible.
const bathroom=new THREE.Group();bathroom.name='Salle de bains · équipements fixes';furn.add(bathroom);
const wc=new THREE.Group();wc.name='WC · équipements fixes';furn.add(wc);
// Fittings after the architect's plan and views.
const anthracite=new THREE.MeshStandardMaterial({color:'#6d7377',roughness:.32,metalness:.55}),enamel=new THREE.MeshStandardMaterial({color:'#f4f5f3',roughness:.18}),mirror=new THREE.MeshStandardMaterial({color:'#e3eaee',roughness:.18,metalness:.12,envMapIntensity:1.2}),paleLino=new THREE.MeshStandardMaterial({color:'#a9c5de',roughness:.7}),darkLino=new THREE.MeshStandardMaterial({color:'#4b2e28',roughness:.7}),vanityPly=new THREE.MeshStandardMaterial({color:'#dcc7a3',roughness:.6}),stone=new THREE.MeshStandardMaterial({color:'#eef0ef',roughness:.55,side:THREE.DoubleSide});
const lying=(mesh,axis)=>{mesh.rotation[axis]=Math.PI/2;return mesh;};
// Round vessel basin, 40 cm across and 15 cm high, standing on a counter.
function vessel(parent,x,y,z){const m=new THREE.Mesh(new THREE.LatheGeometry([[0,.006],[.17,.006],[.18,.02],[.19,.14],[.2,.15],[.205,.14],[.196,.006],[.19,0],[0,0]].map(([r,h])=>new THREE.Vector2(r,h)),40),stone);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
// White towel ladder: two rails and ten rungs, on a wall facing +z (or turned).
function towelLadder(parent,x,z,bottom,height,width,turn=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=turn;parent.add(g);for(const dx of[-width/2,width/2])box(g,dx,bottom,.05,.025,height,.025,white);for(let i=0;i<10;i++){const y=bottom+.05+i*(height-.10)/9,bar=lying(cyl(g,0,y,.05,.011,width,white),'z');bar.position.y=y;}for(const dx of[-width/2,width/2])for(const y of[bottom+.08,bottom+height-.08])lying(cyl(g,dx,y,.025,.006,.05,white),'x').position.y=y;return g;}
// A counter top: a linoleum skin over birch ply whose light edge shows.
function linoTop(parent,x0,x1,z0,z1,y,skinMaterial){box(parent,(x0+x1)/2,y-.03,(z0+z1)/2,x1-x0,.028,z1-z0,vanityPly);box(parent,(x0+x1)/2,y-.002,(z0+z1)/2,x1-x0-.004,.002,z1-z0-.004,skinMaterial);}

// ---- Bathroom (SDB): bath 70 x 160 along the kitchen wall with its taps at the north end,
// towel ladder on the north wall, ML cupboard in the north-west corner and the basin south of it.
{const r=sdbRoom,z0=r.lining+skin+.004,z1=r.south-skin-.004,bx0=r.bath,bx1=r.east-skin-.004,bxc=(bx0+bx1)/2,bzc=(z0+z1)/2,rim=.04;
box(bathroom,bxc+.012,0,bzc,bx1-bx0-.024,.56,z1-z0,enamel);
box(bathroom,bx0+.012,0,bzc,.024,.56,z1-z0,mats['sdb-blue']);
box(bathroom,bxc,.56,bzc,bx1-bx0,.025,z1-z0,enamel);box(bathroom,bxc,.571,bzc,bx1-bx0-rim*2-.06,.016,z1-z0-rim*2-.10,new THREE.MeshStandardMaterial({color:'#dfe5e8',roughness:.25}));
// Wall mixer over the head of the bath, on the north wall, with a hand shower beside it.
box(bathroom,bxc-.05,.76,z0+.035,.20,.05,.05,anthracite);for(const dx of[-.11,.11])lying(cyl(bathroom,bxc-.05+dx,.785,z0+.015,.024,.04,anthracite),'x').position.y=.785;
box(bathroom,bxc-.05,.745,z0+.09,.03,.022,.10,anthracite);box(bathroom,bxc+.17,.80,z0+.03,.03,.05,.04,anthracite);cyl(bathroom,bxc+.17,.84,z0+.045,.012,.16,anthracite);const head=lying(cyl(bathroom,bxc+.17,1.03,z0+.06,.045,.02,anthracite),'x');head.position.y=1.03;
towelLadder(bathroom,r.west+1.05,z0-.004,.75,.82,.50);
// ML cupboard: washing machine behind a full-height oak door with a round pull on its edge.
const washer=new THREE.Group();washer.name='Lave-linge';bathroom.add(washer);const mz=(r.lining+r.partition-.035)/2;
box(washer,r.west+.31,.02,mz,.60,.83,.60,white);box(washer,r.west+.612,.71,mz,.008,.10,.55,metal);
const drum=lying(cyl(washer,r.west+.613,.44,mz,.21,.012,dark),'z');drum.position.y=.44;const drumGlass=lying(cyl(washer,r.west+.616,.44,mz,.16,.014,glass),'z');drumGlass.position.y=.44;}
// The washer needs its existing clear opening. A custom leaf follows the PAX fronts.
const laundryLength=sdbRoom.partition-.035-sdbRoom.lining;
const laundryDoor=new THREE.Group();
laundryDoor.position.set(sdbRoom.ml,0,sdbRoom.lining);
laundryDoor.rotation.y=-Math.PI/2;
architecture.add(laundryDoor);
const laundryLeaf=placeFurniture(pax.make([laundryLength],paxStyle,{id:"laundry",label:"Salle de bains · façade du lave-linge",custom:true,frontOnly:true,depth:.02}),laundryDoor,laundryLength/2,0,0,Math.PI);
const laundryDoorWall={g:laundryDoor,a:[sdbRoom.ml,sdbRoom.lining],b:[sdbRoom.ml,sdbRoom.lining+laundryLength],h:boxH,lowBox:true,cutHeight:boxH};
function laundryParts(){
 laundryDoorWall.sightHeight=null;
 laundryDoorWall.parts=laundryLeaf.children.map(mesh=>{
  const height=mesh.geometry.parameters.height,bottom=mesh.position.y-height/2;
  return {mesh,height,bottom,top:bottom+height};
 });
 applyWallCut(laundryDoorWall,boxH,laundryDoorWall.cutHeight);
}
laundryParts();walls.push(laundryDoorWall);
// Basin niche, 48 cm deep and 77 cm wide: oak cabinet on an oak plinth, pale-blue top, vessel
// basin, spout and mixer on the wall, blue tiles 40 cm up on three sides, mirror and globe light.
{const r=sdbRoom,x0=r.west+.002,x1=r.west+.49,z0=r.partition+.035+.002,z1=r.south-.002,zc=(z0+z1)/2,width=z1-z0,top=.85;
// Keep the tap with the basin so removing the unit clears the entire recess.
const xc=(x0+x1)/2;
piece(()=>{
 const unit=new THREE.Group();
 box(unit,(x0+x1)/2-.02,0,zc,x1-x0-.04,.09,width,mats.joinery);box(unit,(x0+x1)/2-.01,.09,zc,x1-x0-.02,top-.03-.09,width,mats.joinery);
 for(const side of[-1,1])box(unit,x1-.008,.10,zc+side*width/4,.016,top-.03-.11,width/2-.005,mats.joinery);
 linoTop(unit,x0,x1,z0,z1,top,paleLino);
 vessel(unit,x0+.25,top,zc);
 const spout=lying(cyl(unit,x0+.09,top+.24,zc,.011,.17,anthracite),'z');spout.position.y=top+.24;cyl(unit,x0+.168,top+.19,zc,.011,.05,anthracite);
 const rose=lying(cyl(unit,x0+.012,top+.24,zc-.11,.03,.012,anthracite),'z');rose.position.y=top+.24;box(unit,x0+.03,top+.21,zc-.11,.012,.06,.012,anthracite);
 for(const part of unit.children){part.position.x-=xc;part.position.z-=zc;}
 return unit;
},xc,zc,0,'sdb-vanity','Salle de bains · meuble vasque');
tileWall('sdb','blue',[x0+.004,z0],[x0+.004,z1],top+.40);tileWall('sdb','blue-sides',[x0,z0+.004],[x1,z0+.004],top+.40);tileWall('sdb','blue-sides',[x0,z1-.004],[x1,z1-.004],top+.40);
box(bathroom,x0+.008,top+.40,zc,.008,1.0,width-.05,mirror);
const lamp=lying(cyl(bathroom,x0+.012,2.39,zc,.045,.02,anthracite),'z');lamp.position.y=2.39;const globe=new THREE.Mesh(new THREE.SphereGeometry(.075,24,16),furnitureMaterials.opal);globe.position.set(x0+.095,2.39,zc);bathroom.add(globe);bindShade(globe,"bathroom mirror");}

// ---- WC, approx. 116 cm wide: a 42 cm duct at the back, white to 1.20 m with an oak cupboard
// above, the wall-hung pan in the middle and a small hand basin on the east wall by the door.
{const x0=X(827),x1=X(936)-.035,front=.42,xc=(x0+x1)/2;
wall([x0,front-.02],[x1,front-.02],.04,4,[],null,mats.walls,false,false);
for(const [a,b] of [[x0,x0+(x1-x0)*.62],[x0+(x1-x0)*.62,x1]])box(wc,(a+b)/2,1.20,front+.0095,b-a-.004,1.60,.019,mats.joinery);
const pull=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.50,16),mats.joinery);pull.position.set(x0+(x1-x0)*.62,1.25+.75,front+.032);pull.castShadow=true;wc.add(pull);
box(wc,xc,.98,front+.004,.25,.16,.008,white);for(const dx of[-.045,.045])box(wc,xc+dx,1.0,front+.009,.075,.11,.004,new THREE.MeshStandardMaterial({color:'#e4e6e6',roughness:.3}));
const pan=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.09,0],[.13,.03],[.165,.09],[.185,.15],[.19,.17],[0,.17]].map(([r,y])=>new THREE.Vector2(r,y)),36),enamel);pan.scale.z=1.42;pan.position.set(xc,.23,front+.27);pan.castShadow=pan.receiveShadow=true;wc.add(pan);
box(wc,xc,.23,front+.06,.24,.17,.12,enamel);
const seat=cyl(wc,xc,.40,front+.27,.19,.018,enamel);seat.scale.z=1.44;const lid=cyl(wc,xc,.418,front+.265,.185,.014,enamel);lid.scale.z=1.42;
// Hand basin, 21 x 34 cm, with a tall tap.
const bz=1.64,bx=x1-.105;box(wc,bx,.74,bz,.21,.09,.34,enamel);box(wc,bx-.01,.826,bz+.02,.15,.006,.22,new THREE.MeshStandardMaterial({color:'#d9dfe1',roughness:.2}));cyl(wc,bx+.05,.83,bz-.11,.014,.16,metal);box(wc,bx+.02,.975,bz-.11,.07,.018,.018,metal);}

// ---- Shower room (SDE).
{const g=new THREE.Group();g.name='Salle d’eau · équipements fixes';furn.add(g);
addSurface('sde-upstand','Salle d’eau · dosseret de vasque',{tile:true,axis:'x',group:'Salle d’eau · carreaux de 5 × 5 cm',initial:sdbTile('tile-terracotta')});
addSurface('sde-upstand-sides','Salle d’eau · côtés du dosseret',{tile:true,axis:'z',group:'Salle d’eau · carreaux de 5 × 5 cm',initial:sdbTile('tile-terracotta')});
const S=sde.south-skin,top=.85,up=top+.30;
// Shower: a white tray raised 10 cm on a tiled kerb, 85 x 156 cm; mixer and head on the wing wall.
box(g,.4275,0,(sde.shower+S)/2,.855,.10,S-sde.shower,mats['sde-recess-228']);box(g,.4275-.01,.10,(sde.shower+S)/2,.80,.025,S-sde.shower-.04,enamel);
box(g,.4275,.111,(sde.shower+S)/2-.2,.10,.016,.10,anthracite);
const mz=sde.mid+.2775;box(g,.855-skin-.03,1.15,mz,.05,.06,.18,anthracite);cyl(g,.855-skin-.03,1.21,mz,.011,.95,anthracite);const arm=lying(cyl(g,.855-skin-.13,2.15,mz,.009,.22,anthracite),'z');arm.position.y=2.15;const rain=cyl(g,.855-skin-.24,2.12,mz,.10,.012,anthracite);
// Towel ladder on the south wall, facing the basin.
towelLadder(g,1.31,S-.004,.55,1.35,.50,Math.PI);
// Vanity, 22 cm deep along the wall and running back into the first recess under the basin,
// flush with the wall further east: door, two drawers, door; dark linoleum top.
const x0=.955+skin+.002,x1=2.59,front=sde.east-.002,wallFace=sde.mid+skin,rx0=1.49+skin,rx1=2.07-skin,rback=sde.recess+skin;
box(g,(x0+x1)/2,0,(wallFace+front)/2-.02,x1-x0,.09,front-wallFace-.04,mats.joinery);box(g,(x0+x1)/2,.09,(wallFace+front)/2-.008,x1-x0,top-.03-.09,front-wallFace-.016,mats.joinery);
const unit=[[x0,1.49],[1.49,2.07],[2.07,x1]];for(const [i,[a,b]] of unit.entries())for(const [y0,y1] of i===1?[[.10,.46],[.464,top-.03]]:[[.10,top-.03]]){box(g,(a+b)/2,y0,front-.008,b-a-.004,y1-y0-.002,.016,mats.joinery);if(i===1)box(g,(a+b)/2,y1-.035,front+.001,b-a-.14,.014,.004,dark);}
linoTop(g,x0,x1,wallFace,front,top,darkLino);linoTop(g,rx0,rx1,rback,wallFace+.01,top,darkLino);
// Terracotta tiles 30 cm up behind the counter, round the recess.
tileWall('sde','upstand',[x0,wallFace+.003],[rx0,wallFace+.003],up);tileWall('sde','upstand',[rx1,wallFace+.003],[x1,wallFace+.003],up);tileWall('sde','upstand',[rx0,rback+.003],[rx1,rback+.003],up);
tileWall('sde','upstand-sides',[rx0+.003,rback],[rx0+.003,wallFace],up);tileWall('sde','upstand-sides',[rx1-.003,rback],[rx1-.003,wallFace],up);
const bx=(rx0+rx1)/2,bz=wallFace-.02;vessel(g,bx,top,bz);
const spout=lying(cyl(g,bx,top+.24,rback+.085,.011,.17,anthracite),'x');spout.position.y=top+.24;cyl(g,bx,top+.19,rback+.165,.011,.05,anthracite);
const rose=lying(cyl(g,bx+.16,top+.24,rback+.008,.03,.012,anthracite),'x');rose.position.y=top+.24;
box(g,bx,up,rback+.008,rx1-rx0-.03,.95,.008,mirror);bindShade(box(g,bx,2.16,rback+.07,rx1-rx0-.02,.06,.13,furnitureMaterials.opal),'shower mirror');
// The 44 cm tiled recess cannot accept a 50 cm frame.
placeFurniture(pax.make([.436],paxStyle,{id:"recess",label:"Salle d’eau · niche étroite",depth:sde.east-sde.recess-.005,custom:true}),g,2.81,(sde.recess+sde.east)/2,0);}
// Bedroom 1: an oak ledge at 100 cm along the wall behind the bed, up to the wardrobe.
{const z0=sde.south+.77,z1=Z(1049);wall([.10,z0],[.10,z1],.20,.97,[],null,mats.walls,false,true);box(furn,.10,.97,(z0+z1)/2,.20,.03,z1-z0,mats.joinery);}
// Radiators follow the long exterior walls.
for(const [x,z,len,rot]of[[.95,Z(1043),1.5,0],[(X(676)+X(786))/2,Z(1043),1.15,0],[9.4,Z(1043),1.35,0],[13.75,Z(960),.8,Math.PI/2]]){const g=new THREE.Group();furn.add(g);g.position.set(x,0,z);g.rotation.y=rot;for(let i=0;i<len/.075;i++)box(g,-len/2+i*.075,.14,0,.05,.55,.13,white)}
label('Chambre 1','11,16 m²',new THREE.Vector3(1.47,.2,7.8));label('Chambre 2','9,64 m²',new THREE.Vector3(4.25,.2,7.8));label('Bureau','10,21 m²',new THREE.Vector3(7.15,.2,7.7));label('Séjour','26,48 m² · 3,88 m sous solives',new THREE.Vector3(11.05,.2,6.3));label('Cuisine','12,43 m² · 3,88 m sous solives',new THREE.Vector3(12.15,.2,2.8));label('Entrée + SDB','2,38 / 2,48 m',new THREE.Vector3(9.6,2.64,1.6));label('Salle d’eau','6,35 m²',new THREE.Vector3(3.1,.2,4.35));


const contactShadows=createContactShadows(scene);
const pipeline=createPipeline({renderer,scene,overlay,roots:[architecture,furn,roof,joists,beam,boxRoof],windows:
[...facadeWindows,kitchenWindow].map(w=>({
 x:w===kitchenWindow?14:w.at+w.width/2,z:w===kitchenWindow?w.at+w.width/2:Z(1049),
 y:w.sill+w.height/2,area:w.width*w.height
}))});
// Local viewing preferences: the moment shown (live, or a chosen date and time in Lyon),
// the bearing of the window façade and the rendering quality.
const view={live:true,...localTime(Date.now()),bearing:SITE.facadeBearing,quality:touchFirst?'standard':'high'};
try{const saved=JSON.parse(localStorage.getItem('ivry-view-v2'));if(saved){if(saved.live===false&&isDate(saved.date)&&Number.isFinite(saved.minutes)){view.live=false;view.date=saved.date;view.minutes=Math.max(0,Math.min(1439,Math.round(saved.minutes)));}if(Number.isFinite(saved.bearing))view.bearing=((saved.bearing%360)+360)%360;if(['high','standard'].includes(saved.quality))view.quality=saved.quality;}}catch{}
if(['high','standard'].includes(query.get('quality')))view.quality=query.get('quality');
// ?date=2026-06-21&time=15:30 (or the older ?hour=15.5) pins the moment, e.g. in a shared link.
const pinnedTime=/^(\d{1,2}):(\d{2})$/.exec(query.get('time')||''),pinnedHour=Number(query.get('hour'));
if(isDate(query.get('date'))){view.live=false;view.date=query.get('date');}
if(pinnedTime){view.live=false;view.minutes=Math.min(1439,Number(pinnedTime[1])*60+Number(pinnedTime[2]));}else if(query.get('hour')&&Number.isFinite(pinnedHour)){view.live=false;view.minutes=Math.max(0,Math.min(1439,Math.round(pinnedHour*60)));}
function saveView(){try{localStorage.setItem('ivry-view-v2',JSON.stringify(view));}catch{}}
let joystick=null,daylight=null,dragMoves=true;
// The sun stands where it really is over the building at that moment.
function applyDaylight(){
if(view.live)Object.assign(view,localTime(Date.now()));
const sun=sunPosition(toInstant(view.date,view.minutes),SITE.latitude,SITE.longitude),light=daylight=daylightFor(sun,view.bearing);pipeline.setDaylight(light);
lighting.setAuto(light.lamps);
refreshLighting();
const times=sunTimes(view.date,SITE.latitude,SITE.longitude),clock=formatTime(view.minutes),polar=times.sunrise===null||times.sunset===null;
const moments={morning:polar?540:times.sunrise+90,midday:times.noon,golden:polar?1140:times.sunset-70,evening:polar?1290:Math.min(1439,times.sunset+50)};
$('day-hour').value=view.minutes/60;$('day-hour-value').value=clock;$('day-date').value=view.date;$('light-label').textContent=view.live?'Maintenant · '+clock:clock;$('day-now').classList.toggle('active',view.live);
document.querySelectorAll('#day-presets [data-moment]').forEach(b=>{b.dataset.minutes=Math.round(moments[b.dataset.moment]);b.classList.toggle('active',!view.live&&Math.abs(moments[b.dataset.moment]-view.minutes)<8);});
document.querySelectorAll('#day-seasons [data-day]').forEach(b=>b.classList.toggle('active',view.date.slice(5)===b.dataset.day));
$('sun-info').textContent=(polar?'':'Lever '+formatTime(times.sunrise)+' · coucher '+formatTime(times.sunset)+' · ')+(light.sunHeight>0?'soleil à '+Math.round(light.sunHeight)+'° vers le '+compassPoint(sun.azimuth*180/Math.PI).replaceAll('W','O'):'soleil sous l’horizon');
$('facade-bearing').value=view.bearing;$('facade-bearing-value').value=Math.round(view.bearing)+'° · '+compassPoint(view.bearing).replaceAll('W','O');
joystick?.setRotation(Math.PI-view.bearing*Math.PI/180);invalidate();
}
setInterval(()=>{if(view.live&&!document.hidden)applyDaylight();},60000);document.addEventListener('visibilitychange',()=>{if(view.live&&!document.hidden)applyDaylight();});

let activeView='overview',transition=null,spin=null;
// Floor centre, width, depth, camera bearing and elevation in degrees.
const rooms=[
 ['living','Séjour',[11.23,5.75,5.25,5.9,22,57]],
 ['dining','Table à manger',[9.6,6.9,3.55,3.55,48,54]],
 ['kitchen','Cuisine',[12.36,1.58,3.55,3.16,-21,56]],
 ['entry','Entrée',[9.48,2.77,3.55,1.96,12,65]],
 ['hall','Couloir',[6.65,4.23,4.75,1.45,-8,69]],
 ['office','Bureau',[7.19,6.81,2.68,3.7,-19,59]],
 ['bedroom-1','Chambre 1',[1.46,6.8,2.92,3.75,18,59]],
 ['bedroom-2','Chambre 2',[4.38,6.8,2.74,3.75,-17,59]],
 ['bathroom','Salle de bains',[9.82,.91,2.14,1.82,-14,65]],
 ['shower','Salle d’eau',[2.26,3.98,4.55,1.85,8,66]],
 ['wc','WC',[8.07,.91,1.17,1.82,5,69]]
];
const roomViews=new Map(rooms.map(([id,,bounds])=>['room-'+id,bounds]));
function frameRoom(name,aspect){
 const bounds=[...roomViews.get(name)];
 if(name==='room-dining'&&!diningTable.userData.furniture.removed){
  bounds[0]=diningTable.position.x;bounds[1]=diningTable.position.z;
 }
 const rect=wrap.getBoundingClientRect();
 return roomPose(bounds,aspect??(rect.width/Math.max(1,rect.height)));
}
const presets={bathroom:{p:[7.0,7.8,5.2],t:[9.45,.6,1.15]},overview:{p:[19,16,21],t:[7,0,4.2]},living:{p:[20,12,17],t:[11.1,1,4.3]},inside:{p:[11.15,1.65,8.1],t:[11.4,1.8,.7]},skyline:{p:[8.84,1.62,8.48],t:[10.48,1.62,10.48]},plan:{p:[7,24,4.34],t:[7,0,4.3]}};
for(const [id,name] of rooms){const item=document.createElement('button');item.className='menu-item';item.dataset.view='room-'+id;const text=document.createElement('span');text.textContent=name;item.append(text);$('room-list').append(item);}
const viewFit=()=>{const rect=wrap.getBoundingClientRect();return Math.max(1,1.25/(rect.width/Math.max(1,rect.height)));};
// A preset's camera position and target, pulled back on narrow screens so the model fits.
function presetPose(name){if(roomViews.has(name))return frameRoom(name);const source=presets[name],fit=name==='inside'||name==='plan'||name==='skyline'?1:viewFit();return {p:source.p.map((v,i)=>source.t[i]+(v-source.t[i])*fit),t:[...source.t]};}
function markView(name){
 const plan=name==='plan';

 controls.enableRotate=!plan;
 if(plan){
   controls.mouseButtons.MIDDLE=controls.mouseButtons.LEFT=controls.mouseButtons.RIGHT=THREE.MOUSE.PAN;
   controls.touches.ONE=THREE.TOUCH.PAN;
   controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
 }else setDragTool(dragMoves,false);
 document.body.classList.toggle('plan-view',plan);
 $('views-button').classList.toggle('active',!plan&&name!=='play');
 document.querySelectorAll('[data-view]').forEach(button=>{
   const active=button.dataset.view===name;
   button.classList.toggle('active',active);
   if(button.dataset.view==='plan'||roomViews.has(button.dataset.view))button.setAttribute('aria-pressed',String(active));
 });
}
let inspectRestore=null;
function setView(name,instant=false){if(walkthrough?.active)walkthrough.exit(false);if(play.active)stopPlay(false);if(inspectRestore&&name!=='bathroom'){const [wallMode,ceilingMode]=inspectRestore;inspectRestore=null;choose('wall-mode',wallMode);choose('ceiling-mode',ceilingMode);}const previous=camera;camera=name==='plan'?orthographic:perspective;if(camera!==previous){camera.position.copy(previous.position);controls.object=camera;}activeView=name;spin=null;$('viewport').classList.toggle('interior',name==='inside');controls.maxPolarAngle=Math.PI*(name==='skyline' ? .55 : .49);
if(camera.isPerspectiveCamera)camera.fov=name==='skyline'?15:name==='inside'?62:40;camera.zoom=1;camera.updateProjectionMatrix();const p=presetPose(name);markView(name);if(instant){camera.position.fromArray(p.p);controls.target.fromArray(p.t);controls.update()}else transition={from:camera.position.clone(),to:new THREE.Vector3(...p.p),ft:controls.target.clone(),tt:new THREE.Vector3(...p.t),start:performance.now()};invalidate(false);}
setView('overview',true);controls.addEventListener('start',()=>{transition=null;spin=null;});
document.addEventListener('click',event=>{const item=event.target.closest('[data-view]');if(item){setView(item.dataset.view);closeMenus();}const label=event.target.closest('.room-label[data-room]');if(label)setView('room-'+label.dataset.room);});
// Keep the orbit centre over the apartment so panning can never lose the model.
const orbitBounds=new THREE.Box3(new THREE.Vector3(-1,0,-1),new THREE.Vector3(15.5,3,11));
function keepTargetInside(){const shift=controls.target.clone().clamp(orbitBounds.min,orbitBounds.max).sub(controls.target);if(shift.lengthSq()){controls.target.add(shift);camera.position.add(shift);}}

// Picking. Hidden, ghosted, see-through and cut-away geometry never counts as a hit.
let grouping=false,groupPose=null,groupCounter=0;
let selectedFurniture=null,furnitureDrag=null,rotationGesture=false,hoveredFurniture=null;
const layoutHistory=[],pickRay=new THREE.Raycaster(),pointerNDC=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function rayFromPointer(event){const rect=renderer.domElement.getBoundingClientRect();pointerNDC.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);pickRay.setFromCamera(pointerNDC,camera);}
function effectivelyVisible(object){for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;}
function solidHit(hit){const material=Array.isArray(hit.object.material)?hit.object.material[hit.face?.materialIndex??0]:hit.object.material;return effectivelyVisible(hit.object)&&!(material.transparent&&material.opacity<.5&&!hit.object.userData.solidPick);}
function pickFurniture(event){if(!furn.visible)return null;scene.updateMatrixWorld(true);rayFromPointer(event);const hit=pickRay.intersectObjects(movableObjects,true).find(solidHit);if(!hit)return null;const blocker=pickRay.intersectObjects([architecture,roof,boxRoof,joists,beam],true).find(solidHit);if(blocker&&blocker.distance<hit.distance-.025)return null;let root=hit.object;while(root&&!root.userData.furniture)root=root.parent;return root?{object:root,point:hit.point}:null;}
function surfaceAt(event){scene.updateMatrixWorld(true);rayFromPointer(event);const hit=pickRay.intersectObjects([architecture,furn,roof,boxRoof,joists,beam],true).find(solidHit);if(!hit)return null;const material=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material,picked=material?.userData.surfaceKey,key=surfaceAliases[picked]||picked;return key?{key,point:hit.point.clone()}:null;}
// Double-click/double-tap flies the orbit centre to that point and moves closer.
function focusAt(event){if(roaming())return;scene.updateMatrixWorld(true);rayFromPointer(event);const hit=pickRay.intersectObjects([architecture,furn],true).find(solidHit);const point=hit?hit.point.clone():pickRay.ray.intersectPlane(floorPlane,new THREE.Vector3());if(!point)return;flyTo(point);}
function flyTo(point,closer=.55,nearest=3.5){point.clamp(orbitBounds.min,orbitBounds.max);point.y=Math.min(point.y,1.2);const offset=camera.position.clone().sub(controls.target);if(camera.isPerspectiveCamera){const distance=offset.length();offset.setLength(Math.min(distance,Math.max(distance*closer,nearest)));}else{camera.zoom=Math.min(8,camera.zoom*1.5);camera.updateProjectionMatrix();}spin=null;transition={from:camera.position.clone(),to:point.clone().add(offset),ft:controls.target.clone(),tt:point,start:performance.now()};invalidate(false);}

// Move in camera space. Use the visible height as the unit so zooming in
// automatically slows the camera for precise positioning.
const cameraKeys=new Set();
const cameraBindings=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e','shift']);
function clearCameraKeys(){cameraKeys.clear();}
window.addEventListener('blur',clearCameraKeys);
document.addEventListener('visibilitychange',clearCameraKeys);
window.addEventListener('keyup',event=>cameraKeys.delete(event.key.toLowerCase()));
function cameraAvailable(){
 return controls.enabled&&!intro&&!roaming()&&!filming&&!furnitureDrag&&
  !document.querySelector('dialog[open]')&&!document.activeElement?.closest('input,select,textarea,[contenteditable],.joystick');
}
window.addEventListener('keydown',function cameraKeyDown(event){
 if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||!cameraAvailable())return;
 const key=event.key.toLowerCase();
 if(key==='f'&&selectedFurniture&&!event.repeat){
  const center=localBounds(selectedFurniture).getCenter(new THREE.Vector3());
  flyTo(selectedFurniture.localToWorld(center));return;
 }
 if(!cameraBindings.has(key)||(selectedFurniture&&key.startsWith('arrow')))return;
 if(key!=='shift')event.preventDefault();
 cameraKeys.add(key);
});
function stepCamera(dt){
 if(!cameraKeys.size)return;
 if(!cameraAvailable()){clearCameraKeys();return;}
 const offset=camera.position.clone().sub(controls.target);
 const height=camera.isOrthographicCamera?(camera.top-camera.bottom)/camera.zoom:
  2*offset.length()*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
 const {x,z,yaw}=cameraMotion(cameraKeys,Math.atan2(offset.x,offset.z),height,dt,activeView==='plan');
 if(!x&&!z&&!yaw)return;
 transition=null;spin=null;
 controls.target.x+=x;controls.target.z+=z;
 camera.position.copy(controls.target).add(offset.applyAxisAngle(camera.up,yaw));
}
function segmentCross(a,b,c,d){const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;}
// Walls ease to their cutaway height and ceilings come and go with the camera height.
// Returns true while something is still changing so the frame loop keeps drawing.
// Joinery round the box stands 10 cm above its ceiling, hiding the edge of the slab.
function wallHeight(w){
 if(w.capped)return joineryHeight();
 if(w.lowBox){
  if(Math.min(w.a[1],w.b[1])>=Z(435)&&Math.max(w.a[1],w.b[1])>Z(435))return joineryHeight();
  return boxH;
 }
 // Fixed returns, niches and tile bands never grow with the shell.
 if(w.h!==4)return w.h;
 const officeBoundary=w.a[0]===X(927.5)&&w.b[0]===X(927.5);
 if(!w.out&&!officeBoundary&&Math.max(w.a[0],w.b[0])<=X(936))return plasterHeight();
 return mainH;
}
let aboveRooms=false;
function updateCutaway(dt){let changed=false,mode=roaming()?'full':$('wall-mode').value;
// During the introduction the apartment stays closed until the building has been lifted away.
const staged=intro?.stage,snap=staged&&staged.approach<.3;if(staged)mode=staged.clear<.6?'full':'auto';
aboveRooms=camera.position.y>mainH+(aboveRooms ? .05 : .45);
const roomCut=roomViews.has(activeView)&&!roaming()&&!staged&&camera.position.y>2.65;
if(!play.active){
 for(const door of doorLeaves){
  const show=editingTab('materials')||!roomCut||mode==='full'||
   (mode==='auto'&&!roomForeground(camera.position,controls.target,...door.userData.opening));
  if(door.visible!==show){door.visible=show;changed=true;}
 }
}
const elevated=aboveRooms;const cam2=[camera.position.x,camera.position.z],tar2=[controls.target.x,controls.target.z];
for(const w of walls){let scale=1;const h=wallHeight(w);if(play.active)scale=play.occluders?.has(w)?.035:1;else if(mode==='off')scale=w.isFurniture?1:.001;else if(mode==='low')scale=.035;else if(mode==='auto'){const mx=(w.a[0]+w.b[0])/2,mz=(w.a[1]+w.b[1])/2;const front=w.front=w.out&&((camera.position.x-mx)*w.out[0]+(camera.position.z-mz)*w.out[1]>(w.front ? .1 : .55));
let obstruct=false;
if(camera.position.y<h+2&&segmentCross(cam2,tar2,w.a,w.b)){
 // A clear view through a doorway should leave the surrounding wall standing.
 if(w.sightHeight!==h||w.isFurniture){
  w.sightBoxes=wallSightBoxes(w,h);
  w.sightHeight=h;
 }
 obstruct=sightLevel(w.sightBoxes,camera.position,controls.target,controls.target)>0;
}
if(elevated&&!w.out&&!w.lowBox)scale=.29;if((front&&elevated)||obstruct)scale=.035;if(activeView==='plan'&&elevated)scale=.035;
if(roomCut)scale=(obstruct||roomForeground(camera.position,controls.target,w.a,w.b)) ? .035 : 1;}
// Keep a lit projection surface upright while viewing its front.
if(mode==='auto'&&activeView!=='plan'&&furn.visible&&projections.size){
 for(const [root,screen] of projections){
  if(screen.parent!==w.g)continue;
  const hit=projectorTarget(root);
  if(hit?.wall===w&&w.g.worldToLocal(camera.position.clone()).z*hit.side>0)scale=1;
 }
}
const target=scale*h;if(w.cutHeight!==target||w.shownHeight!==h){const rate=target<w.cutHeight?(play.active?24:12):7;
w.cutHeight+=(target-w.cutHeight)*(1-Math.exp(-rate*dt));if(snap||(play.active&&play.pov)||Math.abs(target-w.cutHeight)<.003)w.cutHeight=target;w.shownHeight=h;applyWallCut(w,h,w.cutHeight);changed=true;}
const visible=w.isFurniture||mode!=='off';if(w.g.visible!==visible){w.g.visible=visible;changed=true;}}
for(const {object,wall} of wallFixtures){const show=wall.g.visible&&wall.cutHeight>1.6;if(object.visible!==show){object.visible=show;changed=true;}}
const cm=staged?(staged.clear<.7?'full':'auto'):roaming()?'full':$('ceiling-mode').value,y=camera.position.y,underBox=ceilingAt(camera.position.x,camera.position.z)<=boxH;
const roomOpen=roomCut&&cm==='auto';
const showRoof=cm==='full'||(cm==='auto'&&y<(camera.position.x<X(931)?plasterHeight():mainH-.12)),showJoists=cm==='full'||cm==='structure'||(cm==='auto'&&y<mainH),showBeam=cm!=='off'&&activeView!=='plan';
let showBox=cm==='full'||(cm==='auto'&&(y>boxH+.25||underBox));if(cm==='structure'||(activeView==='plan'&&cm==='auto'))showBox=false;
if(roomOpen)showBox=false;
for(const [group,show] of [[roof,showRoof&&!roomOpen],[boxRoof,showBox],[joists,showJoists&&!roomOpen],[beam,showBeam&&!roomOpen],[lamps,showJoists&&!roomOpen&&cm!=='off']])if(group.visible!==show){group.visible=show;changed=true;}
return changed;
}
function showLabels(){const r=wrap.getBoundingClientRect(),walking=roaming();for(const a of [...roomLabels,...dimensionLabels]){const isDim=dimensionLabels.includes(a);const show=!intro&&(isDim?$('dimensions').checked:($('room-labels').checked&&!walking&&camera.position.y>4.5));const p=a.pos.clone().project(camera);a.el.style.display=show&&p.z<1&&p.z>-1?'block':'none';a.el.style.left=(p.x*.5+.5)*r.width+'px';a.el.style.top=(-p.y*.5+.5)*r.height+'px';}}
function resize(){const r=wrap.getBoundingClientRect();if(r.width<2||r.height<2)return;
 // Refit on rotation or panel resize only while still at the selected preset.
 if(roomViews.has(activeView)&&camera===perspective&&!roaming()){
  const old=frameRoom(activeView,perspective.aspect);
  const lens=transition?.to||camera.position,aim=transition?.tt||controls.target;
  if(lens.distanceTo(new THREE.Vector3(...old.p))<.001&&aim.distanceTo(new THREE.Vector3(...old.t))<.001){
   lens.fromArray(frameRoom(activeView).p);
   if(!transition)camera.lookAt(aim);
  }
 }
 perspective.aspect=r.width/r.height;perspective.updateProjectionMatrix();const planHalfHeight=Math.max(6.7,8/(r.width/r.height));orthographic.left=-planHalfHeight*r.width/r.height;orthographic.right=planHalfHeight*r.width/r.height;orthographic.top=planHalfHeight;orthographic.bottom=-planHalfHeight;orthographic.updateProjectionMatrix();pipeline.setSize(r.width,r.height,Math.min(devicePixelRatio,view.quality==='high'?2:1.5));invalidate(false);}
new ResizeObserver(resize).observe(wrap);pipeline.setQuality(view.quality);resize();

// The loop runs every frame but only draws when the picture can have changed: camera
// motion, easing walls, edits, or the settle pass that restores full quality.
const cameraState=new Float64Array(9);let lastFrame=performance.now(),lastDrawn=0,lastChange=0,settled=false,occlusionWhileMoving=true,slowFrames=0;
function cameraMoved(){const c=camera,next=[c.position.x,c.position.y,c.position.z,c.quaternion.x,c.quaternion.y,c.quaternion.z,c.quaternion.w,c.zoom,c.fov||0];let moved=false;for(let i=0;i<9;i++){if(Math.abs(next[i]-cameraState[i])>1e-6)moved=true;cameraState[i]=next[i];}return moved;}
function drawNow(full=true){updateProjections();windowView();contactShadows(movableObjects,people,localBounds);showLabels();updateHandles();drawTape();const distance=roaming()?4:camera.position.distanceTo(controls.target);pipeline.render(camera,{ao:full||occlusionWhileMoving,shadows:shadowsDirty,reach:THREE.MathUtils.clamp(distance*.035,.26,.75)});shadowsDirty=false;lastDrawn=performance.now();}
let filming=false;
function frame(t){requestAnimationFrame(frame);if(filming)return;const dt=Math.min(.1,(t-lastFrame)/1000);lastFrame=t;
if(transition){let p=THREE.MathUtils.clamp((t-transition.start)/550,0,1);p=1-Math.pow(1-p,3);camera.position.lerpVectors(transition.from,transition.to,p);controls.target.lerpVectors(transition.ft,transition.tt,p);if(p>=1)transition=null}
if(spin){let p=THREE.MathUtils.clamp((t-spin.start)/(spin.duration||520),0,1);p=p*p*(3-2*p);const next=new THREE.Vector3().setFromSphericalCoords(spin.radius,spin.phi0+(spin.phi1-spin.phi0)*p,spin.theta0+(spin.theta1-spin.theta0)*p);camera.position.copy(controls.target).add(next);if(p>=1)spin=null;}
if(intro)stepIntro(t);
const steering=joystick.update(dt,camera.quaternion);
stepAnimations(dt);if(walkthrough?.active)walkthrough.update(t);else if(play.active)stepPlay(dt,t/1000);else if(!intro){stepCamera(dt);controls.update();keepTargetInside();}
const easing=updateCutaway(dt);if(easing)shadowsDirty=true;
const relight=lightingPending;lightingPending=false;
if(cameraMoved()||easing||steering||renderFrames>0||transition||spin||furnitureDrag||intro||play.active){
if(renderFrames>0)renderFrames--;
// Sustained slow frames: first skip occlusion while moving, then fall back to fast rendering.
if(t-lastChange<120){slowFrames=dt>.05?slowFrames+1:Math.max(0,slowFrames-1);if(slowFrames>20&&occlusionWhileMoving){occlusionWhileMoving=false;slowFrames=0;}else if(slowFrames>90&&view.quality==='high'&&!query.get('quality')){slowFrames=0;setQuality('standard');toast('Rendu rapide activé pour préserver la fluidité');}}
drawNow(relight);lastChange=t;settled=false;
}else if(relight){
 // A stationary switch needs one full-quality frame, without a settle pass.
 drawNow(true);settled=true;
}else if(!settled&&t-lastChange>160){drawNow(true);settled=true;}
else if(t-lastDrawn>1000)drawNow(true);
}
function toast(msg){$('toast').textContent=msg;$('toast').style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.opacity=0,2800)}
function persist(){queueDesignSave();try{localStorage.setItem('ivry-finishes-v1',JSON.stringify(state))}catch{toast('Browser storage unavailable; finishes remain for this visit.')}}
for(const type of ['pointerdown','pointerup','keydown','keyup','input','change','click'])document.addEventListener(type,event=>{
 if(event.target.closest?.('#electrical,#play-action'))return;
 if(play.active&&event.code==='KeyE')return;
 // Camera motion and actual edits already schedule frames. Avoid rebuilding
 // the sun shadow map for each pointer event of a switch click.
 if(event.target===renderer.domElement&&(play.active||document.body.classList.contains('panel-hidden')))return;
 invalidate();
},{capture:true,passive:true});

// ---------- Surfaces: click a wall or floor, then choose its finish.
const overlayMaterial=new THREE.MeshBasicMaterial({color:0x13a6d5,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false});
let currentSurface='floor',surfaceAnchor=null,focusedSurface=null;
function updateSurfaceSelection(){
for(const mesh of surfaceOverlays){mesh.removeFromParent();mesh.geometry.dispose();}surfaceOverlays.length=0;
const meshes=[];architecture.traverse(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
for(const mesh of meshes){const geometry=selectionGeometry(mesh,selectedSurfaces);if(!geometry)continue;const overlayMesh=new THREE.Mesh(geometry,[overlayMaterial]);overlayMesh.userData.selectionOverlay=true;overlayMesh.userData.noAO=true;overlayMesh.raycast=()=>{};overlayMesh.renderOrder=20;mesh.add(overlayMesh);surfaceOverlays.push(overlayMesh);}
$('surface-selection').hidden=!selectedSurfaces.size;$('selection-count').textContent=selectedSurfaces.size+' surface'+(selectedSurfaces.size===1?'':'s')+' sélectionné';
$('selection-list').textContent=[...selectedSurfaces].map(key=>surfaceMeta[key].label).join(' · ');
if(selectedSurfaces.size)focusedSurface=null;else if(!focusedSurface)surfaceAnchor=null;syncSurfaceBar();invalidate(false);
}
function selectSurface(key,additive=false){const next=nextSurfaceSelection(selectedSurfaces,key,additive);selectedSurfaces.clear();for(const id of next)selectedSurfaces.add(id);if(selectedSurfaces.size)currentSurface=[...selectedSurfaces].at(-1);else currentSurface=key;updateSurfaceSelection();surfaceUI();}
function selectWallGroup(key,additive=false){const group=wallGroups[key],keys=Object.keys(wallGroups).filter(k=>wallGroups[k]===group&&surfaceMeta[k]);
const all=keys.every(k=>selectedSurfaces.has(k));if(!additive)selectedSurfaces.clear();for(const k of keys)if(additive&&all)selectedSurfaces.delete(k);else selectedSurfaces.add(k);focusedSurface=null;currentSurface=key;updateSurfaceSelection();surfaceUI();}
function clearSurfaceSelection(){if(!selectedSurfaces.size&&!focusedSurface)return;selectedSurfaces.clear();focusedSurface=null;updateSurfaceSelection();}
// The floor, joinery, worktops and ceilings are single finishes: clicking one opens it.
function focusSurface(key){selectedSurfaces.clear();focusedSurface=key;currentSurface=key;updateSurfaceSelection();surfaceUI();}
function surfaceTargets(){
 const keys=selectedSurfaces.size?[...selectedSurfaces]:[currentSurface];
 return paintTargets(keys,wallGroups);
}

function currentColour(){const key=currentSurface,s=state[key];return s.tint==='#ffffff'?catalog.find(f=>f.id===s.finish).color:s.tint;}
function saveRecentColour(colour){recentColours=rememberColour(recentColours,colour);try{localStorage.setItem('ivry-recent-colours-v1',JSON.stringify(recentColours));}catch{}renderRecentColours();}
function swatchButton(colour,label,apply){const b=document.createElement('button');b.className='recent-colour';b.style.setProperty('--colour',colour);b.title=label;b.setAttribute('aria-label',label);b.onclick=apply;return b;}
function renderRecentColours(){
$('recent-colours').replaceChildren();$('furniture-recent-colours').replaceChildren();$('recent-empty').hidden=recentColours.length>0;
recentColours.forEach((colour,index)=>{$('recent-colours').append(swatchButton(colour,(index===0?'Dernière couleur · ':'Appliquer la couleur enregistrée ')+colour,()=>chooseBrush(colour)));$('furniture-recent-colours').append(swatchButton(colour,'Appliquer la couleur du meuble '+colour,()=>setFurnitureColour(colour)));});
syncSurfaceBar();
}

$('save-colour').onclick=()=>{saveRecentColour(brush?.colour||currentColour());persist();toast('Couleur ajoutée à votre palette');};
$('clear-surfaces').onclick=()=>{clearSurfaceSelection();surfaceUI();};
addSurface('corridor-doors','Couloir · portes',{parent:'walls',initial:{finish:'corridor-red',tint:'#ffffff',roughness:.7,scale:1}});
addSurface('bath-door','Entrée · porte de la salle de bains',{initial:{finish:'paint',tint:'#ffffff',roughness:.7,scale:1}});
wallGroups['bath-door']='Porte de la salle de bains';
addSurface('hall-front','Entrée · porte principale',{initial:{finish:'paint',tint:'#993c24',roughness:.32,scale:1}});
wallGroups['corridor-doors']=wallGroups['hall-front']='Hall';
const surfaceNames={floor:'Parquet',joinery:'Menuiseries',beams:'Solives',mainbeam:'Poutre principale',countertop:'Plans de travail',stone:'Sol de la cuisine',ceiling:'Plafonds'};
function surfaceName(key){const label=wallGroups[key]||surfaceMeta[key]?.label||surfaceNames[key]||key;
 return wallLabel(label);}
function surfaceUI(){
 const active=selectedSurfaces.size||focusedSurface;
 const s=state[currentSurface];
 $('finish-options').hidden=!active;
 $('save-colour').hidden=!active&&!brush?.colour;
 $('remove-texture').hidden=!customTextures[currentSurface];
 $('roughness').value=s.roughness;
 $('roughness-value').value=Math.round(s.roughness*100)+'%';
 $('texture-scale').value=s.scale;
 $('scale-value').value=s.scale+'×';
 $('repeat-controls').hidden=surfaceTargets().some(k=>surfaceMeta[k]?.tile);
 $('paint-tip').textContent=brush?brush.name+' · Touchez une surface pour appliquer':active?
  surfaceName(currentSurface)+' · Choisissez une finition':'Choisissez une finition puis touchez une surface, ou sélectionnez d’abord une surface.';
 syncSurfaceBar();
}
for(const [id,field] of [['roughness','roughness'],['texture-scale','scale']]){
 $(id).oninput=()=>{
  for(const key of surfaceTargets()){state[key][field]=Number($(id).value);applyMaterial(key);}
  persist();surfaceUI();
 };
}
$('texture').onchange=async()=>{
 const file=$('texture').files[0];if(!file)return;
 $('texture').value='';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){toast('Choisissez une image JPG, PNG ou WebP.');return;}
 try{
  const img=await createImageBitmap(file);
  const c=document.createElement('canvas'),scale=Math.min(1,1024/Math.max(img.width,img.height));
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
  if(!editingTab('materials'))return;
  const tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  tex.userData.exportData=c.toDataURL('image/webp',.86);
  chooseBrush({image:tex,name:file.name});
 }catch{toast('Image illisible. Essayez un autre fichier.');}
};
$('remove-texture').onclick=()=>{
 const keys=surfaceTargets();rememberPaint(keys);
 for(const key of keys){delete customTextures[key];applyMaterial(key);}
 persist();surfaceUI();
};
$('reset').onclick=()=>{if(!confirm('Rétablir les couleurs d’origine des murs, sols et meubles ? Les meubles resteront en place.'))return;paintHistory.length=0;$('undo-paint').disabled=true;state=structuredClone(defaults);furnitureColours=structuredClone(homeColours);for(const parts of furnitureParts.values())applyFurnitureColours(parts);for(const key in state){delete customTextures[key];applyMaterial(key)}persist();surfaceUI();furnitureColourUI();toast('Palette d’origine rétablie')};
// Quick colours float beside the selected surfaces.
let brush=null;
const paintHistory=[];
const shades=['#f8f6ef','#ebe5d6','#d6c9b4','#b49c82','#795c48',
 '#e3eadc','#bbc8aa','#929e83','#527566','#304c40',
 '#dde8ed','#a6c5cc','#7897aa','#425d75','#293b52',
 '#f2d4be','#e4aa80','#bc7558','#a14e42','#792f35',
 '#e6e5e3','#c5c6c2','#92958f','#565d5c','#272b2c'];
function chooseBrush(value){
 const targets=selectedSurfaces.size||focusedSurface?surfaceTargets():null;
 endTool();clearSurfaceSelection();
 brush=typeof value==='string'?{colour:value,name:value.toUpperCase()}:value;
 $('brush-stop').hidden=!brush;
 if(brush?.colour)$('brush-colour').value=brush.colour;
 for(const b of $('paint-palette').children)b.setAttribute('aria-pressed',String(b.dataset.colour===brush?.colour));
 for(const b of $('swatches').children){
  const active=b.dataset.finish===brush?.finish;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
 }
 editorCanvas.style.cursor=brush?'crosshair':'';
 if(brush&&targets)paintAt(targets[0],targets);
 surfaceUI();
}
function rememberPaint(keys){
 paintHistory.push(keys.map(k=>[k,{...state[k]},customTextures[k]]));
 if(paintHistory.length>20)paintHistory.shift();
 $('undo-paint').disabled=false;
}
function paintAt(key,selected=null){
 if(!key||!state[key]){toast('Touchez un mur, une porte, un sol ou une surface fixe');return;}
 const group=wallGroups[key];
 const keys=paintTargets(selected||(group?Object.keys(wallGroups).filter(k=>wallGroups[k]===group):[key]),wallGroups);
 const finish=catalog.find(f=>f.id===brush.finish);
 if(keys.some(k=>surfaceMeta[k]?.tile)&&(brush.image||finish?.kind==='wood'||finish?.kind==='metal')){
  toast('Choisissez une couleur pour garder les joints visibles');return;
 }
 rememberPaint(keys);
 for(const k of keys){
  const s=state[k];
  if(brush.image)customTextures[k]=brush.image.clone();
  else{delete customTextures[k];s.finish=brush.finish||'paint';}
  s.tint=brush.colour||'#ffffff';
  if(finish?.kind==='metal')s.roughness=.25;
  applyMaterial(k);
 }
 if(brush.colour)saveRecentColour(brush.colour);
 persist();surfaceUI();toast(group==='Hall'?'Murs et portes du couloir peints':surfaceName(key)+' · modification appliquée');
}
for(const f of catalog.filter(f=>['wood','metal','stone'].includes(f.kind)||f.id==='lino')){
 const button=document.createElement('button');
 button.className='swatch';button.dataset.finish=f.id;
 const sample=document.createElement('i');
 sample.style.backgroundColor=f.color;
 button.append(sample,document.createTextNode(f.name));
 button.onclick=()=>chooseBrush({finish:f.id,name:f.name});
 $('swatches').append(button);
}
function paintMode(textures){
 if(brush)chooseBrush(null);
 $('colour-tools').hidden=textures;$('texture-tools').hidden=!textures;
 $('brush-colour').parentElement.hidden=textures;
 $('paint-colours').setAttribute('aria-pressed',String(!textures));
 $('paint-textures').setAttribute('aria-pressed',String(textures));
 if(textures)for(const button of $('swatches').children){
  const sample=button.firstChild;if(sample.firstChild)continue;
  const f=catalog.find(item=>item.id===button.dataset.finish);
  const source=finishMap(f)?.image;if(!source)continue;
  const preview=document.createElement('canvas');preview.width=160;preview.height=96;
  preview.getContext('2d').drawImage(source,0,0,160,96);sample.append(preview);
 }
}
$('paint-colours').onclick=()=>paintMode(false);
$('paint-textures').onclick=()=>paintMode(true);
$('undo-paint').onclick=()=>{
 for(const [key,old,texture] of paintHistory.pop()){
  state[key]=old;
  if(texture)customTextures[key]=texture;else delete customTextures[key];
  applyMaterial(key);
 }
 $('undo-paint').disabled=!paintHistory.length;persist();surfaceUI();
};
for(const colour of new Set([...shades,...catalog.filter(f=>f.kind==='plain'&&f.id!=='lino').map(f=>f.color)])){
 const b=document.createElement('button');
 b.style.backgroundColor=colour;b.dataset.colour=colour;
 b.title=catalog.find(f=>f.color===colour&&f.id!=='paint')?.name||colour;b.setAttribute('aria-label','Peindre '+b.title);
 b.onclick=()=>chooseBrush(colour);$('paint-palette').append(b);
}
$('brush-colour').onchange=e=>chooseBrush(e.target.value);
$('brush-stop').onclick=()=>chooseBrush(null);
$('paint-hall').onclick=()=>{
 endTool();
 if(brush)paintAt('corridor-doors');
 else{
  selectWallGroup('corridor-doors');
  $('paint-tip').textContent='Couloir · Choisissez une couleur pour les murs et les portes.';
 }
};

const quickColours=['#f1efe5','#929e83','#b77d63','#7d9da5','#485654'];
function syncSurfaceBar(){const bar=$('surface-bar');bar.hidden=!(selectedSurfaces.size||focusedSurface)||!!selectedFurniture;if(bar.hidden)return;const keys=[...selectedSurfaces];$('surface-bar-name').textContent=keys.length>1?keys.length+' surfaces':keys.length?surfaceMeta[keys[0]].label:surfaceName(currentSurface);
$('surface-bar-colours').replaceChildren(...[...new Set([...recentColours.slice(0,3),...quickColours])].slice(0,6).map(colour=>swatchButton(colour,'Peindre la sélection '+colour,()=>chooseBrush(colour))));$('surface-bar-tint').value=currentColour();}
$('surface-bar-tint').onchange=()=>chooseBrush($('surface-bar-tint').value);
$('surface-bar-edit').onclick=()=>showPanel('materials',true);$('surface-bar-close').onclick=()=>{clearSurfaceSelection();surfaceUI();};

// ---------- Display, light and space controls.
function choose(id,value){const element=$(id);element.value=value;element.dispatchEvent(new Event('change',{bubbles:true}));}
$('furniture').onchange=()=>{furn.visible=$('furniture').checked;if(!furn.visible)selectFurniture(null);};$('person-visible').onchange=()=>{for(const figure of people)figure.visible=$('person-visible').checked&&!figure.userData.furniture.removed;if(!$('person-visible').checked&&people.includes(selectedFurniture))selectFurniture(null);};$('dimensions').onchange=()=>dims.visible=$('dimensions').checked;
// Room names and areas are off unless switched on (Display menu, or the L key); the choice is remembered.
try{$('room-labels').checked=localStorage.getItem('ivry-room-labels')==='on';}catch{}
$('room-labels').onchange=()=>{try{localStorage.setItem('ivry-room-labels',$('room-labels').checked?'on':'off');}catch{}invalidate(false);};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='l'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;$('room-labels').checked=!$('room-labels').checked;$('room-labels').onchange();toast($('room-labels').checked?'Noms des pièces visibles · L pour masquer':'Noms des pièces masqués · L pour afficher');});$('zone-colors').onchange=()=>zones.visible=$('zone-colors').checked;$('laundry-open').onchange=()=>{const open=$('laundry-open').checked;laundryDoorWall.sightHeight=null;laundryDoor.rotation.y=open?0:-Math.PI/2;const length=sdbRoom.partition-.035-sdbRoom.lining;laundryDoorWall.b=[sdbRoom.ml+(open?length:0),sdbRoom.lining+(open?0:length)];};$('inspect-bathroom').onclick=()=>{inspectRestore??=[$('wall-mode').value,$('ceiling-mode').value];choose('ceiling-mode','off');choose('wall-mode','low');setView('bathroom');};$('wall-mode').onchange=()=>{$('status').textContent={auto:'Les murs proches s’abaissent selon l’angle de vue.',full:'Murs à pleine hauteur.',low:'Murs abaissés au niveau des plinthes.',off:'Murs masqués.'}[$('wall-mode').value]};
function heights(){queueDesignSave();boxH=Number($('box-height').value);mainH=Number($('main-height').value);document.querySelector('.height-card>div').innerHTML='<b>'+boxH.toFixed(2).replace('.',',')+' m</b><i>→</i><b>'+mainH.toFixed(2).replace('.',',')+' m</b>';$('box-height-value').value=boxH.toFixed(2).replace('.',',')+' m';$('main-height-value').value=mainH.toFixed(2).replace('.',',')+' m';makeCeilings();applyDaylight();for(const l of roomLabels){if(l.el.firstChild.textContent==='Entrée + SDB'){l.pos.y=boxH+.09;l.el.querySelector('span').textContent=entryHeight().toFixed(2).replace('.',',')+' / '+boxH.toFixed(2).replace('.',',')+' m'}else if(['Séjour','Cuisine'].includes(l.el.firstChild.textContent))l.el.querySelector('span').textContent=l.el.firstChild.textContent==='Séjour'?'26,48 m² · '+(mainH-.12).toFixed(2).replace('.',',')+' m sous solives':'12,43 m² · '+(mainH-.12).toFixed(2).replace('.',',')+' m sous solives'}}$('box-height').oninput=heights;$('main-height').oninput=heights;$('restore-height').onclick=()=>{$('box-height').value=2.48;$('main-height').value=4;heights()};
// Choosing a time or date leaves "now"; the Now chip goes back to following the clock.
function showMoment(minutes,date=view.date){view.live=false;view.date=date;view.minutes=Math.max(0,Math.min(1439,Math.round(minutes)));applyDaylight();saveView();}
$('day-hour').oninput=()=>showMoment(Number($('day-hour').value)*60);
$('day-date').onchange=()=>{if(isDate($('day-date').value))showMoment(view.minutes,$('day-date').value);else applyDaylight();};
$('day-now').onclick=()=>{view.live=true;applyDaylight();saveView();};
document.querySelectorAll('#day-presets [data-moment]').forEach(b=>b.onclick=()=>showMoment(Number(b.dataset.minutes)));
document.querySelectorAll('#day-seasons [data-day]').forEach(b=>b.onclick=()=>showMoment(view.minutes,view.date.slice(0,5)+b.dataset.day));
$('facade-bearing').oninput=()=>{view.bearing=Number($('facade-bearing').value);applyDaylight();saveView();};
function setQuality(quality){view.quality=quality;$('quality').value=quality;$('quality').syncSegmented?.();$('quality-note').textContent=quality==='high'?'Ombres douces et lumière du soleil détaillée.':'Adapté aux téléphones et ordinateurs anciens.';occlusionWhileMoving=true;slowFrames=0;pipeline.setQuality(quality);resize();saveView();invalidate();}
$('quality').value=view.quality;$('quality').onchange=()=>setQuality($('quality').value);
// A temporary locator stays visible even for feeds behind cabinetry.
const circuitRing=new THREE.Mesh(new THREE.RingGeometry(.067,.072,48),
 new THREE.MeshBasicMaterial({color:0x42dba3,depthTest:false,depthWrite:false,toneMapped:false}));
circuitRing.visible=false;
overlay.add(circuitRing);
let ringTimer;
setupElectrical(id=>{
 const {x,y,z,rotation}=fittings.get(id);
 setView('inside',true);
 window.ivryModel.lookFrom([x+.55*Math.sin(rotation),y+.14,z+.55*Math.cos(rotation)],[x,y,z]);
 circuitRing.position.set(x,y,z);
 circuitRing.quaternion.copy(camera.quaternion);
 circuitRing.visible=true;
 clearTimeout(ringTimer);
 ringTimer=setTimeout(()=>{circuitRing.visible=false;invalidate(false);},3200);
},{lighting,operate:operateSwitch,reset:resetLighting});
function zoom(f){if(play.active){if(play.pov)return;play.distance=THREE.MathUtils.clamp(play.distance*f,1.2,6);return;}if(walkthrough?.active){walkthrough.zoom(f);return;}transition=null;spin=null;if(camera.isOrthographicCamera){camera.zoom=Math.max(.4,Math.min(8,camera.zoom/f));camera.updateProjectionMatrix();return}const d=camera.position.clone().sub(controls.target);d.multiplyScalar(f);d.clampLength(.35,60);camera.position.copy(controls.target).add(d);controls.update()}$('zoom-in').onclick=()=>zoom(.83);$('zoom-out').onclick=()=>zoom(1.2);$('export').onclick=()=>{drawNow(true);const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='ivry-apartment-view.png';a.click();toast('Vue enregistrée au format PNG')};
window.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(document.activeElement.tagName))return;if(e.key==='Home')setView(activeView==='plan'?'plan':'overview');if(e.key==='+')zoom(.9);if(e.key==='-')zoom(1.1)});
// Read-only model metadata is useful when inspecting the saved reconstruction.
window.ivryModel={units:'metres',bedroomWidths:[2.915,2.735,2.68],livingWidth:5.125,roomAreaSum:90.55,mainBeam:{width:.30,depth:.52,source:'inferred section; plan-aligned position'},get heights(){return{box:boxH,main:mainH,entry:entryHeight(),plaster:plasterHeight(),joinery:joineryHeight()}},get camera(){return camera.position.toArray()},get materials(){return structuredClone(state)},get furniture(){return movableObjects.map(o=>({id:o.userData.furniture.id,name:o.userData.furniture.label,x:o.position.x,z:o.position.z,angle:THREE.MathUtils.radToDeg(o.rotation.y)}))},get wallCount(){return walls.length},get moment(){return {live:view.live,date:view.date,minutes:view.minutes,bearing:view.bearing,sunHeight:daylight.sunHeight,lamps:daylight.lamps}},get intro(){return intro?(performance.now()-intro.start)/1000:null},introAt(seconds,hold=false){if(!intro)startIntro();intro.start=performance.now()-seconds*1000;intro.hold=hold?seconds:null;invalidate();},get quality(){return view.quality},lookFrom(position,target){if(walkthrough?.active)walkthrough.exit(false);transition=null;spin=null;camera.position.fromArray(position);controls.target.fromArray(target);controls.update();invalidate(false);},
// Draws one still for the tour film (scripts/tour-video.cjs): the frame loop stops and the
// camera, the hour, the walls and ceilings and the people are set outright, with no easing.
film(shot){filming=true;transition=null;spin=null;if(shot.walls)$('wall-mode').value=shot.walls;if(shot.ceiling)$('ceiling-mode').value=shot.ceiling;
if(Number.isFinite(shot.minutes)&&(view.live||view.minutes!==shot.minutes||(shot.date&&view.date!==shot.date))){view.live=false;view.minutes=shot.minutes;if(shot.date)view.date=shot.date;applyDaylight();}
camera.fov=shot.fov||40;camera.updateProjectionMatrix();camera.position.fromArray(shot.camera);controls.target.fromArray(shot.target);camera.lookAt(controls.target);
for(const p of shot.people||[]){const figure=people.find(o=>o.userData.furniture.id===p.id);if(!figure)continue;figure.visible=p.hidden!==true;figure.position.set(p.x,0,p.z);figure.rotation.y=p.angle;animateCharacter(figure,{time:shot.time||0,moving:p.moving||0,pace:0,phase:p.phase||0,walked:p.walked||0});figure.userData.bounds=null;}
updateCutaway(10);updateCutaway(10);shadowsDirty=true;drawNow(true);return true;}};

// ---------- Furniture: click to select, drag the selected piece, turn it with the handle.
const normalizedAngle=r=>((THREE.MathUtils.radToDeg(r)%360)+360)%360;
// A layout lists every piece: where it stands, whether it has been removed, and for a
// copy the standard piece it was made from.
let objectListReady=false;
// Move only unchanged fixtures from the pre-DET layout. Preserve removed flags and custom groups.
const priorDet={'wardrobe-office':[7.8,5.15,0],'wardrobe-2':[4.36,5.229,0],'cupboard-entry':[9.475,3.08,Math.PI],'desk-wall':[7.17,Z(1049)-.30,0]};
const formerPlaces={'wardrobe-2':{x:3.8,z:Z(740)},'bed-1':{x:1.14,z:(912-271)/89.7},'wardrobe-1':[{x:1,z:(740-271)/89.7},{x:X(335)/2,z:Z(710)+.05+.335}],'stool-0':{x:12.32,z:(460-271)/89.7+.70},'stool-1':{x:12.9,z:(460-271)/89.7+.70},'stool-2':{x:13.48,z:(460-271)/89.7+.70}};
function layoutSnapshot(){return movableObjects.map(o=>{const f=o.userData.furniture;return {id:f.id,x:o.position.x,z:o.position.z,angle:o.rotation.y,group:f.group??null,...(people.includes(o)?{pose:o.userData.pose,...(Number.isFinite(o.userData.seat)?{seat:o.userData.seat}:{})}:{}),...(f.purchase?{purchase:{...f.purchase}}:{}),...(f.removed?{removed:true}:{}),...(f.of?{of:f.of}:{})};});}
const copyCount=()=>movableObjects.filter(o=>o.userData.furniture.of).length;
function spawnCopy(of,id,x,z,angle){const base=furnitureFactories.get(of);if(!base||copyCount()>=MAX_FURNITURE_COPIES)return null;const object=placeFurniture(base.make(),furn,x,z,angle);
if(object.userData.pax&&paxStyle.byId?.[id])pax.populate(object,wardrobeStyle(id));
object.userData.furniture={id,label:base.label+' · copie '+id.slice(of.length+1),of,original:{x,z,angle}};furnitureParts.set(id,isolateFurnitureMaterials(object));syncFurnitureWood();movableObjects.push(object);return object;}
function dropCopy(object){stopProjection(object);slides.get(object)?.dispose();if(selectedFurniture===object)selectFurniture(null);furn.remove(object);object.traverse(mesh=>mesh.geometry?.dispose());movableObjects.splice(movableObjects.indexOf(object),1);furnitureParts.delete(object.userData.furniture.id);}
// Bring the model to a saved layout: drop copies it does not list, build the ones it
// does, and restore each piece's place and whether it is shown.
const tabletopSupports=new WeakMap();
const tabletopDevice=id=>id==='projector'||id==='turntable';
function seatDevices(){
 for(const root of movableObjects){
  if(!tabletopDevice(root.userData.furniture.of))continue;
  const top=tabletopSupport(movableObjects,localBounds,root.position,null,root.userData.furniture.of,root.rotation.y);
  if(top){
   root.position.set(top.x,top.height,top.z);
   tabletopSupports.set(root,top.root);
  }else{
   root.position.y=0;
   tabletopSupports.delete(root);
  }
 }
}
function devicePoint(point,ray,id,angle){
 const top=tabletopSupport(movableObjects,localBounds,point,ray,id,angle);
 if(top)point.set(top.x,top.height,top.z);
 return point;
}
function restoreSnapshot(snapshot,migrate=true){const wanted=new Map(snapshot.filter(item=>item&&typeof item.id==='string').map(item=>[item.id,item]));
for(const object of [...movableObjects])if(object.userData.furniture.of&&!wanted.has(object.userData.furniture.id))dropCopy(object);
for(const item of wanted.values()){if(![item.x,item.z,item.angle].every(Number.isFinite)||item.x<-2||item.x>16||item.z<-2||item.z>11)continue;
// A piece still at a place it had by default in an earlier version was never moved: it takes its new place.
if(migrate&&[formerPlaces[item.id]||[]].flat().some(former=>Math.abs(former.x-item.x)<1e-6&&Math.abs(former.z-item.z)<1e-6))continue;
let object=movableObjects.find(o=>o.userData.furniture.id===item.id);if(!object&&typeof item.of==='string'&&item.id.startsWith(item.of+'~'))object=spawnCopy(item.of,item.id,item.x,item.z,item.angle);if(!object)continue;
const f=object.userData.furniture,prior=priorDet[item.id];
f.purchase=item.purchase?{...item.purchase}:undefined;
const pose=migrate&&prior&&!item.group&&[item.x,item.z,item.angle].every((v,i)=>Math.abs(v-prior[i])<.00001)?f.original:item;
object.position.set(pose.x,0,pose.z);object.rotation.y=pose.angle;f.group='group' in item?item.group:(f.defaultGroup??null);if(!f.of&&object!==sophia){f.removed=item.removed===true;object.visible=!f.removed;}
if(people.includes(object)&&(item.pose==='sit'||item.pose==='stand')){if(Number.isFinite(item.seat))object.userData.seat=item.seat;setCharacterPose(object,item.pose,object.userData.seat);object.userData.bounds=null;}}
seatDevices();if(selectedFurniture?.userData.furniture.removed)selectFurniture(null);for(const [id,parts] of furnitureParts)applyFurnitureColours(parts,furnitureColours[id]);rememberGroupPose();renderObjectList();syncSelectionBar();invalidate();}
// The owners' arrangement of 15 December 2026 is the default: where each piece stands, which
// standard pieces are put away, and the Carmo sofa, Togo and Beads rug brought in as copies.
const homeLayout=[
 {"id":"wardrobe-1","x":1.13,"z":5.267,"angle":0,"group":null},
 {"id":"wardrobe-2","x":4.36,"z":5.25,"angle":0,"group":null},
 {"id":"wardrobe-office","x":7.67,"z":5.25,"angle":0,"group":null},
 {"id":"bed-1","x":1.34,"z":7.146,"angle":1.5708,"group":null},
 {"id":"sofa-living","x":11.25,"z":6.85,"angle":1.5708,"group":null,"removed":true},
 {"id":"sofa-office","x":8.03,"z":7.012,"angle":4.7124,"group":null},
 {"id":"dining-table","x":9.6,"z":6.9,"angle":4.7124,"group":null},
 {"id":"chair-west-0","x":9.85,"z":6.45,"angle":0,"group":null},
 {"id":"chair-west-1","x":9.3,"z":6.45,"angle":0,"group":null},
 {"id":"chair-east-0","x":9.9,"z":7.4,"angle":3.1416,"group":null},
 {"id":"chair-east-1","x":9.35,"z":7.4,"angle":3.1416,"group":null},
 {"id":"chair-east-2","x":9.5,"z":6.05,"angle":0,"group":null,"removed":true},
 {"id":"chair-west-2","x":9.45,"z":7.5,"angle":3.1416,"group":null,"removed":true},
 {"id":"coffee-table","x":12.45,"z":6.45,"angle":0,"group":null},
 {"id":"armchair-north","x":10.5,"z":5.95,"angle":5.7862,"group":null,"removed":true},
 {"id":"armchair-south","x":6.55,"z":7.05,"angle":1.4835,"group":null,"removed":true},
  {"id":"desk-chair","x":6.45,"z":7.926,"angle":0,"group":null},
 {"id":"stool-0","x":12.483,"z":2.58,"angle":3.1416,"group":null},
 {"id":"stool-1","x":13.063,"z":2.58,"angle":3.1416,"group":null},
 {"id":"stool-2","x":13.643,"z":2.58,"angle":3.1416,"group":null},
 {"id":"rug-living","x":12.25,"z":6.55,"angle":0,"group":null,"removed":true},
 {"id":"rug-bedroom","x":1.9,"z":7,"angle":0,"group":null},
 {"id":"rug-birds","x":4.29,"z":7.1,"angle":0,"group":null},
 {"id":"cot-mokee","x":5.38,"z":7.2,"angle":0,"group":null},
 {"id":"chest-storklinta","x":3.275,"z":7,"angle":1.5708,"group":null},
 {"id":"light-patraix-0","x":9.65,"z":6.35,"angle":0,"group":null},
 {"id":"light-patraix-1","x":9.5,"z":7.65,"angle":0,"group":null},
 {"id":"light-rania-0","x":0,"z":6.596,"angle":0,"group":null},
 {"id":"light-rania-1","x":0,"z":7.696,"angle":0,"group":null},
 {"id":"plant-living","x":11.3,"z":8.45,"angle":0,"group":null},
 {"id":"plant-office","x":6.0,"z":7.8,"angle":0,"group":null},
 {"id":"lamp-living","x":10.95,"z":8.1,"angle":0,"group":null,"removed":true},
 {"id":"side-table-lamp","x":11.6,"z":8.15,"angle":0,"group":null},
 {"id":"cupboard-entry","x":9.475,"z":3.06,"angle":3.1416,"group":null},
 {"id":"person","x":11.955,"z":6.449,"angle":5.2232,"group":null,"pose":"stand"},
 {"id":"person-nathan","x":11.955,"z":5.616,"angle":5.8643,"group":null,"pose":"stand"},
 {"id":"sofa-carmo~1","x":11.35,"z":6.55,"angle":1.5708,"group":null,"of":"sofa-carmo"},
 {"id":"sofa-togo~1","x":13,"z":7.8,"angle":3.6652,"group":null,"of":"sofa-togo"},
 {"id":"rug-beads~1","x":12.3,"z":7.2,"angle":4.7124,"group":null,"of":"rug-beads"},
 {"id":"rug-beads~2","x":12.3,"z":5.7,"angle":4.7124,"group":null,"of":"rug-beads"}
];
restoreSnapshot(homeLayout,false);
// Each wardrobe was built in the shared style; give those with their own finish that finish.
for(const [id,root] of paxRoots())if(paxStyle.byId?.[id])pax.populate(root,wardrobeStyle(id));
for(const object of movableObjects){const f=object.userData.furniture;f.original={x:object.position.x,z:object.position.z,angle:object.rotation.y};}
const initialFurniture=layoutSnapshot();
let localExtended=false;
try{
 const saved=JSON.parse(localStorage.getItem('ivry-layout-v1'));
 if(Array.isArray(saved)){
  localExtended=localStorage.getItem('ivry-table-extended')==='true';
  restoreSnapshot(tidyDiningLayout(saved,localExtended));
 }
}catch{}
function storeLayout(){
 localStorage.setItem('ivry-layout-v1',JSON.stringify(layoutSnapshot()));
 localStorage.setItem('ivry-table-extended',String(diningTable.userData.extending.extended));
}
function saveLayout(){seatDevices();queueDesignSave();invalidate();try{storeLayout();$('layout-save-status').textContent='Disposition enregistrée dans ce navigateur';}catch{$('layout-save-status').textContent='Stockage indisponible · disposition conservée pour cette visite';}}
function setUndo(available){$('undo-layout').disabled=$('undo-top').disabled=!available;}
function rememberLayout(snapshot=layoutSnapshot()){snapshot.pax??={...paxStyle};snapshot.table??=diningTable.userData.extending.extended;layoutHistory.push(snapshot);if(layoutHistory.length>30)layoutHistory.shift();setUndo(true);}
function syncObjectFields(){if(!selectedFurniture)return;followGroup();seatDevices();const o=selectedFurniture;$('object-x').value=o.position.x.toFixed(2);$('object-z').value=o.position.z.toFixed(2);const deg=normalizedAngle(o.rotation.y);$('object-angle').value=Math.round(deg);$('object-angle-value').value=Math.round(deg)+'°';}
const furniturePartLabels={basin:'Vasque',lacquer:'Laque',timber:'Bois',glass:'Verre',wood:'Bois et structure',upholstery:'Revêtement et tissu',bedding:'Linge de lit et coussins',frame:'Structure, pied ou pot',backrest:'Dossier',hair:'Cheveux',top:'Pull',bottoms:'Jean',shoes:'Chaussures',skin:'Peau'};
function furnitureColourUI(rebuild=false){if(!selectedFurniture)return;const id=selectedFurniture.userData.furniture.id,parts=furnitureParts.get(id),menu=$('furniture-part'),names=Object.keys(parts);$('furniture-finishes').hidden=!names.length;if(!names.length)return;if(rebuild||!parts[menu.value]){menu.replaceChildren();for(const key of names){const option=document.createElement('option');option.value=key;option.textContent=furniturePartLabels[key]||key;menu.append(option);}menu.value=parts.upholstery?'upholstery':parts.top?'top':names[0];}
const part=menu.value;$('furniture-colour').value=furnitureColours[id]?.[part]||'#'+parts[part][0].original.getHexString();$('furniture-colour-value').textContent=$('furniture-colour').value;$('furniture-colour-reset').disabled=!furnitureColours[id];}
function setFurnitureColour(colour,remember=true){if(!selectedFurniture)return;const id=selectedFurniture.userData.furniture.id,part=$('furniture-part').value;if(!part)return;(furnitureColours[id]??={})[part]=colour;applyFurnitureColours(furnitureParts.get(id),furnitureColours[id]);if(remember)saveRecentColour(colour);furnitureColourUI();queueDesignSave();invalidate();}
$('furniture-part').onchange=()=>furnitureColourUI();$('furniture-colour').oninput=()=>setFurnitureColour($('furniture-colour').value,false);$('furniture-colour').onchange=()=>{saveRecentColour($('furniture-colour').value);queueDesignSave();};
$('furniture-colour-save').onclick=()=>{saveRecentColour($('furniture-colour').value);queueDesignSave();toast('Couleur du meuble enregistrée');};
$('furniture-colour-reset').onclick=()=>{if(!selectedFurniture)return;const id=selectedFurniture.userData.furniture.id;delete furnitureColours[id];applyFurnitureColours(furnitureParts.get(id));furnitureColourUI();queueDesignSave();invalidate();};
for(const colour of ['#b6b1a4','#7b8d78','#bd8065','#587d8b','#bb956a','#424b48'])$('furniture-swatches').append(swatchButton(colour,'Teinte du meuble '+colour,()=>setFurnitureColour(colour)));
// The person can stand or sit; the pose travels with the design.
const posed=()=>people.includes(selectedFurniture)?selectedFurniture:sophia;
function setPose(pose,save=true,who=posed()){setCharacterPose(who,pose,who.userData.seat);who.userData.bounds=null;$('person-pose').value=who.userData.pose;$('person-pose').syncSegmented?.();$('bar-pose-label').textContent=who.userData.pose==='sit'?'Debout':'S’asseoir';if(save){queueDesignSave();saveLayout();}invalidate();}
$('person-pose').onchange=()=>setPose($('person-pose').value);$('bar-pose').onclick=()=>setPose(posed().userData.pose==='sit'?'stand':'sit');
// Preserve the end chairs' offsets as the leaves move in and out.
function spaceDiningChairs(extended){
 const {x,z}=diningTable.position,angle=diningTable.rotation.y;
 const before=diningChairPlaces(x,z,angle,!extended),after=diningChairPlaces(x,z,angle,extended);
 for(const chair of groupMembers(diningTable)){
  const id=chair.userData.furniture.id,p=before[id];
  if(!p)continue;
  const tolerance=id.endsWith('-2')?.22:.02;
  if(Math.hypot(chair.position.x-p.x,chair.position.z-p.z)>tolerance)continue;
  chair.position.x+=after[id].x-p.x;
  chair.position.z+=after[id].z-p.z;
 }
 rememberGroupPose();
}
function setTableLength(extended,save=true){if(save&&extended!==diningTable.userData.extending.extended){rememberLayout();spaceDiningChairs(extended);}setTableExtended(diningTable,extended);seatDevices();$('table-length').value=extended?'extended':'closed';$('table-length').syncSegmented?.();$('bar-extend-label').textContent=extended?'Réduire à 120':'Étendre à 240';if(save)saveLayout();invalidate();}
$('table-length').onchange=()=>setTableLength($('table-length').value==='extended');$('bar-extend').onclick=()=>setTableLength(!diningTable.userData.extending.extended);
function selectFurniture(object){if(object===selectedFurniture)return;if(grouping)setGrouping(false);selectedFurniture=object;rememberGroupPose();if(object)clearSurfaceSelection();$('object-controls').hidden=!object;
document.querySelectorAll('#object-list button').forEach(row=>row.classList.toggle('active',row.dataset.id===object?.userData.furniture.id));
if(object){if(object.userData.pax){paxTarget=object.userData.furniture.id;syncPax();$('pax-options').open=true;inspector.querySelector('.panels').scrollTop=0;}$('object-name').textContent=object.userData.furniture.label;$('pose-row').hidden=$('bar-pose').hidden=!people.includes(object);if(people.includes(object)){$('person-pose').value=object.userData.pose;$('person-pose').syncSegmented?.();$('bar-pose-label').textContent=object.userData.pose==='sit'?'Debout':'S’asseoir';}$('extend-row').hidden=$('bar-extend').hidden=object!==diningTable;$('bar-group').hidden=object===person;$('bar-duplicate').hidden=$('duplicate-object').hidden=!furnitureFactories.has(object.userData.furniture.of||object.userData.furniture.id);syncObjectFields();furnitureColourUI(true);showPanel('layout',false);revealActiveRow();}
syncSelectionBar();syncSurfaceBar();invalidate(false);}
// Bring the selected row into view inside the list only. (scrollIntoView would also
// scroll the page itself on phones and tablets, where the panel is a sheet below the fold.)
function revealActiveRow(){const row=document.querySelector('#object-list button.active');if(!row)return;let box=row.parentElement;while(box&&!/auto|scroll/.test(getComputedStyle(box).overflowY))box=box.parentElement;if(!box||box===document.body||box===document.documentElement)return;
const r=row.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top+8)box.scrollTop+=r.top-b.top-8;else if(r.bottom>b.bottom-8)box.scrollTop+=r.bottom-b.bottom+8;}
// Duplicate: a fresh copy stands beside the original, selected and ready to drag.
function nextCopyId(of){let n=1;while(movableObjects.some(o=>o.userData.furniture.id===of+'~'+n))n++;return of+'~'+n;}
function duplicateSelected(){const source=selectedFurniture;if(!source)return;const of=source.userData.furniture.of||source.userData.furniture.id;
if(!furnitureFactories.has(of)){toast('Duplication impossible');return;}if(copyCount()>=MAX_FURNITURE_COPIES){toast('Limite atteinte · '+MAX_FURNITURE_COPIES+' copies. Supprimez-en une.');return;}
rememberLayout();
const bounds=localBounds(source),step=bounds.max.x-bounds.min.x+.08,angle=source.rotation.y;
const copy=spawnCopy(of,nextCopyId(of),THREE.MathUtils.clamp(source.position.x+Math.cos(angle)*step,-2,16),THREE.MathUtils.clamp(source.position.z-Math.sin(angle)*step,-2,11),angle);if(!copy)return;
styleCopy(copy,source.userData.furniture.id);
const purchase=source.userData.furniture.purchase;
if(purchase?.cents!=null)copy.userData.furniture.purchase={owned:false,cents:purchase.cents};
const colours=furnitureColours[source.userData.furniture.id];if(colours){furnitureColours[copy.userData.furniture.id]=structuredClone(colours);applyFurnitureColours(furnitureParts.get(copy.userData.furniture.id),colours);}
renderObjectList();selectFurniture(copy);saveLayout();toast('Copie ajoutée à côté · faites-la glisser');}
// Delete: a copy goes for good; a standard piece is kept in the Removed list.
function deleteSelected(){const object=selectedFurniture;if(!object)return;const {label,of}=object.userData.furniture;
if(object===sophia){$('person-visible').checked=false;$('person-visible').onchange();toast('Personnage masqué · utilisez Affichage → Personnage');return;}
rememberLayout();selectFurniture(null);if(of)dropCopy(object);else{object.userData.furniture.removed=true;object.visible=false;}
renderObjectList();saveLayout();toast(label+' supprimé · '+(of?'Annulez pour le rétablir':'Annulez ou consultez les meubles retirés'));}
function putBack(object){rememberLayout();object.userData.furniture.removed=false;object.visible=true;renderObjectList();selectFurniture(object);saveLayout();}
const projections=new Map();
const slides=new WeakMap();
$('projector-image').onclick=()=>$('projector-file').click();
$('projector-file').onchange=event=>{
 const file=event.target.files[0];
 event.target.value='';
 if(file)loadSlide(selectedFurniture,file);
};
document.addEventListener('paste',event=>{
 if(selectedFurniture?.userData.furniture.of!=='projector'||event.target.closest('input,textarea,[contenteditable],dialog'))return;
 const file=Array.from(event.clipboardData?.files||[]).find(f=>['image/jpeg','image/png','image/webp'].includes(f.type));
 if(file){event.preventDefault();loadSlide(selectedFurniture,file);}
});
async function loadSlide(root,file){
 if(root?.userData.furniture.of!=='projector')return;
 const url=URL.createObjectURL(file);
 try{
  const texture=await new THREE.TextureLoader().loadAsync(url);
  if(!root.parent){texture.dispose();return;}
  texture.colorSpace=THREE.SRGBColorSpace;
  slides.get(root)?.dispose();
  slides.set(root,texture);
  const screen=projections.get(root);
  if(screen)screen.material.map=texture;
  else toggleProjector(root);
  invalidate(false);
  toast('Image chargée pour cette session.');
 }catch{toast('Image illisible. Choisissez un fichier JPG, PNG ou WebP.');}
 finally{URL.revokeObjectURL(url);}
}
let slideTexture;
function projectorLabel(root){
 return projections.has(root)?'Éteindre le projecteur':'Allumer le projecteur';
}
function stopProjection(root){
 const screen=projections.get(root);
 if(!screen)return;
 screen.removeFromParent();
 screen.geometry.dispose();
 screen.material.dispose();
 projections.delete(root);
 const lens=root.getObjectByName('projector-lens');
 lens.material.emissive.set(0);
 lens.parent.rotation.set(0,0,0);
}
function toggleProjector(root){
 if(projections.has(root))stopProjection(root);
 else{
  if(!slideTexture){
   slideTexture=new THREE.TextureLoader().load('campfire.webp',()=>invalidate(false));
   slideTexture.colorSpace=THREE.SRGBColorSpace;
  }
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
   map:slides.get(root)||slideTexture,toneMapped:false,transparent:true,opacity:.94,depthWrite:false
  }));
  screen.raycast=()=>{};
  projections.set(root,screen);
  root.getObjectByName('projector-lens').material.emissive.set(0x0b1623);
  updateProjections();
  if(!screen.visible)toast('Orientez le projecteur vers un mur plein et visible en 3D.');
 }
 syncSelectionBar();
 invalidate(false);
}
function projectorTarget(root){
 const lens=root.getObjectByName('projector-lens');
 // The head tilts around X, so the lens keeps this lateral offset.
 const origin=root.localToWorld(new THREE.Vector3(lens.parent.position.x+lens.position.x,0,0));
 return projectionTarget(origin,root.rotation.y,walls);
}
function updateProjections(){
 for(const [root,screen] of projections){
  if(root.userData.furniture.removed||!root.parent){stopProjection(root);continue;}
  const hit=projectorTarget(root);
  screen.visible=false;
  if(!hit)continue;
  const {wall,side,center,width}=hit;
  const height=wallHeight(wall)/2;
  const head=root.getObjectByName('projector-lens').parent;

  if(screen.parent!==wall.g)wall.g.add(screen);
  screen.position.set(center,height,hit.offset);
  screen.rotation.y=side>0?0:Math.PI;
  const aim=root.worldToLocal(screen.getWorldPosition(new THREE.Vector3())).sub(head.position);
  const lensOffset=root.getObjectByName('projector-lens').position.z;
  head.rotation.x=Math.atan2(aim.z,aim.y)-Math.asin(lensOffset/Math.hypot(aim.y,aim.z));
  const image=screen.material.map.image;
  const ratio=image?.width/image?.height||16/9;
  const size=Math.min(width,(height*2-.25)*ratio);
  screen.scale.set(size,size/ratio,1);
  screen.visible=furn.visible&&wall.g.visible&&wall.cutHeight>=height+screen.scale.y/2&&activeView!=='plan';
 }
}
$('bar-projector').onclick=()=>toggleProjector(selectedFurniture);
function toggleCover(root){
 const cover=root.getObjectByName('dust-cover');
 cover.rotation.x=cover.rotation.x?0:-1.24;
 root.userData.bounds=null;
 syncSelectionBar();
 invalidate();
}
$('bar-cover').onclick=()=>toggleCover(selectedFurniture);
function syncSelectionBar(){
 const cover=$('bar-cover');
 cover.hidden=selectedFurniture?.userData.furniture.of!=='turntable';
 if(!cover.hidden)cover.textContent=selectedFurniture.getObjectByName('dust-cover').rotation.x?'Fermer le capot':'Ouvrir le capot';
 const power=$('bar-projector');
 power.hidden=selectedFurniture?.userData.furniture.of!=='projector';
 $('projector-image').hidden=power.hidden;
 if(!power.hidden)power.textContent=projectorLabel(selectedFurniture);
 $('selection-bar').hidden=!selectedFurniture;if(!selectedFurniture)return;const members=groupMembers(selectedFurniture);$('selection-bar-name').textContent=selectedFurniture.userData.furniture.label+(members.length?' · groupe de '+(members.length+1):'');$('bar-ungroup').hidden=!members.length;}
// ---------- Groups: pieces that move and turn together. Moving or turning any member
// carries the others with it, rigidly, about the piece being handled.
function groupMembers(object){const g=object?.userData.furniture.group;return g?movableObjects.filter(o=>o!==object&&o.userData.furniture.group===g&&!o.userData.furniture.removed):[];}
function rememberGroupPose(){const o=selectedFurniture;groupPose=o?{x:o.position.x,z:o.position.z,angle:o.rotation.y}:null;}
function followGroup(){const o=selectedFurniture;if(!o||!groupPose)return;const da=o.rotation.y-groupPose.angle;if(o.position.x===groupPose.x&&o.position.z===groupPose.z&&!da)return;const c=Math.cos(da),s=Math.sin(da);
const moving=new Set([o,...groupMembers(o)]);
for(const root of movableObjects)if(moving.has(tabletopSupports.get(root)))moving.add(root);
moving.delete(o);
for(const m of moving){const rx=m.position.x-groupPose.x,rz=m.position.z-groupPose.z;m.position.x=THREE.MathUtils.clamp(o.position.x+rx*c+rz*s,-2,16);m.position.z=THREE.MathUtils.clamp(o.position.z-rx*s+rz*c,-2,11);m.rotation.y+=da;}rememberGroupPose();invalidate();}
// Group mode: with a piece selected, tap or click others to add them to its group, or to
// take them out again. Shift-click does the same without the mode.
function setGrouping(on){grouping=!!on&&!!selectedFurniture;$('bar-group').classList.toggle('active',grouping);$('bar-group-label').textContent=grouping?'Terminé':'Grouper';$('bar-group').title=grouping?'Terminer le groupe':'Touchez les meubles à ajouter ou à retirer du groupe';}
function toggleInGroup(object){const anchor=selectedFurniture;if(!anchor||object===anchor||people.includes(object)||people.includes(anchor))return;rememberLayout();const a=anchor.userData.furniture,f=object.userData.furniture;
if(!a.group){do{groupCounter++;}while(movableObjects.some(o=>o.userData.furniture.group==='g'+groupCounter));a.group='g'+groupCounter;}
const joining=f.group!==a.group;if(joining&&f.group)for(const m of movableObjects)if(m!==object&&m.userData.furniture.group===f.group&&groupMembers(m).length===0)m.userData.furniture.group=null;
f.group=joining?a.group:null;if(!groupMembers(anchor).length)a.group=null;rememberGroupPose();syncSelectionBar();saveLayout();toast(f.label+(joining?' ajouté au groupe':' retiré du groupe'));}
function ungroupSelected(){const o=selectedFurniture;if(!o)return;const g=o.userData.furniture.group;if(!g)return;rememberLayout();for(const m of movableObjects)if(m.userData.furniture.group===g)m.userData.furniture.group=null;setGrouping(false);syncSelectionBar();saveLayout();toast('Groupe dissocié');}
// Browsable furniture list, grouped by room.
const listGroups=new Map();
const groupOf=id=>/^person/.test(id)?'Personnages':/^(wardrobe-1|bed-1|rug-bedroom|light-rania)/.test(id)?'Chambre 1':/^(wardrobe-2|bed-2|baby-|cot-mokee|rug-birds|chest-storklinta|print-kusama)/.test(id)?'Chambre 2':/office|desk|display-pro|macbook|drawer-unit/.test(id)?'Bureau':/^stool/.test(id)?'Cuisine':/^cupboard-entry/.test(id)?'Entrée':/^(chair|dining)/.test(id)?'Coin repas':'Séjour';
for(const title of ['Personnages','Séjour','Coin repas','Cuisine','Entrée','Chambre 1','Chambre 2','Bureau','Retirés']){const heading=document.createElement('h4');heading.textContent=title;const box=document.createElement('div');box.className='object-group';box.append(heading);listGroups.set(title,box);}
function inventoryItems(){
 return movableObjects.filter(o=>!people.includes(o)&&!o.userData.furniture.removed).map(o=>o.userData.furniture);
}
setupInventory(inventoryItems,changes=>{
 rememberLayout();
 for(const item of inventoryItems())item.purchase=changes.get(item.id);
 saveLayout();
 toast('Inventaire mis à jour');
});
// The list is rebuilt whenever a piece is added, removed or put back.
function renderObjectList(){if(!objectListReady)return;
$('inventory-count').textContent=inventoryItems().length;
for(const box of listGroups.values())box.querySelectorAll('button').forEach(row=>row.remove());
for(const object of movableObjects){const {id,label,removed}=object.userData.furniture,row=document.createElement('button');row.dataset.id=id;row.dataset.search=label.toLowerCase();
if(removed){row.className='removed-row';const name=document.createElement('span'),action=document.createElement('em');name.textContent=label;action.textContent='Remettre';row.append(name,action);row.onclick=()=>putBack(object);listGroups.get('Retirés').append(row);continue;}
row.textContent=label;row.classList.toggle('active',object===selectedFurniture);
// On a phone the sheet closes, so the piece and its toolbar are in view.
row.onclick=()=>{if(grouping&&selectedFurniture&&object!==selectedFurniture){toggleInGroup(object);return;}selectFurniture(object);if(compactLayout.matches)inspector.classList.remove('open');if(!roaming())flyTo(object.position.clone(),.8,5);};listGroups.get(groupOf(id)).append(row);}
filterObjectList();if($('pax-target').options.length)syncPax();}
$('object-list').append(...listGroups.values());
const filterObjectList=$('object-search').oninput=()=>{const text=$('object-search').value.trim().toLowerCase();for(const box of listGroups.values()){let any=false;for(const row of box.querySelectorAll('button')){row.hidden=!!text&&!row.dataset.search.includes(text);any=any||!row.hidden;}box.hidden=!any;}};
objectListReady=true;renderObjectList();
$('deselect-object').onclick=()=>selectFurniture(null);$('bar-duplicate').onclick=$('duplicate-object').onclick=()=>duplicateSelected();$('bar-delete').onclick=$('delete-object').onclick=()=>deleteSelected();$('bar-group').onclick=()=>setGrouping(!grouping);$('bar-ungroup').onclick=()=>ungroupSelected();
window.addEventListener('keydown',e=>{if(!selectedFurniture||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deleteSelected();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();duplicateSelected();}});
$('bar-rotate-left').onclick=()=>rotateSelected(-15);$('bar-rotate-right').onclick=()=>rotateSelected(15);$('bar-close').onclick=()=>selectFurniture(null);$('bar-reset').onclick=()=>$('reset-object').click();
$('bar-edit').onclick=()=>{placedView(!selectedFurniture?.userData.pax);showPanel('layout',true);$('pax-options').open=!!selectedFurniture?.userData.pax;};
function moveSelected(dx,dz){if(!selectedFurniture)return;rememberLayout();selectedFurniture.position.x=THREE.MathUtils.clamp(selectedFurniture.position.x+dx,-2,16);selectedFurniture.position.z=THREE.MathUtils.clamp(selectedFurniture.position.z+dz,-2,11);syncObjectFields();saveLayout();}
function rotateSelected(degrees){if(!selectedFurniture)return;rememberLayout();selectedFurniture.rotation.y=THREE.MathUtils.degToRad((normalizedAngle(selectedFurniture.rotation.y)+degrees+360)%360);syncObjectFields();saveLayout();}
for(const [id,axis,min,max]of[['object-x','x',-2,16],['object-z','z',-2,11]])$(id).onchange=()=>{if(!selectedFurniture)return;const value=Number($(id).value);if($(id).value.trim()===''||!Number.isFinite(value)){syncObjectFields();return}rememberLayout();selectedFurniture.position[axis]=THREE.MathUtils.clamp(value,min,max);syncObjectFields();saveLayout();};
$('object-angle').oninput=()=>{if(!selectedFurniture)return;if(!rotationGesture){rememberLayout();rotationGesture=true;}selectedFurniture.rotation.y=THREE.MathUtils.degToRad(Number($('object-angle').value));syncObjectFields();saveLayout();};$('object-angle').onchange=()=>rotationGesture=false;
$('rotate-left').onclick=()=>rotateSelected(-15);$('rotate-right').onclick=()=>rotateSelected(15);$('flip-object').onclick=()=>rotateSelected(180);
document.querySelectorAll('[data-nudge]').forEach(button=>button.onclick=()=>{const [dx,dz]=button.dataset.nudge.split(',').map(Number);moveSelected(dx*.1,dz*.1);});
$('reset-object').onclick=()=>{if(!selectedFurniture)return;rememberLayout();const {x,z,angle}=selectedFurniture.userData.furniture.original;selectedFurniture.position.set(x,0,z);selectedFurniture.rotation.y=angle;syncObjectFields();saveLayout();};
$('reset-layout').onclick=()=>{
 rememberLayout();endTool();selectFurniture(null);
 restoreSnapshot(initialFurniture);
 setTableLength(false,false);
 saveLayout();toast('Mobilier d’origine rétabli · Annuler pour revenir en arrière');
};
$('undo-layout').onclick=()=>{const previous=layoutHistory.pop();if(previous){if(previous.pax)setPax(previous.pax);restoreSnapshot(previous,false);if(typeof previous.table==='boolean')setTableLength(previous.table,false);syncObjectFields();saveLayout();}setUndo(layoutHistory.length>0);};$('undo-top').onclick=()=>$('undo-layout').click();

// Selection gizmo: an oriented frame around the piece, drawn over everything.
function localBounds(object){
if(object.userData.bounds)return object.userData.bounds;
const box=new THREE.Box3(),inverse=new THREE.Matrix4(),relative=new THREE.Matrix4(),corner=new THREE.Vector3();object.updateWorldMatrix(true,true);inverse.copy(object.matrixWorld).invert();
object.traverse(mesh=>{if(!mesh.isMesh)return;for(let p=mesh;p&&p!==object;p=p.parent)if(!p.visible)return;const g=mesh.isInstancedMesh?mesh:mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();relative.multiplyMatrices(inverse,mesh.matrixWorld);
for(const x of [g.boundingBox.min.x,g.boundingBox.max.x])for(const y of [g.boundingBox.min.y,g.boundingBox.max.y])for(const z of [g.boundingBox.min.z,g.boundingBox.max.z])box.expandByPoint(corner.set(x,y,z).applyMatrix4(relative));});
return object.userData.bounds=box;
}
function makeFrame(colour,strong){const material=opacity=>new THREE.LineBasicMaterial({color:colour,transparent:true,opacity,depthTest:false,toneMapped:false}),group=new THREE.Group();
const base=new THREE.LineLoop(new THREE.BufferGeometry(),material(strong?1:.75)),cage=new THREE.LineSegments(new THREE.BufferGeometry(),material(strong?.38:.2));
const fill=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:colour,transparent:true,opacity:strong?.14:.07,depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));fill.rotation.x=-Math.PI/2;
group.add(fill,cage,base);group.renderOrder=90;group.visible=false;overlay.add(group);
group.fit=object=>{const b=localBounds(object),pad=.05,x0=b.min.x-pad,x1=b.max.x+pad,z0=b.min.z-pad,z1=b.max.z+pad,y1=Math.max(.05,b.max.y+.02),y0=.012;
base.geometry.setFromPoints([[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>new THREE.Vector3(x,y0,z)));
const points=[];for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])points.push(new THREE.Vector3(x,y0,z),new THREE.Vector3(x,y1,z));const top=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];top.forEach(([x,z],i)=>{const [nx,nz]=top[(i+1)%4];points.push(new THREE.Vector3(x,y1,z),new THREE.Vector3(nx,y1,nz));});cage.geometry.setFromPoints(points);
fill.scale.set(x1-x0,z1-z0,1);fill.position.set((x0+x1)/2,y0,(z0+z1)/2);group.position.copy(object.position);group.rotation.y=object.rotation.y;group.visible=true;};
return group;}
const selectionFrame=makeFrame(0x2f7df6,true),hoverFrame=makeFrame(0x2f7df6,false);
// Screen position of a world point, in viewport pixels; null when behind the camera.
const projected=new THREE.Vector3();
function toScreen(point){const rect=wrap.getBoundingClientRect();projected.copy(point).project(camera);if(projected.z>1||projected.z<-1)return null;return {x:(projected.x*.5+.5)*rect.width,y:(-projected.y*.5+.5)*rect.height,width:rect.width,height:rect.height};}
// The menu of the selected piece or surface is a fixed panel at the right of the view
// (a strip above the sheet on phones). It does not float over the model.
function placeBar(bar){if(bar.hidden)return;bar.classList.add('docked');bar.style.left=bar.style.top='';}
function updateHandles(){
const object=selectedFurniture&&furn.visible&&effectivelyVisible(selectedFurniture)?selectedFurniture:null,handle=$('rotate-handle');
if(object){selectionFrame.fit(object);const b=localBounds(object),reach=b.max.z+.34,spot=toScreen(new THREE.Vector3(object.position.x+Math.sin(object.rotation.y)*reach,object.position.y+.02,object.position.z+Math.cos(object.rotation.y)*reach));handle.hidden=!spot||!!roaming()||(furnitureDrag&&!furnitureDrag.turning);if(spot){handle.style.left=spot.x+'px';handle.style.top=spot.y+'px';}
placeBar($('selection-bar'),new THREE.Vector3(object.position.x,b.max.y,object.position.z),26);}
else{selectionFrame.visible=false;handle.hidden=true;}
$('selection-bar').classList.toggle('dragging',!!furnitureDrag);
if(hoveredFurniture&&hoveredFurniture!==selectedFurniture&&furn.visible)hoverFrame.fit(hoveredFurniture);else hoverFrame.visible=false;
placeBar($('surface-bar'),surfaceAnchor,34);
}

// ---------- Pointer: a still click selects, dragging the selected piece moves it,
// pressing and holding any piece grabs it, and everything else orbits the camera.
const editorCanvas=renderer.domElement,HOLD_TO_GRAB=360;let press=null,lastTap=null,hoverStamp=0;
function beginFurnitureDrag(event,hit,late=false){
transition=null;spin=null;controls.enabled=false;selectFurniture(hit.object);
furnitureDrag={pointerId:event.pointerId,object:hit.object,startX:event.clientX,startY:event.clientY,plane:new THREE.Plane(new THREE.Vector3(0,1,0),-hit.point.y),point:hit.point.clone(),origin:hit.object.position.clone(),before:layoutSnapshot(),moved:late,late,turning:false};
if(!late)editorCanvas.setPointerCapture(event.pointerId);editorCanvas.style.cursor='grabbing';invalidate(false);
}
function tapSelect(event,additive){
if(editingTab('materials')){
 const surface=surfaceAt(event);
 if(brush){paintAt(surface?.key);return;}
 if(surface){
   surfaceAnchor=surface.point;
   if(wallGroups[surface.key])selectWallGroup(surface.key,additive);
   else if(surfaceMeta[surface.key])selectSurface(surface.key,additive);
   else focusSurface(surface.key);
 }else if(!additive){clearSurfaceSelection();surfaceUI();}
 return;
}
if(!editingTab('layout'))return;
const hit=pickFurniture(event);
if(hit&&selectedFurniture&&(grouping||additive)&&hit.object!==selectedFurniture){toggleInGroup(hit.object);return;}
if(hit){selectFurniture(hit.object);if(compactLayout.matches)inspector.classList.remove('open');return;}if(grouping){setGrouping(false);return;}
if(!additive){
 selectFurniture(null);
 scene.updateMatrixWorld(true);
 rayFromPointer(event);
 const fixed=pickRay.intersectObjects([architecture,furn,roof,boxRoof,joists,beam],true).find(solidHit);
 if(fixed?.object.parent?.userData.pax){
  paxTarget=fixed.object.parent.userData.pax.id;syncPax();
  placedView(false);
  showPanel('layout',true);
  $('pax-options').open=true;
 }
}
}
editorCanvas.addEventListener('pointerdown',event=>{
if(intro||roaming()||event.button!==0||!event.isPrimary||furnitureDrag){press=null;return;}
press={id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now(),stamp:event.timeStamp,moved:0,shift:event.shiftKey,timer:0};
if(tool?.id){
 event.preventDefault();event.stopImmediatePropagation();
 editorCanvas.setPointerCapture(event.pointerId);
 press.placing=true;aimTool(event);return;
}
if(tool||event.shiftKey||!editingTab('layout'))return;
const hit=pickFurniture(event);
if(hit&&!grouping&&hit.object===selectedFurniture){event.preventDefault();event.stopImmediatePropagation();beginFurnitureDrag(event,hit);return;}
// Holding still on a piece arms a grab; the drag itself starts with the next movement.
if(hit&&event.pointerType!=='mouse')press.timer=setTimeout(()=>{if(press&&press.moved<8&&!furnitureDrag){press.armed=hit;press.restore=selectedFurniture;navigator.vibrate?.(12);selectFurniture(hit.object);}},HOLD_TO_GRAB);
},true);
editorCanvas.addEventListener('pointermove',event=>{
if(tool&&(!event.buttons||press?.placing)){aimTool(event);return;}
if(furnitureDrag&&event.pointerId===furnitureDrag.pointerId&&!furnitureDrag.turning){
const drag=furnitureDrag;if(!drag.late){event.preventDefault();event.stopImmediatePropagation();}if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<4)return;
rayFromPointer(event);const point=pickRay.ray.intersectPlane(drag.plane,new THREE.Vector3());if(!point)return;
let x=drag.origin.x+point.x-drag.point.x,z=drag.origin.z+point.z-drag.point.z;
if(tabletopDevice(drag.object.userData.furniture.of)){
 const ray=pickRay.ray.clone();
 ray.origin.sub(drag.point).add(drag.origin);
 const floor=ray.intersectPlane(floorPlane,new THREE.Vector3());
 if(!floor)return;
 ({x,z}=devicePoint(floor,ray,drag.object.userData.furniture.of,drag.object.rotation.y));
}else if($('object-snap').checked){x=Math.round(x/.05)*.05;z=Math.round(z/.05)*.05;}
drag.object.position.set(THREE.MathUtils.clamp(x,-2,16),0,THREE.MathUtils.clamp(z,-2,11));drag.moved=true;drag.travelled=true;syncObjectFields();invalidate();return;}
if(press&&event.pointerId===press.id){press.moved=Math.max(press.moved,Math.hypot(event.clientX-press.x,event.clientY-press.y));if(press.moved>8)clearTimeout(press.timer);
if(press.armed&&press.moved>3){
// Input that was really a quick drag (the page was busy and the timer won the race) stays an orbit.
if(event.timeStamp-press.stamp<HOLD_TO_GRAB-40){selectFurniture(press.restore);press.armed=null;}
else{beginFurnitureDrag({pointerId:press.id,clientX:press.x,clientY:press.y},press.armed,true);press.armed=null;press.grabbed=true;}}}
else if(!event.buttons&&event.pointerType==='mouse'&&!roaming()&&editingTab('layout')){const now=performance.now();if(now-hoverStamp<60)return;hoverStamp=now;const object=pickFurniture(event)?.object||null;editorCanvas.style.cursor=object?(object===selectedFurniture?'grab':'pointer'):'';if(object!==hoveredFurniture){hoveredFurniture=object;invalidate(false);}}
},true);
function finishFurnitureDrag(event,cancel=false){if(!furnitureDrag||event.pointerId!==furnitureDrag.pointerId||furnitureDrag.turning)return false;const drag=furnitureDrag;if(!drag.late)event.stopImmediatePropagation();furnitureDrag=null;if(cancel)restoreSnapshot(drag.before);else if(drag.travelled){rememberLayout(drag.before);saveLayout();}controls.enabled=true;editorCanvas.style.cursor='';if(!drag.late&&editorCanvas.hasPointerCapture(event.pointerId))editorCanvas.releasePointerCapture(event.pointerId);syncObjectFields();invalidate();return true;}
editorCanvas.addEventListener('pointerup',event=>{
finishFurnitureDrag(event);const start=press;press=null;clearTimeout(start?.timer);
if(start?.placing&&event.pointerId===start.id&&tool?.id){
 event.stopImmediatePropagation();
 const r=editorCanvas.getBoundingClientRect();
 if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)useTool(event);
 return;
}
if(!start||event.pointerId!==start.id||start.grabbed||start.armed||roaming()||start.moved>6||Math.hypot(event.clientX-start.x,event.clientY-start.y)>6||performance.now()-start.time>450)return;
const now=performance.now();
if(tool){useTool(event);return;}
if(!brush&&!start.shift&&!editingTab('materials')&&useFitting(event)){lastTap=null;return;}
if(!editingTab('materials')&&!brush&&lastTap&&now-lastTap.t<380&&Math.hypot(event.clientX-lastTap.x,event.clientY-lastTap.y)<30){lastTap=null;focusAt(event);return;}lastTap={t:now,x:event.clientX,y:event.clientY};
tapSelect(event,start.shift);
},true);
for(const type of ['pointercancel','lostpointercapture'])editorCanvas.addEventListener(type,event=>{clearTimeout(press?.timer);if(press?.placing&&event.pointerId===press.id)press=null;if(furnitureDrag&&!furnitureDrag.late)finishFurnitureDrag(event,type==='pointercancel');},true);
editorCanvas.addEventListener('pointerleave',()=>{if(hoveredFurniture){hoveredFurniture=null;invalidate(false);}});
// Turning handle: the piece faces wherever the handle is dragged around it.
const rotateHandle=$('rotate-handle');
rotateHandle.addEventListener('pointerdown',event=>{if(!selectedFurniture||event.button!==0)return;event.preventDefault();rotateHandle.setPointerCapture(event.pointerId);furnitureDrag={pointerId:event.pointerId,object:selectedFurniture,before:layoutSnapshot(),turning:true,travelled:false};rotateHandle.classList.add('active');});
rotateHandle.addEventListener('pointermove',event=>{const drag=furnitureDrag;if(!drag?.turning||event.pointerId!==drag.pointerId)return;rayFromPointer(event);const point=pickRay.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-drag.object.position.y),new THREE.Vector3());if(!point)return;const dx=point.x-drag.object.position.x,dz=point.z-drag.object.position.z;if(Math.hypot(dx,dz)<.08)return;let angle=Math.atan2(dx,dz);if(!event.shiftKey){const step=THREE.MathUtils.degToRad($('object-snap').checked?5:1);angle=Math.round(angle/step)*step;}drag.object.rotation.y=angle;drag.travelled=true;syncObjectFields();invalidate();});
for(const type of ['pointerup','pointercancel'])rotateHandle.addEventListener(type,event=>{const drag=furnitureDrag;if(!drag?.turning||event.pointerId!==drag.pointerId)return;furnitureDrag=null;rotateHandle.classList.remove('active');if(type==='pointercancel')restoreSnapshot(drag.before);else if(drag.travelled){rememberLayout(drag.before);saveLayout();}syncObjectFields();invalidate();});
window.addEventListener('keydown',event=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||!selectedFurniture||furnitureDrag)return;if(roaming()){if(event.key==='Escape'){event.preventDefault();selectFurniture(null);}return;}const step=event.shiftKey?.01:.1;if(event.key==='Escape'){selectFurniture(null);return}const moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};if(moves[event.key]){event.preventDefault();moveSelected(...moves[event.key]);}else if(event.key.toLowerCase()==='r'){event.preventDefault();rotateSelected(event.shiftKey?-15:15);}else if((event.metaKey||event.ctrlKey)&&event.key==='z'){event.preventDefault();$('undo-layout').click();}});
window.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;if(closeMenus())return;if((selectedSurfaces.size||focusedSurface)&&!selectedFurniture){e.preventDefault();clearSurfaceSelection();surfaceUI();}});


// ---------- Complete local recovery and portable design export/import.
let designReady=false,applyingDesign=false,designSaveTimer=null,designEpoch=0,previousDesign=null;
function paxSwatches(container,keys,selected,change){
 const chips=keys.map(key=>{
  const [name,colour]=paxFinishes[key],button=document.createElement('button');
  button.title=name;button.setAttribute('aria-label',name);
  button.style.backgroundColor=colour;
  button.setAttribute('aria-pressed',String(key===selected));
  button.onclick=()=>change(key);
  return button;
 });
 $(container).replaceChildren(...chips);
}
function paxLabel(value){
 const [door,finish]=value.split('-');
 return door+' · '+paxFinishes[finish][0];
}
function paxRoots(){
 const roots=new Map();
 for(const parent of [furn,architecture])parent.traverse(o=>{
  if(!o.userData.pax)return;
  const id=o.userData.furniture?.id||o.userData.pax.id;
  if(id)roots.set(id,o);
 });
 return roots;
}
function syncPax(){
 const roots=paxRoots(),options=[];
 for(const [id,root] of roots){
  const piece=root.userData.furniture;
  if(!piece?.removed)options.push(new Option(piece?.label||root.userData.pax.label,id));
 }
 const picker=$('pax-target');
 picker.replaceChildren(...options);
 if(!options.some(o=>o.value===paxTarget))paxTarget=picker.value;
 picker.value=paxTarget;
 const spec=roots.get(paxTarget).userData.pax;
 $('pax-narrow').hidden=document.querySelector('label[for="pax-narrow"]').hidden=!spec.modules.includes(.75);
 $('pax-frames').hidden=$('pax-frame-label').parentElement.hidden=!!spec.frontOnly;
 const style=wardrobeStyle(paxTarget);
 const {frame,door,finish,narrow}=style;
 const sample=$('pax-sample'),[,count,type]=paxDoors[door];
 sample.style.backgroundColor=paxFinishes[finish][1];
 sample.style.borderColor=paxFinishes[frame][1];
 sample.dataset.type=type||'flat';
 sample.replaceChildren(...Array.from({length:count},()=>document.createElement('i')));
 $('pax-model').value=door;
 $('pax-frame-label').textContent=paxFinishes[frame][0];
 $('pax-finish-label').textContent=paxFinishes[finish][0];
 paxSwatches('pax-frames',paxFrames,frame,key=>changePax({frame:key}));
 paxSwatches('pax-finishes',paxDoors[door][0],finish,key=>changePax({finish:key}));
 $('pax-narrow').options[0].textContent='Auto · '+paxLabel(quarterFront({...style,narrow:'auto'}));
 $('pax-narrow').value=narrow;
}
function setPax(style){
 const previous=paxStyle;
 paxStyle={...style};
 for(const [id,root] of paxRoots()){
  const before=previous.byId?.[id]||previous,after=wardrobeStyle(id);
  if(Object.keys(defaultPax).some(k=>before[k]!==after[k]))pax.populate(root,after);
 }
 laundryParts();syncPax();play.dirty=true;invalidate();
}
function changePax(change){
 endTool();rememberLayout();
 setPax({...paxStyle,byId:{...paxStyle.byId,[paxTarget]:{...wardrobeStyle(paxTarget),...change}}});
 queueDesignSave();
}
$('pax-target').onchange=e=>{paxTarget=e.target.value;syncPax();};
$('pax-options').ontoggle=()=>{if($('pax-options').open)syncPax();};
$('pax-all').onclick=()=>{
 if(!confirm('Appliquer cette finition à toutes les armoires ?'))return;
 endTool();rememberLayout();setPax(wardrobeStyle(paxTarget));queueDesignSave();
};
for(const door of Object.keys(paxDoors))$('pax-model').add(new Option(door,door));
for(const option of narrowFronts)$('pax-narrow').add(new Option(paxLabel(option),option));
$('pax-model').onchange=e=>{
 const door=e.target.value,colours=paxDoors[door][0];
 changePax({door,finish:colours.includes(wardrobeStyle(paxTarget).finish)?wardrobeStyle(paxTarget).finish:colours[0]});
};
$('pax-narrow').onchange=e=>changePax({narrow:e.target.value});
syncPax();

const designSpec={surfaces:Object.keys(defaults),surfaceDefaults:Object.fromEntries(Object.keys(surfaceMeta).map(key=>[key,defaults[key]])),surfaceParents,finishes:catalog.map(f=>f.id),furnitureIds:movableObjects.filter(o=>!o.userData.furniture.of).map(o=>o.userData.furniture.id),copyBases:[...furnitureFactories.keys()],retiredFurnitureIds,furnitureDefaults:Object.fromEntries(movableObjects.map(o=>[o.userData.furniture.id,{...o.userData.furniture.original}]))};
const designStorage=new Promise((resolve,reject)=>{try{const request=indexedDB.open('ivry-designs',1);request.onupgradeneeded=()=>request.result.createObjectStore('designs');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(new Error('Fermez les autres onglets de l’éditeur et réessayez.'));}catch(error){reject(error)}});
designStorage.catch(()=>{});
async function designStore(action,key,value){
 const db=await designStorage;
 return new Promise((resolve,reject)=>{
  const mode=action==='delete'||action==='readwrite'?'readwrite':'readonly';
  const tx=db.transaction('designs',mode),store=tx.objectStore('designs');
  let req;
  switch(action){
   case 'readwrite':req=store.put(value,key);break;
   case 'delete':req=store.delete(key);break;
   case 'list':req=store.getAll(key);break;
   default:req=store.get(key);
  }
  tx.oncomplete=()=>resolve(req.result);
  tx.onerror=()=>reject(tx.error);
  tx.onabort=()=>reject(tx.error||new Error('Enregistrement interrompu'));
 });
}
function captureDesign(){const textures={},sources=new Map();for(const [key,texture]of Object.entries(customTextures)){if(!texture.userData.exportData)texture.userData.exportData=texture.image.toDataURL('image/webp',.86);const data=texture.userData.exportData;textures[key]=sources.has(data)?'@'+sources.get(data):data;if(!sources.has(data))sources.set(data,key);}return validateDesign({pax:paxStyle,format:DESIGN_FORMAT,version:1,units:'metres',materials:structuredClone(state),recentColours:[...recentColours],furnitureColours:structuredClone(Object.fromEntries(Object.entries(furnitureColours).filter(([id])=>furnitureParts.has(id)))),textures,furniture:layoutSnapshot(),ceilings:{box:boxH,main:mainH},...(sophia.userData.pose==='stand'?{}:{figure:{pose:sophia.userData.pose}}),diningTable:{extended:diningTable.userData.extending.extended}},designSpec);}
function queueDesignSave(){if(applyingDesign)return;designEpoch++;if(!designReady)return;window.ivrySharing?.changed();clearTimeout(designSaveTimer);$('design-status').textContent='Création d’une copie de secours…';designSaveTimer=setTimeout(()=>saveCompleteDesign(false),650);}
async function saveCompleteDesign(notify=true){clearTimeout(designSaveTimer);try{await designStore('readwrite','current',{design:captureDesign(),savedAt:new Date().toISOString(),sharedBase:window.ivrySharing?.base()||null});$('design-status').textContent='Brouillon enregistré à '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'. Exportez un fichier pour conserver une copie.';if(notify)toast('Projet enregistré sur cet appareil');return true;}catch(error){$('design-status').textContent='Échec de l’enregistrement local · '+error.message+'. Exportez le projet pour conserver vos modifications.';if(notify)toast('Enregistrement local impossible. Exportez le projet.');return false;}}
function decodeDesignTexture(data){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{if(image.width>4096||image.height>4096){reject(new Error('Une texture dépasse 4 096 pixels.'));return}const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;texture.userData.exportData=data;resolve(texture)};image.onerror=()=>reject(new Error('Une texture est illisible.'));image.src=data;});}
async function applyCompleteDesign(input,{markChanged=true}={}){
const design=validateDesign(input,designSpec),startEpoch=designEpoch,decoded=new Map();const entries=await Promise.all(Object.keys(design.textures).map(async key=>{const data=resolveDesignTexture(design.textures,key);if(!decoded.has(data))decoded.set(data,decodeDesignTexture(data));const source=await decoded.get(data);return[key,source.clone()];}));for(const promise of decoded.values())(await promise).dispose();
if(designEpoch!==startEpoch){entries.forEach(([,texture])=>texture.dispose());throw new Error('Le projet a changé pendant le chargement. Réessayez.');}
applyingDesign=true;
try{paintHistory.length=0;$('undo-paint').disabled=true;setPax(design.pax||defaultPax);furnitureColours=structuredClone(design.furnitureColours||{});for(const [id,parts] of furnitureParts)applyFurnitureColours(parts,furnitureColours[id]);state=structuredClone(design.materials);for(const key of Object.keys(state))if(unchosen(key,state[key]))state[key]=structuredClone(defaults[key]);recentColours=design.recentColours||recentColours;for(const m of Object.values(state))if(m.tint!=='#ffffff'&&!recentColours.includes(m.tint))recentColours=[...recentColours,m.tint].slice(0,12);renderRecentColours();for(const key of Object.keys(customTextures))delete customTextures[key];for(const [key,texture]of entries){texture.needsUpdate=true;customTextures[key]=texture;}Object.keys(state).forEach(applyMaterial);restoreSnapshot(tidyDiningLayout(design.furniture,design.diningTable?.extended));if(!design.furniture.find(item=>item.id==='person'&&item.pose))setPose(design.figure?.pose||'stand',false,sophia);setTableLength(design.diningTable?.extended??false,false);$('box-height').value=[2.9,2.55].includes(design.ceilings.box)?2.48:design.ceilings.box;$('main-height').value=design.ceilings.main;heights();surfaceUI();syncObjectFields();furnitureColourUI();layoutHistory.length=0;setUndo(false);paintHistory.length=0;$('undo-paint').disabled=true;try{localStorage.setItem('ivry-recent-colours-v1',JSON.stringify(recentColours));localStorage.setItem('ivry-finishes-v1',JSON.stringify(state));storeLayout();}catch{}}
finally{applyingDesign=false;}
invalidate();if(markChanged)queueDesignSave();
}
function downloadDesign(){try{const file={...captureDesign(),exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ivry-design-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('design-status').textContent='Projet exporté avec mobilier, finitions, textures et hauteurs sous plafond.';}catch(error){$('design-status').textContent='Échec de l’export · '+error.message;}}
// The manual save is independent of the draft that autosave and shared sync update.
const designDialog=$('save-dialog');
// One IndexedDB key per layout keeps saves independent across tabs.
const layoutPrefix='layout:';
const layoutName=$('layout-name'),layoutList=$('named-layouts');
const layoutKey=name=>layoutPrefix+name.normalize('NFC').toLowerCase();
function currentArrangement(){
 return {furniture:layoutSnapshot(),diningTable:{extended:diningTable.userData.extending.extended}};
}
function loadArrangement(record,preset=false){
 const current=currentArrangement();
 const peopleIds=new Set(people.map(o=>o.userData.furniture.id));
 const furniture=preset?record.furniture:record.furniture.filter(item=>!peopleIds.has(item.id))
  .concat(current.furniture.filter(item=>peopleIds.has(item.id)));
 const layout=validateDesign({...defaultDesign(),furniture,diningTable:record.diningTable},designSpec);
 rememberLayout(current.furniture);
 endTool();
 selectFurniture(null);
 restoreSnapshot(layout.furniture,false);
 setTableLength(layout.diningTable.extended,false);
 saveLayout();
 designDialog.close();
 toast('Chargement effectué · '+record.name+' · Annuler pour revenir en arrière');
}
function presetPreview(preset){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','8.53 3.25 5.55 5.55');
 svg.setAttribute('aria-hidden','true');
 function rect(x,z,w,d,a,fill){
  const node=document.createElementNS(svg.namespaceURI,'rect');
  for(const [key,val] of Object.entries({x:x-w/2,y:z-d/2,width:w,height:d,rx:.08,fill,transform:'rotate('+(-a*180/Math.PI)+' '+x+' '+z+')'}))node.setAttribute(key,val);
  svg.append(node);
 }
 rect(11.25,6,5.25,5.33,0,'#f3efe6');
 rect(9.47,3.54,1.63,.43,0,'#c7bca9');
 rect(13.04,3.42,1.83,.24,0,'#c7bca9');
 const shapes={
  'rug-beads':[1.6,2.3,'#e1d6c3'],'sofa-carmo':[2.32,.91,'#596f59'],'sofa-togo':[1.31,1.02,'#ae513b'],
  'coffee-table':[.555,1.105,'#afc6c3'],'dining-table':[.9,preset.extended?2.4:1.2,'#ac7948'],
  chair:[.49,.54,'#635042']
 };
 const {furniture}=livingArrangement(preset,[]);
 for(const [key,[w,d,fill]] of Object.entries(shapes))for(const item of furniture){
  if(!item.removed&&item.id.startsWith(key))rect(item.x,item.z,w,d,item.angle,fill);
 }
 return svg;
}
for(const preset of livingPresets){
 const button=document.createElement('button'),label=document.createElement('span'),name=document.createElement('strong');
 name.textContent=preset.name;
 label.append(name,preset.note);
 button.append(presetPreview(preset),label);
 button.onclick=()=>designAction(async()=>{
  const current=currentArrangement();
  const backup='Avant les variantes du séjour',key=layoutKey(backup);
  if(!await designStore('readonly',key))await designStore('readwrite',key,{...current,name:backup,savedAt:Date.now()});
  loadArrangement(livingArrangement(preset,current.furniture),true);
 });
 $('living-presets').append(button);
}
async function renderLayouts(){
 const records=await designStore('list',IDBKeyRange.bound(layoutPrefix,layoutPrefix+'\uffff'));
 layoutList.replaceChildren();
 $('layout-count').textContent=records.length||'';
 for(const record of records.sort((a,b)=>b.savedAt-a.savedAt)){
  const row=document.createElement('div'),label=document.createElement('div');
  const name=document.createElement('strong'),stamp=document.createElement('small');
  name.textContent=record.name;
  stamp.textContent=new Date(record.savedAt).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
  label.append(name,stamp);
  row.append(label);
  function action(title,fn){
   const button=document.createElement('button');
   button.textContent=title;
   button.setAttribute('aria-label',title+' '+record.name);
   button.onclick=()=>designAction(fn);
   row.append(button);
  }
  action('Charger',()=>loadArrangement(record));
  action('Actualiser',()=>saveArrangement(record.name));
  action('Supprimer',async()=>{
   if(!confirm('Supprimer « '+record.name+' » de ce navigateur ?'))return;
   await designStore('delete',layoutKey(record.name));
   await renderLayouts();
   $('layout-message').textContent='Suppression de « '+record.name+' ».';
  });
  layoutList.append(row);
 }
}
async function saveArrangement(name){
 const key=layoutKey(name);
 if(await designStore('readonly',key)&&!confirm('Remplacer « '+name+' » par la disposition actuelle ?'))return;
 await designStore('readwrite',key,{name,savedAt:Date.now(),...currentArrangement()});
 layoutName.value='';
 await renderLayouts();
 $('layout-message').textContent='Enregistrement de « '+name+' » dans ce navigateur.';
}
$('layout-entry').onsubmit=event=>{
 event.preventDefault();
 const name=layoutName.value.trim();
 if(name)designAction(()=>saveArrangement(name));
 else{layoutName.focus();$('layout-message').textContent='Donnez un nom à la disposition.';}
};
function showLocalSave(record){
 $('load-local').disabled=!record;
 $('local-stamp').textContent=record?'Enregistré dans ce navigateur · '+new Date(record.savedAt).toLocaleString('fr-FR'):'Aucune sauvegarde locale.';
}
async function openDesigns(){
 closeMenus();
 endTool();
 $('layout-message').textContent='';
 designDialog.showModal();
 designDialog.scrollTop=0;
 $('design-actions').disabled=true;
 try{
  await designRecovery;
  showLocalSave(await designStore('readonly','manual'));
  await renderLayouts();
 }catch{
  $('load-local').disabled=$('save-local').disabled=true;
  $('local-stamp').textContent='Stockage indisponible. Exportez un fichier JSON pour conserver le projet.';
 }finally{$('design-actions').disabled=false;}
}
$('save-share').onclick=$('open-designs').onclick=openDesigns;
$('close-save').onclick=()=>designDialog.close();
$('export-design').onclick=downloadDesign;
$('import-design').onclick=()=>$('design-file').click();

async function designAction(action){
 $('design-actions').disabled=true;
 try{await action();}
 catch(error){
  const message=error.message;
  $('design-status').textContent=/^(Invalid |Unknown |The |Choose |Missing |Unsupported |Cyclic )/.test(message)
   ? 'Projet incompatible ou incomplet. Choisissez un fichier exporté depuis Ivry.' : message;
 }
 finally{$('design-actions').disabled=false;}
}
$('save-local').onclick=()=>designAction(async()=>{
 if(!$('load-local').disabled&&!confirm('Remplacer la sauvegarde locale par ce projet ?'))return;
 const record={design:captureDesign(),savedAt:new Date().toISOString()};
 await designStore('readwrite','manual',record);
 showLocalSave(record);
 $('design-status').textContent='Projet enregistré localement. La sauvegarde automatique ne modifiera pas cette copie.';
});
function defaultDesign(){
 return {format:DESIGN_FORMAT,version:1,units:'metres',materials:structuredClone(defaults),
  textures:{},furniture:initialFurniture,pax:structuredClone(homePax),furnitureColours:structuredClone(homeColours),recentColours:[],
  diningTable:{extended:false},ceilings:{box:2.48,main:4}};
}
async function replaceDraft(input,message,undo=false){
 const before=captureDesign();
 await applyCompleteDesign(input);
 resetPicking();
 previousDesign=undo?null:before;
 $('undo-design').hidden=undo;
 const stored=await saveCompleteDesign(false);
 $('design-status').textContent=message+(stored?'':' Copie de secours impossible. Exportez un fichier avant de quitter.');
}
$('load-local').onclick=()=>designAction(async()=>{
 const saved=await designStore('readonly','manual');
 if(!saved?.design){showLocalSave(null);throw new Error('Aucune sauvegarde locale.');}
 await replaceDraft(saved.design,'Sauvegarde locale chargée.');
});
$('load-default').onclick=()=>designAction(async()=>{
 if(!confirm('Remplacer le brouillon par l’appartement d’origine ? Votre sauvegarde locale et le projet partagé seront conservés.'))return;
 await replaceDraft(defaultDesign(),'Projet d’origine chargé.');
 for(const mover of movers)if(mover.open)mover.toggle();
 for(const root of paxRoots().values())for(const pivot of root.children)if(pivot.userData.hinge?.open)toggleFront(pivot);
 if($('laundry-open').checked)$('laundry-open').click();
 resetLighting();
});
$('undo-design').onclick=()=>designAction(async()=>{
 if(previousDesign)await replaceDraft(previousDesign,'Brouillon précédent restauré.',true);
});
$('design-file').onchange=()=>designAction(async()=>{
 const file=$('design-file').files[0];
 $('design-file').value='';
 if(!file)return;
 if(file.size>MAX_DESIGN_BYTES)throw new Error('Choisissez un fichier de moins de 8 Mo.');
 let input;
 try{input=JSON.parse(await file.text());}catch{throw new Error('Choisissez un fichier JSON valide.');}
 await replaceDraft(input,'Projet importé dans le brouillon.');
});
// Keep editor shortcuts from moving or deleting a selected piece behind the dialog.
window.addEventListener('keydown',event=>{
 if($('inventory').open)event.stopImmediatePropagation();
 else if(designDialog.open||$('electrical').open)event.stopPropagation();
},true);
window.addEventListener('beforeunload',()=>{if(designReady&&!applyingDesign)saveCompleteDesign(false);});
window.ivryDesign={capture:captureDesign,apply:applyCompleteDesign,saveLocal:saveCompleteDesign,validate:input=>validateDesign(input,designSpec),fingerprint:designFingerprint,get epoch(){return designEpoch},get busy(){return !!furnitureDrag||applyingDesign||$('inventory').open||$('design-actions').disabled}};
const recoveryEpoch=designEpoch;
const designRecovery=designStore('readonly','current').then(async saved=>{if(saved?.design&&designEpoch===recoveryEpoch&&!furnitureDrag){await applyCompleteDesign(saved.design,{markChanged:false});$('design-status').textContent='Projet récupéré sur cet appareil.';return{hasDraft:true,base:saved.sharedBase||null};}return{hasDraft:false,base:null};}).catch(error=>{$('design-status').textContent='Récupération locale impossible · '+error.message+'. Vous pouvez toujours importer un fichier.';return{hasDraft:false,base:null};}).finally(()=>{designReady=true;});
window.ivryDesign.ready=designRecovery;window.dispatchEvent(new Event('ivry-design-ready'));

// ---------- Walkthrough is a local viewing mode; it never changes the shared design.
walkthrough=createWalkthrough({camera:perspective,canvas:renderer.domElement,viewport:$('viewport'),architecture,furniture:furn,notify:toast,
onSceneClick:(event,additive)=>tapSelect(event,additive),
points:buildWalkPoints([
{id:'living',label:'Séjour',x:10.8,z:6.45},{id:'dining',label:'Coin repas',x:11.25,z:6.6},
{id:'kitchen',label:'Passage de la cuisine',x:11.55,z:2.9},{id:'worktop',label:'Plan de travail',x:12,z:1.18},
{id:'entry',label:'Entrée',x:9.8,z:2.6},{id:'front-door',label:'Entrée',x:8.05,z:2.8},
{id:'bathroom',label:'Salle de bains',x:9.65,z:1.4},{id:'wc',label:'WC',x:8.0,z:1.45},
{id:'hall-east',label:'Couloir · côté séjour',x:8.0,z:4.25},{id:'hall-west',label:'Couloir · chambres',x:5.0,z:4.35},
{id:'bedroom-1',label:'Chambre 1',x:2.5,z:5.95},{id:'bedroom-2',label:'Chambre 2',x:4.0,z:6.3},
{id:'office',label:'Bureau',x:7.0,z:6.2},{id:'shower',label:'Salle d’eau',x:3.6,z:4.35}],[
{id:'living-kitchen',destination:'kitchen',path:[[10.8,6.45],[11.25,6.6],[11.25,5.7],[11.55,4.25],[11.55,2.9]]},
{id:'dining',destination:'dining',path:[[11.25,6.6],[11.25,8.1],[12.6,8.1]]},
{id:'worktop',destination:'worktop',path:[[11.55,2.9],[11.55,1.18],[12,1.18],[13.4,1.18]]},
{id:'hall',destination:'hall-east',path:[[11.55,4.25],[8.05,4.25],[5,4.35]]},
{id:'entrance',destination:'front-door',path:[[8.05,4.25],[8.05,2.8],[8.05,2.1]]},
{id:'wc-path',destination:'wc',path:[[8.05,2.1],[8,1.45]]},
{id:'entry-path',destination:'entry',path:[[8.05,2.8],[9.25,2.8],[9.8,2.6]]},
{id:'bath-path',destination:'bathroom',path:[[9.8,2.6],[9.65,2.1],[9.65,1.4]]},
{id:'shower',destination:'shower',path:[[5,4.35],[3.6,4.35],[1.3,4.35]]},
{id:'bedroom-1',destination:'bedroom-1',path:[[2.5,4.35],[2.5,5.95],[2.5,7.9]]},
{id:'bedroom-2',destination:'bedroom-2',path:[[5,4.35],[5.1,4.9],[5.1,5.8],[4,5.8],[4,7.5]]},
{id:'office',destination:'office',path:[[6.2,4.31],[6.2,5.8],[7,6.2],[7.2,7.3]]}
]),
onEnter:()=>{if(play.active)stopPlay(false);walkReturnView=presets[activeView]||roomViews.has(activeView)?activeView:'overview';transition=null;spin=null;camera=perspective;controls.object=camera;controls.enabled=false;activeView='walkthrough';hoveredFurniture=null;$('viewport').classList.add('interior');$('walk-start').setAttribute('aria-pressed','true');markView('walkthrough');invalidate(false);},
onExit:restore=>{controls.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(3));controls.enabled=true;$('walk-start').setAttribute('aria-pressed','false');if(restore)setView(walkReturnView);invalidate(false);}
});
$('walk-start').onclick=()=>walkthrough.active?walkthrough.exit():walkthrough.start();
// ---------- Things that open: every moving part eases between closed (0) and open (1).
const movers=[],interactables=[],easeInOut=t=>t*t*(3-2*t);
const lightAction=([name,value])=>value?'Régler '+planLabel(name)+' · '+Math.round(value*100)+'%':'Éteindre '+planLabel(name);
function resetLighting(){
 lighting.reset();
 refreshLighting();
 toast('Éclairage automatique rétabli');
}
function operateSwitch(id,index=0){
 const [name,value]=lighting.press(id,index);
 refreshLighting(name);
 toast(planLabel(name)+' · '+(value?Math.round(value*100)+'%':'éteint'));
}
for(const [id,plate] of plates){
 const {rotation}=fittings.get(id);
 lighting.options(id).forEach((_,index)=>{
  const at=plate.localToWorld(new THREE.Vector3(id==='C11'?(index-.5)*.032:0,0,.035));
  const normal=new THREE.Vector3(Math.sin(rotation),0,Math.cos(rotation));
  interactables.push({
   at:()=>at,reach:1.35,
   usable:()=>normal.dot(person.position.clone().sub(at))>0,
   label:()=>lightAction(lighting.options(id)[index]),
   act:()=>operateSwitch(id,index)
  });
 });
}
// Respect foreground walls and closed doors when aiming at a switch.
const movingFronts=new Set();
const fixedPax=[...paxRoots().values()].filter(root=>!root.userData.furniture&&!root.userData.pax.frontOnly);
function toggleFront(pivot){
 const hinge=pivot.userData.hinge;
 hinge.open=!hinge.open;
 movingFronts.add(pivot);
 invalidate();
}
function useFitting(event,inPlay=false){
 scene.updateMatrixWorld(true);
 rayFromPointer(event);
 const hit=pickRay.intersectObjects([architecture,furn,roof,boxRoof],true).find(solidHit);
 if(!hit)return false;
 for(let node=hit.object;node;node=node.parent){
  if(node.userData.hinge||node===laundryLeaf){
   if(!inPlay&&editingTab('layout')&&node.parent.userData.furniture)return false;
   if(inPlay&&Math.hypot(person.position.x-hit.point.x,person.position.z-hit.point.z)>1.45)return false;
   if(node===laundryLeaf)$('laundry-open').click();
   else toggleFront(node);
   return true;
  }
  const id=node.userData.controlId;
  if(id){
   if(inPlay&&Math.hypot(person.position.x-node.position.x,person.position.z-node.position.z)>1.35)return false;
   operateSwitch(id,id==='C11'&&node.worldToLocal(hit.point.clone()).x>0?1:0);
   return true;
  }
  if(!inPlay&&doorLeaves.includes(node)){
   interactables.find(item=>item.leaf===node).act();return true;
  }
 }
 return false;
}
function mover(apply,open=false){const m={t:open?1:0,target:open?1:0,apply,get open(){return m.target===1;},toggle(){m.target=m.target?0:1;invalidate();}};apply(easeInOut(m.t));movers.push(m);return m;}
function stepAnimations(dt){let busy=false;
 for(const pivot of movingFronts){
  if(!pivot.parent||!pivot.parent.parent||!stepPaxDoor(pivot,dt)){
   movingFronts.delete(pivot);continue;
  }
  busy=true;
  if(pivot.userData.hinge.progress===Number(pivot.userData.hinge.open))play.dirty=true;
 }
 for(const m of movers){if(m.t===m.target)continue;const step=Math.sign(m.target-m.t)*dt*2.2;m.t=Math.abs(m.target-m.t)<=Math.abs(step)?m.target:m.t+step;m.apply(easeInOut(m.t));busy=true;if(m.t===m.target)play.dirty=true;}if(busy)invalidate();}
// A hinged door leaf. direction is the way the closed leaf runs from its hinge and swing the
// quarter turn it opens by (both in radians about the vertical; 0 points east, π/2 north).
const doorLeaves=[];
const satin=new THREE.MeshStandardMaterial({color:'#b9bfc3',roughness:.38,metalness:.85});
function hingedDoor({x,z,width,height=2.08,direction,swing,label,open=false,material=white,panelled=false}){
const pivot=new THREE.Group();pivot.position.set(x,0,z);furn.add(pivot);// The opening stays aligned with its wall even when the leaf swings.
pivot.userData.opening=[[x,z],[x+width*Math.cos(direction),z-width*Math.sin(direction)]];
doorLeaves.push(pivot);box(pivot,width/2,.01,0,width-.012,height,.04,material);
// Old panelled door: stiles and rails stand proud of two tall panels and a transom panel.
if(panelled)for(const side of[-1,1]){const zf=side*.024,w=width-.012,strip=(cx,y0,sx,sy)=>box(pivot,cx,y0,zf,sx,sy,.012,material);
strip(.006+.055,.01,.11,height);strip(.006+w-.055,.01,.11,height);strip(width/2,.01,w,.22);strip(width/2,height-.11,w,.12);strip(width/2,height*.66,w,.07);strip(width/2,height*.71,w,.07);strip(width/2,.23,.07,height*.66-.23);}
// Interior doors carry the chosen lever handle: a 54 mm round rose 7 mm thick, a neck standing
// 62.5 mm off the door, and a flat lever 151 mm long tapering from 22.5 to 9 mm. The old front
// door keeps a plain pull.
for(const side of[-1,1]){if(panelled){box(pivot,width-.07,1.0,side*.045,.022,.022,.05,metal);box(pivot,width-.12,1.03,side*.068,.12,.018,.018,metal);continue;}
const hx=width-.065,hy=1.02,face=side*.02,rose=cyl(pivot,hx,hy,face+side*.0035,.027,.007,satin);rose.rotation.x=Math.PI/2;rose.position.y=hy;
const neck=cyl(pivot,hx,hy,face+side*.035,.011,.056,satin);neck.rotation.x=Math.PI/2;neck.position.y=hy;
const blade=new THREE.Shape();blade.moveTo(.011,.01125);blade.lineTo(-.124,.0045);blade.lineTo(-.124,-.0045);blade.lineTo(.011,-.01125);blade.closePath();
const lever=new THREE.Mesh(new THREE.ExtrudeGeometry(blade,{depth:.012,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2}),satin);lever.position.set(hx,hy,face+side*.0625-(side>0?.012:0));lever.castShadow=true;pivot.add(lever);}
const door=mover(v=>{pivot.rotation.y=direction+swing*v;},open);
interactables.push({label:()=>(door.open?'Fermer ':'Ouvrir ')+label,at:()=>pivot.localToWorld(new THREE.Vector3(width*.54,1,0)),leaf:pivot,reach:1.45,act:()=>door.toggle()});return door;}
const QUARTER=Math.PI/2*.96;
hingedDoor({x:X(1064),z:Z(435),width:X(1064)-X(987),direction:Math.PI,swing:QUARTER,label:'la porte de la salle de bains',material:mats['bath-door']});

hingedDoor({x:X(827)+.08,z:Z(435),width:.80,direction:0,swing:QUARTER,label:'la porte des WC',material:mats['corridor-doors']});
hingedDoor({x:X(566),z:sde.east+.90,width:.80,direction:Math.PI/2,swing:QUARTER,label:'la porte de la salle d’eau',material:mats['corridor-doors']});
hingedDoor({x:X(661),z:Z(710),width:X(661)-X(572),height:2.18,direction:Math.PI,swing:QUARTER,label:'la porte de la chambre 2',material:mats['corridor-doors']});
hingedDoor({x:X(682),z:Z(710),width:X(751)-X(682),height:2.18,direction:0,swing:-QUARTER,label:'la porte du bureau',material:mats['corridor-doors']});
// Front door as found on site: dark red-brown stained wood, hinges to the north, with its frame.
{const stain=mats['hall-front'],z0=Z(550)-1.0,z1=Z(550);
hingedDoor({x:X(827)+.005,z:z0,width:1.0,height:2.42,direction:-Math.PI/2,swing:QUARTER,label:'la porte d’entrée',open:false,material:stain,panelled:true});
for(const z of [z0-.03,z1+.03])box(furn,X(827)+.012,0,z,.03,2.48,.07,stain);box(furn,X(827)+.012,2.43,(z0+z1)/2,.03,.07,1.13,stain);}
// Tall kitchen cupboard: each column of doors swings out on its north edge. The column
// next to the worktop is the fridge, with a pantry in the two others.
{const section=walls.find(entry=>entry.g===tallCupboard.g),inside=(mesh)=>{const height=mesh.geometry.parameters.height??mesh.geometry.parameters.radius*2,bottom=mesh.position.y-height/2;section.parts.push({mesh,height,bottom,top:bottom+height,followsCeiling:false,topAnchored:false});return mesh;};
const x0=cabinetRearFace+.03,x1=cabinetFront-.03,xc=(x0+x1)/2,deep=x1-x0,liner=new THREE.MeshStandardMaterial({color:'#f4f6f6',roughness:.35}),shelfGlass=new THREE.MeshStandardMaterial({color:'#cfe3e6',transparent:true,opacity:.45,roughness:.1}),fridgeLight=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#fff6e0',emissiveIntensity:0});
const jar=(parent,x,y,z,r,h,colour)=>inside(cyl(parent,x,y,z,r,h,basic(colour,.45))),pack=(parent,x,y,z,w,h,d,colour)=>inside(box(parent,x,y,z,w,h,d,basic(colour,.7)));
for(const [index,column] of tallColumns.entries()){const z0=column.z-column.width/2+.012,z1=column.z+column.width/2-.012,zc=column.z,wide=z1-z0;
const pivot=new THREE.Group();pivot.position.set(cabinetFront,0,column.z-column.width/2);tallCupboard.g.add(pivot);for(const leaf of column.leaves)pivot.attach(leaf);
if(index>0)inside(box(tallCupboard.g,xc,0,z0-.012,deep,cabinetH-.03,.018,mats.joinery));
if(index===0){
// Fridge below, freezer above: white liner, glass shelves, a crisper drawer and a light.
// The liner covers the oak carcass completely: back, both sides, floor and top of each compartment.
const lx0=cabinetRearFace+.026,lx1=cabinetFront-.012,lxc=(lx0+lx1)/2,ldeep=lx1-lx0,lz0=column.z-column.width/2+.004,lz1=column.z+column.width/2-.004;
for(const [y0,y1] of [[.03,1.545],[1.552,cabinetH-.028]]){inside(box(tallCupboard.g,lx0+.004,y0,zc,.008,y1-y0,lz1-lz0,liner));for(const z of [lz0+.03,lz1-.016])inside(box(tallCupboard.g,lxc,y0,z,ldeep,y1-y0,.008,liner));inside(box(tallCupboard.g,lxc,y0,zc,ldeep,.008,lz1-lz0,liner));inside(box(tallCupboard.g,lxc,y1-.008,zc,ldeep,.008,lz1-lz0,liner));}
for(const y of [.42,.70,.98,1.26])inside(box(tallCupboard.g,xc-.02,y,zc,deep-.08,.008,wide-.03,shelfGlass));inside(box(tallCupboard.g,xc-.02,1.95,zc,deep-.08,.008,wide-.03,shelfGlass));
inside(box(tallCupboard.g,xc,.13,zc,deep-.06,.24,wide-.04,shelfGlass));inside(box(tallCupboard.g,x0+.02,1.44,zc,.02,.05,wide-.1,fridgeLight));
jar(tallCupboard.g,xc-.1,.43,zc-.12,.04,.24,'#e9e4d2');jar(tallCupboard.g,xc-.1,.43,zc+.02,.035,.2,'#7f9a6a');jar(tallCupboard.g,xc+.05,.43,zc+.14,.045,.11,'#c9783a');
pack(tallCupboard.g,xc-.06,.71,zc-.08,.2,.07,.14,'#e8d9a8');pack(tallCupboard.g,xc-.02,.71,zc+.12,.14,.1,.1,'#b54f3f');jar(tallCupboard.g,xc+.12,.71,zc-.14,.03,.16,'#6c8fb0');
jar(tallCupboard.g,xc-.1,.99,zc,.05,.12,'#d8c15a');pack(tallCupboard.g,xc+.06,.99,zc-.1,.12,.05,.18,'#f0eee6');jar(tallCupboard.g,xc+.08,.99,zc+.13,.032,.19,'#9a5a3c');
jar(tallCupboard.g,xc-.08,1.27,zc-.1,.03,.2,'#8aa67a');jar(tallCupboard.g,xc,1.27,zc+.08,.036,.14,'#e6e2da');
pack(tallCupboard.g,xc,.15,zc-.06,.16,.07,.12,'#6f9a52');pack(tallCupboard.g,xc,.15,zc+.09,.12,.08,.1,'#d9772e');
pack(tallCupboard.g,xc-.04,1.6,zc,.26,.09,.3,'#dfe7ee');pack(tallCupboard.g,xc-.04,1.96,zc-.05,.22,.1,.18,'#c8d6e2');
// Door liner with two bins of bottles.
inside(box(pivot,-.016,.02,column.width/2,.012,1.52,column.width-.02,liner));inside(box(pivot,-.016,1.56,column.width/2,.012,cabinetH-1.60,column.width-.02,liner));for(const y of [.35,.85]){inside(box(pivot,-.085,y,column.width/2,.09,.07,wide-.06,liner));for(const dz of [-.1,.02,.13])jar(pivot,-.085,y+.02,column.width/2+dz,.028,.22,['#3f6b52','#e9e4d2','#8c2f2a'][Math.round((dz+.1)*8)%3]);}
const fridge=mover(v=>{pivot.rotation.y=v*1.9;fridgeLight.emissiveIntensity=v*2.5;});interactables.push({label:()=>(fridge.open?'Fermer':'Ouvrir')+' le réfrigérateur',at:()=>new THREE.Vector3(cabinetFront+.35,1,zc),reach:1.15,act:()=>fridge.toggle()});
}else{
// Pantry shelves with a few provisions.
for(const y of [.38,.76,1.14,1.52,1.9,2.2])inside(box(tallCupboard.g,xc,y,zc,deep,.018,wide,mats.joinery));
for(const [y,row] of [[.40,0],[.78,1],[1.16,2],[1.54,3],[1.92,4]]){const shift=(row+index)%3;jar(tallCupboard.g,xc-.1,y,zc-.13+shift*.05,.045,.16,['#d9c9a3','#b56a4a','#8fa58a'][shift]);jar(tallCupboard.g,xc+.04,y,zc+.1-shift*.04,.038,.12,['#e9e4d2','#c9a24a','#6c8fb0'][(shift+1)%3]);pack(tallCupboard.g,xc-.04,y,zc+.02,.18,[.2,.14,.1][shift],.12,['#e6dfcf','#a8b8a0','#d6b48a'][(shift+2)%3]);}
const cupboard=mover(v=>{pivot.rotation.y=v*1.75;});interactables.push({label:()=>(cupboard.open?'Fermer':'Ouvrir')+' le placard',at:()=>new THREE.Vector3(cabinetFront+.35,1,zc),reach:1.0,act:()=>cupboard.toggle()});
}}}
// Oven door drops forward on its bottom edge; two racks show inside.
{const o=kitchen.oven,pivot=new THREE.Group();pivot.position.set(o.x,.22,.606);furn.add(pivot);for(const part of o.door)pivot.attach(part);
for(const y of [.36,.52])box(furn,o.x,y,.33,o.width-.08,.006,.46,metal);const oven=mover(v=>{pivot.rotation.x=v*1.5;});
interactables.push({label:()=>(oven.open?'Fermer':'Ouvrir')+' le four',at:()=>new THREE.Vector3(o.x,.5,1.0),reach:1.0,act:()=>oven.toggle()});}
interactables.push({label:()=>($('laundry-open').checked?'Fermer':'Ouvrir')+' le placard du lave-linge',at:()=>new THREE.Vector3(sdbRoom.ml+.4,1,(sdbRoom.lining+sdbRoom.partition)/2),reach:1.0,act:()=>{$('laundry-open').checked=!$('laundry-open').checked;$('laundry-open').onchange();play.dirty=true;invalidate();}});
interactables.push({label:()=>diningTable.userData.extending.extended?'Réduire la table à 120 cm':'Étendre la table à 240 cm',at:()=>diningTable.position.clone().setY(.8),reach:1.5,usable:()=>!diningTable.userData.furniture.removed,act:()=>{setTableLength(!diningTable.userData.extending.extended);play.dirty=true;}});
// Seats: height of the cushion, how far in front of the piece's origin to sit, and the places along it.
const SEATS=[[/^sofa-carmo-chaise/,.42,-.275,[-.7825,.0925,.875]],[/^sofa-carmo/,.42,.12,[-.59,.11,.81]],[/^sofa-togo/,.38,.14,[-.30,.30]],[/^chair-(west|east)/,.48,.03,[0]],[/^desk-chair/,.49,.02,[0]],[/^stool/,.67,.01,[0]],[/^sofa-living/,.40,.12,[-.62,0,.62]],[/^sofa-office/,.51,.08,[-.36,.36]],[/^armchair-north/,.51,.08,[0]],[/^armchair-south/,.46,.12,[0]],[/^bed-1/,.62,.72,[-.4,.4]],[/^bed-2/,.62,.72,[0]]];
function seatsNear(position){const found=[];for(const object of movableObjects){const f=object.userData.furniture;if(f.removed||people.includes(object))continue;const spec=SEATS.find(([pattern])=>pattern.test(f.of||f.id));if(!spec)continue;const [,height,forward,places]=spec,c=Math.cos(object.rotation.y),s=Math.sin(object.rotation.y);
for(const dx of places){const x=object.position.x+dx*c+forward*s,z=object.position.z-dx*s+forward*c,distance=Math.hypot(x-position.x,z-position.z),taken=people.some(other=>other!==person&&other.visible&&Math.hypot(other.position.x-x,other.position.z-z)<.35);if(distance<1.05&&!taken)found.push({distance,x,z,height,angle:object.rotation.y,label:f.label.replace(/^.*· /,'')});}}
const wcSeat={x:X(827)+.595,z:.35+.3,height:.42,angle:0,label:'les WC'};wcSeat.distance=Math.hypot(wcSeat.x-position.x,wcSeat.z-position.z);if(wcSeat.distance<.95)found.push(wcSeat);
return found;}

// ---------- Play: walk her through the apartment in third person.
Object.assign(play,{yaw:0,pitch:.28,distance:2.9,keys:new Set(),stick:{x:0,y:0},speed:0,phase:0,sit:0,seat:null,boxes:{blocking:[],low:[]},dirty:true,look:null,prompt:null,camera:new THREE.Vector3()});
const SKIP_SHAPES=new Set(['ShapeGeometry','TubeGeometry','TorusGeometry','PlaneGeometry']),playRay=new THREE.Raycaster();
const shown=object=>{for(let p=object;p;p=p.parent)if(!p.visible&&!p.userData.cameraHidden)return false;return true;};
function buildColliders(){scene.updateMatrixWorld(true);const boxes=[];
// What the camera may hide when it stands between the lens and the person: furniture and door leaves.
// Each wall and piece of built-in joinery as a box at full height, to test against the view.
play.wallBoxes=walls.map(w=>({w,boxes:wallSightBoxes(w,wallHeight(w))}));
play.barriers=play.wallBoxes.filter(({w})=>!w.isFurniture).flatMap(({boxes})=>boxes);
play.screens=[...movableObjects,...doorLeaves].filter(object=>object!==person&&shown(object)).map(object=>{const box=new THREE.Box3();const was=object.visible;object.visible=true;box.setFromObject(object);object.visible=was;return {object,box};}).filter(({box})=>box.max.y>.9);
for(const root of [architecture,furn])root.traverse(object=>{if(!object.isMesh||SKIP_SHAPES.has(object.geometry.type)||!shown(object))return;for(let p=object;p;p=p.parent)if(people.includes(p))return;boxes.push(footprintOf(object));});
// Other people are solid too: an upright box the size of a body, or of a seated one.
for(const other of people)if(other!==person&&effectivelyVisible(other)){const seated=other.userData.pose==='sit',c=Math.cos(other.rotation.y),s=Math.sin(other.rotation.y);boxes.push({x:other.position.x+(seated?s*.18:0),z:other.position.z+(seated?c*.18:0),hx:.2,hz:seated?.34:.16,cos:c,sin:-s,y0:0,y1:seated?1.3:1.8,r:.4});}
const sorted=sortBoxes(boxes);sorted.low=sorted.low.filter(b=>Math.min(b.hx,b.hz)>.2);play.boxes=sorted;play.dirty=false;}
function playPrompt(){
 if(play.seat)return {label:'Se lever',act:standUp};
 const p=person.position,origin=p.clone();
 origin.y+=1.48;
 let best=null,score=Infinity;
 function consider(at,reach,label,act,leaf){
  const rank=actionScore(origin,at,play.yaw,play.pitch,reach,play.barriers||[]);
  if(rank>=score)return;
  // Test door panels in local space so a partly open door only blocks its actual width.
  playRay.set(origin,at.clone().sub(origin).normalize());
  playRay.far=origin.distanceTo(at)-.04;
  for(const door of doorLeaves){
   if(door!==leaf&&playRay.intersectObject(door.children[0],false).length)return;
  }
  score=rank;
  best={at,label,act};
 }
 for(const item of interactables){
  if(!item.usable||item.usable())consider(item.at(),item.reach,item.label(),item.act,item.leaf);
 }
 for(const root of movableObjects){
  const item=root.userData.furniture;
  if(item.of==='turntable'&&!item.removed)
   consider(root.position.clone().setY(root.position.y+.1),1.8,root.getObjectByName('dust-cover').rotation.x?'Fermer le capot':'Ouvrir le capot',()=>toggleCover(root));
  if(item.of==='projector'&&!item.removed)
   consider(root.position.clone().setY(root.position.y+.16),1.8,projectorLabel(root),()=>toggleProjector(root));
 }
 // Look up current leaves here so restyling and copying cannot leave stale handles.
 for(const root of [...fixedPax,...movableObjects]){
  if(!root.userData.pax||root.userData.furniture?.removed||root===laundryLeaf)continue;
  if(root.worldToLocal(p.clone()).z<0)continue;
  for(const pivot of root.children){
   const h=pivot.userData.hinge;
   if(!h)continue;
   const at=pivot.localToWorld(new THREE.Vector3(-h.side*(h.width-.045),1.04,.02));
   consider(at,1.35,(h.open?'Fermer':'Ouvrir')+' la porte PAX',()=>toggleFront(pivot));
  }
 }
 for(const seat of seatsNear(p)){
  consider(new THREE.Vector3(seat.x,seat.height,seat.z),1.05,'S’asseoir · '+seat.label,()=>sitDown(seat));
 }
 return best;
}
const BODY=.22;
function restoreScreens(){
 for(const object of play.hidden||[]){object.visible=true;delete object.userData.cameraHidden;}
 play.hidden=new Set();
 play.occluders=new Set();
 play.clearance=new Map();
}
function setPov(on){
 restoreScreens();
 play.pov=on;
 play.started=false;
 play.aim=null;
 play.pitch=on ? .06 : .32;
 person.visible=!on;
 $('play-pov').setAttribute('aria-pressed',String(on));
 $('play-pov').title=on?'Vue à la troisième personne (V)':'Vue à la première personne (V)';
}
$('play-pov').onclick=()=>setPov(!play.pov);
function sitDown(seat){play.seat={...seat,from:person.position.clone(),heading:person.rotation.y};play.speed=0;}
// Standing up steps out in front of the seat, onto the nearest spot where the body fits.
function standUp(){if(!play.seat)return;const s=play.seat;play.seat=null;if(play.dirty)buildColliders();
const spot=freeSpot(s.from.x,s.from.z,BODY,play.boxes.blocking,{prefer:s.angle})||{x:s.from.x,z:s.from.z};person.position.set(spot.x,0,spot.z);}
function interact(){const prompt=playPrompt();if(prompt){prompt.act();if(!lightingPending)invalidate();}}
// Take control of a person: a seated one stays seated until you walk off.
function takeControl(figure){
 restoreScreens();
 person.visible=true;
 person=figure;
 person.visible=!play.pov;
 const seated=figure.userData.pose==='sit',a=figure.rotation.y;
play.seat=seated?{x:figure.position.x,z:figure.position.z,height:figure.userData.seat??.47,angle:a,label:'',from:new THREE.Vector3(figure.position.x+Math.sin(a)*.62,0,figure.position.z+Math.cos(a)*.62),heading:a}:null;
Object.assign(play,{sit:seated?1:0,speed:0,yaw:a,started:false,aim:null,dirty:true,prompt:null});const other=people.find(p=>p!==person&&p.visible);$('play-switch').hidden=!other;if(other)$('play-switch-label').textContent='Jouer avec '+other.userData.personName;}
function switchPerson(){if(!play.active)return;const others=people.filter(p=>p!==person&&p.visible);if(!others.length)return;
// The person left behind stays as they are: seated, or standing still.
person.userData.seat=play.seat?.height??person.userData.seat;setCharacterPose(person,play.seat?'sit':'stand',person.userData.seat);person.position.y=0;person.userData.bounds=null;
takeControl(others[(others.indexOf(person)+1)%others.length]);toast('Vous incarnez '+person.userData.personName);invalidate();}
function startPlay(){if(intro||play.active)return;if(walkthrough?.active)walkthrough.exit(false);if(people.includes(selectedFurniture))person=selectedFurniture;else if(!person.visible)person=people.find(p=>p.visible)||person;selectFurniture(null);clearSurfaceSelection();closeMenus();
if(!$('person-visible').checked){$('person-visible').checked=true;$('person-visible').onchange();}if(!furn.visible){$('furniture').checked=true;$('furniture').onchange();}
rememberLayout();transition=null;spin=null;camera=perspective;controls.object=camera;controls.enabled=false;camera.fov=58;camera.updateProjectionMatrix();
for(const door of doorLeaves)door.visible=true;
// Walls stand at full height at once, so that contact is measured against what is seen.
for(const entry of walls){const h=wallHeight(entry);entry.cutHeight=entry.shownHeight=h;applyWallCut(entry,h,h);}
Object.assign(play,{active:true,pitch:.32,distance:2.4,walked:0,aim:null});takeControl(person);play.keys.clear();play.stick.x=play.stick.y=0;
activeView='play';markView('play');setEditing(false);$('viewport').classList.add('interior');document.body.classList.add('playing');$('play-start').setAttribute('aria-pressed','true');$('play-hud').hidden=false;
toast(touchFirst?'Joystick gauche pour avancer · glissez pour regarder':'ZQSD pour bouger · Clic pour capturer la souris · E pour agir · V pour la vue subjective');invalidate();}
function stopPlay(restore=true){if(!play.active)return;setPov(false);if(play.seat){person.userData.seat=play.seat.height;}else delete person.userData.seat;
if(document.pointerLockElement===editorCanvas)document.exitPointerLock();
play.active=false;clearPlayInput();controls.enabled=true;camera.fov=40;camera.updateProjectionMatrix();controls.target.set(person.position.x,1,person.position.z);
document.body.classList.remove('playing');$('viewport').classList.remove('interior');$('play-start').setAttribute('aria-pressed','false');$('play-hud').hidden=true;$('play-action').hidden=true;
setCharacterPose(person,play.seat?'sit':'stand',person.userData.seat);play.seat=null;person.position.y=0;person.userData.bounds=null;saveLayout();if(restore)setView('overview');invalidate();}
function stepPlay(dt,time){
if(play.dirty)buildColliders();
const pad=readController(dt);
const k=play.keys;
const ix=Number(k.has('KeyD')||k.has('ArrowRight'))-Number(k.has('KeyA')||k.has('ArrowLeft'))+play.stick.x+pad.x;
const iy=Number(k.has('KeyW')||k.has('ArrowUp'))-Number(k.has('KeyS')||k.has('ArrowDown'))+play.stick.y-pad.y;
const move=walkVector(play.yaw,ix,iy),amount=move.amount;
const running=k.has('ShiftLeft')||k.has('ShiftRight')||Math.hypot(play.stick.x,play.stick.y)>.92||pad.run;
let targetSpeed=0;
if(amount>.05){
 if(play.seat)standUp();
 play.travel=move;
 targetSpeed=(running?3.5:1.55)*amount;
 person.rotation.y=turnToward(person.rotation.y,Math.atan2(move.x,move.z),dt*12);
}
play.speed+=(targetSpeed-play.speed)*Math.min(1,dt*(targetSpeed>play.speed?7:10));if(play.speed<.02)play.speed=0;
if(play.seat){const s=play.seat;play.sit=Math.min(1,play.sit+dt*2.6);person.position.x+=(s.x-person.position.x)*Math.min(1,dt*9);person.position.z+=(s.z-person.position.z)*Math.min(1,dt*9);person.rotation.y=turnToward(person.rotation.y,s.angle,dt*9);person.position.y+=(0-person.position.y)*Math.min(1,dt*9);}
else{play.sit=Math.max(0,play.sit-dt*3.2);
// Never wedged: if the body overlaps something it cannot be pushed out of (a gap narrower
// than the body, a piece moved onto it), it moves to the nearest free spot.
if(overlap(person.position.x,person.position.z,BODY,play.boxes.blocking)>.01){const spot=freeSpot(person.position.x,person.position.z,BODY,play.boxes.blocking,{prefer:person.rotation.y});if(spot){person.position.x=spot.x;person.position.z=spot.z;}}
if(play.speed>0){const step=play.speed*dt,moved=resolveCircle(person.position.x+play.travel.x*step,person.position.z+play.travel.z*step,BODY,play.boxes.blocking);
const travelled=Math.hypot(moved.x-person.position.x,moved.z-person.position.z);person.position.x=THREE.MathUtils.clamp(moved.x,-.5,15);person.position.z=THREE.MathUtils.clamp(moved.z,-.5,9.5);
// The stride follows the ground actually covered, so she does not march against a wall.
play.phase+=Math.max(travelled,step*.25)*(running?2.5:4.3);play.walked=(play.walked||0)+Math.max(travelled,step*.25);}
person.position.y+=(floorHeight(person.position.x,person.position.z,play.boxes.low)-person.position.y)*Math.min(1,dt*12);}
const pace=THREE.MathUtils.clamp((play.speed-1.6)/1.7,0,1);animateCharacter(person,{time,moving:Math.min(1,play.speed/1.1),pace,phase:play.phase,walked:play.walked||0,sitting:easeInOut(play.sit),seat:play.seat?.height??play.lastSeat??.47});if(play.seat)play.lastSeat=play.seat.height;
// The player owns the camera heading even while strafing or reversing.
const now=performance.now(),height=person.userData.scanned?.height??1.65,heading=person.rotation.y;
if(play.pov){
 // Keep the horizon steady and interpolate the eye height when sitting.
 const standing=height*.935,seated=(play.seat?.height??play.lastSeat??.47)+height*.43;
 camera.position.copy(person.position);
 camera.position.y+=THREE.MathUtils.lerp(standing,seated,easeInOut(play.sit));
 const horizontal=Math.cos(play.pitch);
 controls.target.set(Math.sin(play.yaw)*horizontal,-Math.sin(play.pitch),Math.cos(play.yaw)*horizontal).add(camera.position);
 camera.lookAt(controls.target);
 if(camera.fov!==72){camera.fov=72;camera.updateProjectionMatrix();}
}else{
const zoom=play.distance,ahead=Math.min(.35,play.speed*.12),eye=height*(.9-.2*easeInOut(play.sit)),shoulder=.24*Math.min(1,zoom/2.4),right=new THREE.Vector3(-Math.cos(play.yaw),0,Math.sin(play.yaw));
const target=new THREE.Vector3(person.position.x+Math.sin(heading)*ahead,person.position.y+eye,person.position.z+Math.cos(heading)*ahead).addScaledVector(right,shoulder*.5);
const wanted=chaseCamera(target,play.yaw,play.pitch,zoom),goal=new THREE.Vector3(wanted.x,wanted.y,wanted.z).addScaledVector(right,shoulder*.5);
// Stay inside the apartment; when an outer wall brings her close, look down over her a little more.
const t=reachInside(person.position,goal,footprint,.25);if(t<1){goal.lerpVectors(target,goal,Math.max(t,.3));goal.y+=(1-t)*.7;}
// Stay under the ceiling of the room the camera is in.
const ceiling=ceilingAt(goal.x,goal.z);goal.y=Math.min(goal.y,ceiling-.18);
const ease=1-Math.exp(-dt*7);if(!play.started){play.camera.copy(goal);play.started=true;}else play.camera.lerp(goal,ease);
if(!play.aim)play.aim=target.clone();else play.aim.lerp(target,1-Math.exp(-dt*10));
const pivot=person.position.clone().setY(person.position.y+eye);
limitBoom(pivot,play.camera,play.wallBoxes);
camera.position.copy(play.camera);camera.lookAt(play.aim);controls.target.copy(play.aim);
const fov=58+6*pace;if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
const lens=camera.position,bones=person.userData.scanned?.bones;
const head=bones?.head.getWorldPosition(new THREE.Vector3())??person.position.clone().setY(person.position.y+eye);
const hips=bones?.hip.getWorldPosition(new THREE.Vector3())??person.position.clone().setY(person.position.y+eye*.6);
const torso=hips.lerp(head,.35);
play.occluders.clear();
for(const {w,boxes} of play.wallBoxes){
 if(!play.clearance.has(w))play.clearance.set(w,{});
 if(needsClearance(play.clearance.get(w),sightLevel(boxes,lens,head,torso),now))play.occluders.add(w);
}
const stillHidden=new Set();
for(const {object,box} of play.screens){
 if(sightLevel([box],lens,head,torso)){
  stillHidden.add(object);
  object.visible=false;
  object.userData.cameraHidden=true;
 }
}
for(const object of play.hidden)if(!stillHidden.has(object)){object.visible=true;delete object.userData.cameraHidden;}
play.hidden=stillHidden;
}
// What can be done here.
const prompt=playPrompt(),label=prompt?prompt.label:'';
const marker=$('play-target');
marker.hidden=true;
if(prompt?.at){
 camera.updateMatrixWorld();
 const screen=prompt.at.clone().project(camera);
 if(Math.abs(screen.x)<1&&Math.abs(screen.y)<1&&Math.abs(screen.z)<1){
  marker.style.left=(50+50*screen.x)+'%';
  marker.style.top=(50-50*screen.y)+'%';
  marker.hidden=false;
 }
}
const keyHint=$('play-action').querySelector('kbd'),key=play.usingPad?'A':'E';
if(keyHint.textContent!==key)keyHint.textContent=key;
if(label!==play.prompt){play.prompt=label;$('play-action').hidden=!label;$('play-action-label').textContent=label;}
if(play.speed>0||play.sit>0&&play.sit<1)shadowsDirty=true;else if(Math.floor(time*2)!==play.shadowTick){play.shadowTick=Math.floor(time*2);shadowsDirty=true;}
}
$('play-start').onclick=()=>play.active?stopPlay():startPlay();$('play-switch').onclick=()=>switchPerson();$('play-action').onclick=()=>interact();
window.addEventListener('keydown',event=>{if(!play.active||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
play.usingPad=false;
if(event.code==='Escape'){event.preventDefault();if(document.pointerLockElement===editorCanvas)document.exitPointerLock();else stopPlay();return;}if(event.code==='KeyV'){event.preventDefault();if(!event.repeat)setPov(!play.pov);return;}if(event.code==='KeyC'){event.preventDefault();if(!event.repeat)switchPerson();return;}if(event.code==='KeyE'||(!event.target.closest('button')&&(event.code==='Enter'||event.code==='Space'))){event.preventDefault();if(!event.repeat)interact();return;}
if(/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(event.code)){event.preventDefault();event.stopImmediatePropagation();play.keys.add(event.code);}},true);
window.addEventListener('keyup',event=>{play.keys.delete(event.code);});
// For checking from the console: what can be acted on, and a way to do it by name.
Object.defineProperty(window.ivryModel,'actions',{get:()=>interactables.map(item=>item.label())});// For checking from the console: put the person you play at a place and heading.
Object.defineProperty(window.ivryModel,'playView',{get:()=>({pov:!!play.pov,yaw:play.yaw,pitch:play.pitch,prompt:play.prompt,camera:camera.position.toArray().map(v=>+v.toFixed(2)),person:[+person.position.x.toFixed(2),+person.position.z.toFixed(2)],hidden:[...(play.hidden||[])].map(o=>o.userData.furniture?.id||'door'),lowered:[...(play.occluders||[])].map(w=>[w.a,w.b].map(p=>p.map(v=>+v.toFixed(2)))),screens:(play.screens||[]).length})});
window.ivryModel.placePerson=(x,z,angle)=>{if(play.seat)play.seat=null;play.sit=0;person.position.set(x,0,z);person.rotation.y=angle;play.yaw=angle;play.started=false;play.aim=null;invalidate();};
window.ivryModel.act=text=>{const item=interactables.find(entry=>entry.label().toLowerCase().includes(text.toLowerCase()));if(item){item.act();if(!lightingPending)invalidate();}return !!item;};window.addEventListener('blur',clearPlayInput);
function clearPlayInput(){
 play.keys.clear();
 play.look=null;
 play.stick.x=play.stick.y=0;
 $('move-stick').querySelector('b').style.transform='';
 play.speed=0;
 play.buttons=[];
 play.usingPad=false;
}
function readController(dt){
 let pad;
 if(!play.padBlocked){
  try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard');}
  catch{play.padBlocked=true;} // Embedded previews can disallow gamepads.
 }
 if(!pad||document.hidden||!document.hasFocus()){play.buttons=[];play.usingPad=false;return {x:0,y:0};}
 const move=gameStick(pad.axes[0],pad.axes[1]),look=gameStick(pad.axes[2],pad.axes[3]);
 const down=pad.buttons.map(b=>b.pressed);
 const pressed=i=>down[i]&&!play.buttons?.[i];
 if(move.x||move.y||look.x||look.y||down.some(Boolean))play.usingPad=true;
 turnPlayCamera(play,look.x*dt*2.6,look.y*dt*1.85);
 if(pressed(0))interact();
 if(pressed(3))setPov(!play.pov);
 if(pressed(2))switchPerson();
 play.buttons=down;
 return {...move,run:down[10]||down[7]};
}
document.addEventListener('pointerlockchange',()=>{play.look=null;play.keys.clear();});
document.addEventListener('mousemove',event=>{
 if(play.active&&document.pointerLockElement===editorCanvas)
  turnPlayCamera(play,event.movementX*.0026,event.movementY*.0026);
});
editorCanvas.addEventListener('pointerdown',event=>{
 if(!play.active||event.button!==0||play.look)return;
 play.usingPad=false;
 if(document.pointerLockElement===editorCanvas){interact();return;}
 play.look={id:event.pointerId,x:event.clientX,y:event.clientY,moved:0};
 editorCanvas.setPointerCapture?.(event.pointerId);
});
editorCanvas.addEventListener('pointermove',event=>{
 const look=play.look;
 if(!play.active||!look||event.pointerId!==look.id)return;
 const dx=event.clientX-look.x,dy=event.clientY-look.y;
 look.x=event.clientX;look.y=event.clientY;
 look.moved+=Math.abs(dx)+Math.abs(dy);
 turnPlayCamera(play,dx*.0055,dy*.004);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])editorCanvas.addEventListener(type,event=>{
 const look=play.look;
 if(!look||event.pointerId!==look.id)return;
 play.look=null;
 if(!play.active||type!=='pointerup'||look.moved>=8)return;
 if(useFitting(event,true))return;
 if(event.pointerType!=='mouse'){
  const marker=$('play-target'),r=marker.getBoundingClientRect();
  if(!marker.hidden&&Math.hypot(event.clientX-r.left-r.width/2,event.clientY-r.top-r.height/2)<48)interact();
  return;
 }
 if(!editorCanvas.requestPointerLock){interact();return;}
 try{editorCanvas.requestPointerLock()?.catch(()=>toast('Glissez pour regarder · E pour agir'));}
 catch{toast('Glissez pour regarder · E pour agir');}
});
editorCanvas.addEventListener('wheel',event=>{if(!play.active)return;event.preventDefault();event.stopImmediatePropagation();if(play.pov)return;play.distance=THREE.MathUtils.clamp(play.distance*(event.deltaY>0?1.1:.9),1.2,6);},{capture:true,passive:false});
// On-screen stick for touch: push to walk, push fully to run.
{const pad=$('move-stick'),knob=pad.querySelector('b');let id=null;const set=event=>{const r=pad.getBoundingClientRect(),reach=r.width/2-18;let x=event.clientX-(r.left+r.width/2),y=event.clientY-(r.top+r.height/2);const d=Math.hypot(x,y);if(d>reach){x*=reach/d;y*=reach/d;}knob.style.transform=`translate(${x}px,${y}px)`;play.stick.x=x/reach;play.stick.y=-y/reach;};
pad.addEventListener('pointerdown',event=>{event.preventDefault();id=event.pointerId;pad.setPointerCapture?.(id);set(event);});pad.addEventListener('pointermove',event=>{if(event.pointerId===id)set(event);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,event=>{if(event.pointerId!==id)return;id=null;knob.style.transform='';play.stick.x=play.stick.y=0;});}


// ---------- Drag tool, as in most 3D viewers: a one-finger (or left-button) drag either
// turns the view or moves it across the floor. The other action stays on two fingers
// (or the right button), so both are always to hand.
function setDragTool(moves,announce=true){dragMoves=moves;controls.mouseButtons={LEFT:moves?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.ROTATE,RIGHT:moves?THREE.MOUSE.ROTATE:THREE.MOUSE.PAN};controls.touches={ONE:moves?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE,TWO:moves?THREE.TOUCH.DOLLY_ROTATE:THREE.TOUCH.DOLLY_PAN};
const button=$('drag-tool');button.setAttribute('aria-pressed',String(moves));button.title=moves?'Glisser déplace la vue · Touchez pour passer à la rotation':'Glisser tourne la vue · Touchez pour passer au déplacement';button.querySelector('use').setAttribute('href',moves?'#i-move':'#i-rotate-right');
if(announce)toast(moves?(touchFirst?'Glissez pour déplacer · Deux doigts pour tourner':'Glissez pour déplacer · Clic droit pour tourner'):(touchFirst?'Glissez pour tourner · Deux doigts pour déplacer':'Glissez pour tourner · Clic droit pour déplacer'));}
$('drag-tool').onclick=()=>setDragTool(!dragMoves);
function turnCamera(sign){
 if(!controls.enabled||activeView==='plan'||roaming())return;
 const {radius,theta,phi}=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
 // Queue rapid taps relative to the intended heading, even halfway through a turn.
 const target=(spin?.duration?spin.theta1:theta)+sign*Math.PI/4;
 transition=null;
 spin={radius,theta0:theta,theta1:target,phi0:phi,phi1:phi,start:performance.now(),duration:260};
 invalidate(false);
}
$('camera-left').onclick=()=>turnCamera(-1);
$('camera-right').onclick=()=>turnCamera(1);
$('camera-home').onclick=()=>setView(activeView==='plan'?'plan':'overview');
// ---------- Camera joystick: a ball to steer the view, with a compass on it.
joystick=createViewJoystick({mount:$('joystick-mount'),
onStart:()=>{transition=null;spin=null;},
onStick:(x,y,dt)=>{if(play.active){turnPlayCamera(play,x*1.9*dt,-y*1.2*dt);}else if(walkthrough?.active){walkthrough.turn(-x*1.5*dt,y*1.1*dt);}else{const next=orbitOffset(camera.position.clone().sub(controls.target),-x*1.55*dt,-y*1.1*dt,.02,controls.maxPolarAngle);camera.position.copy(controls.target).add(next);camera.lookAt(controls.target);}invalidate(false);},
onSnap:name=>{const direction=compassDirections(FACADES[view.facade])[name];
if(play.active){if(name!=='top')play.yaw=Math.atan2(-direction[0],-direction[2]);return;}
if(walkthrough?.active){if(name!=='top')walkthrough.look(Math.atan2(direction[0],-direction[2]),0);return;}
const current=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));let theta=current.theta,phi=current.phi;
if(name==='top')phi=.02;else{theta=Math.atan2(direction[0],direction[2]);if(phi<.5)phi=1.05;}
const turn=Math.atan2(Math.sin(theta-current.theta),Math.cos(theta-current.theta));transition=null;spin={radius:current.radius,theta0:current.theta,theta1:current.theta+turn,phi0:current.phi,phi1:phi,start:performance.now()};invalidate(false);}
});

// ---------- Introduction: the neighbourhood, the building, then only the apartment.
let building=null,intro=null,city=null;
const introPose=seconds=>{const overview=presetPose('overview');return introCamera(seconds,{position:overview.p,target:overview.t},viewFit());};
function ensureBuilding(){
if(!building){building=createBuildingIntro({south:facadeWindows.map(w=>({at:w.at,width:w.width,sill:w.sill,height:w.height})),east:{at:Z(1049)+.43-kitchenWindow.at-kitchenWindow.width,width:kitchenWindow.width,sill:kitchenWindow.sill,height:kitchenWindow.height}});scene.add(building.group);}
}
function windowView(){
 if(intro)return;
 const {x,y,z}=camera.position;
 const inside=camera.isPerspectiveCamera&&y<mainH&&x>=0&&x<eastFace(z)&&z>=0&&z<=Z(1049);
 if(inside){
  if(!city){
   city=createCity(cityMaterials(),invalidate);
   scene.add(city.group);
   shadowsDirty=true;
  }
  city.update(camera,daylight);
 }
 if(city&&city.group.visible!==inside){
  city.group.visible=inside;
  shadowsDirty=true;
 }
 pipeline.setInterior(inside);
 scene.fog.density=inside ? .0045 : 0;
 pipeline.ground.visible=!inside;
}
function startIntro(){
if(intro)return;setEditing(false);if(walkthrough?.active)walkthrough.exit(false);if(play.active)stopPlay(false);selectFurniture(null);clearSurfaceSelection();closeMenus();setView('overview',true);
ensureBuilding();
if(city)city.group.visible=false;
pipeline.setInterior(false);
building.group.visible=true;controls.enabled=false;transition=null;spin=null;perspective.near=1;perspective.far=1600;perspective.updateProjectionMatrix();pipeline.ground.visible=false;
document.body.classList.add('intro-playing');$('intro').hidden=false;intro={start:performance.now(),stage:introStage(0)};stepIntro(intro.start);
}
function stepIntro(now){
const seconds=intro.hold??(now-intro.start)/1000,stage=intro.stage=introStage(seconds),pose=introPose(seconds);
camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);camera.lookAt(controls.target);
building.apply(stage,seconds,daylight.lamps);const lift=building.ceilingLift(stage);for(const g of [roof,joists,lamps])g.position.y=lift;
// Haze softens the far streets; the shadow map tightens as the town folds away.
scene.fog.density=.0021/viewFit()*(1-stage.approach*.75)*(1-stage.sink);pipeline.setScope(12.5+105*(1-stage.clear));pipeline.ground.visible=stage.clear>.92;
$('intro-caption').textContent=introCaption(seconds);
// Shadows stand still while only the camera travels; they follow once the building opens.
if(stage.split>0||!intro.shadowed){shadowsDirty=true;intro.shadowed=true;}
if(stage.done)endIntro();
}
function endIntro(){
if(!intro)return;intro=null;building.apply(introStage(INTRO_SECONDS));building.group.visible=false;for(const g of [roof,joists,lamps])g.position.y=0;
scene.fog.density=0;pipeline.setScope(12.5);pipeline.ground.visible=true;perspective.near=.04;perspective.far=180;perspective.updateProjectionMatrix();
controls.enabled=true;document.body.classList.remove('intro-playing');$('intro').hidden=true;setView('overview',true);invalidate();
}
$('intro-skip').onclick=endIntro;$('intro-replay').onclick=()=>{closeMenus();startIntro();};
window.addEventListener('keydown',e=>{if(intro&&e.key==='Escape'){e.preventDefault();endIntro();}});
// ---------- Presentation: the guided visit of dist/tour.js, played live with captions.
// The building shot runs the introduction itself; every other shot is drawn frame by frame
// through the film hook. Stopping puts back the camera, hour, walls and people as they were.
const presentation={active:false};
function startPresentation(){
 if(presentation.active)return;if(intro)endIntro();setEditing(false);if(walkthrough?.active)walkthrough.exit(false);if(play.active)stopPlay(false);selectFurniture(null);clearSurfaceSelection();closeMenus();
 const saved={camera:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov,walls:$('wall-mode').value,ceiling:$('ceiling-mode').value,view:{live:view.live,date:view.date,minutes:view.minutes},
  people:people.map(figure=>({figure,x:figure.position.x,z:figure.position.z,angle:figure.rotation.y,visible:figure.visible}))};
 Object.assign(presentation,{active:true,saved,index:-1,clock:0,last:null,inIntro:false});
 document.body.classList.add('presenting');$('presentation').hidden=false;$('present-start').setAttribute('aria-pressed','true');
 requestAnimationFrame(stepPresentation);
}
function nextShot(now){
 const p=presentation;p.index++;p.clock=0;const shot=TOUR_SHOTS[p.index];
 if(!shot){stopPresentation();return null;}
 $('presentation-step').textContent=(p.index+1)+' / '+TOUR_SHOTS.length;
 const caption=$('presentation-caption');caption.querySelector('b').textContent=shot.title;caption.querySelector('span').textContent=shot.text;caption.style.opacity=0;
 if(shot.intro){filming=false;startIntro();p.inIntro=true;}
 return shot;
}
function stepPresentation(now){
 const p=presentation;if(!p.active)return;requestAnimationFrame(stepPresentation);
 // A slow frame advances the visit by at most a tenth of a second, so no shot is skipped.
 p.clock+=p.last===null?0:Math.min(.1,(now-p.last)/1000);p.last=now;
 let shot=TOUR_SHOTS[p.index];
 if(!shot){shot=nextShot(now);if(!shot)return;}
 // The introduction keeps its own pace; the caption fades with it.
 if(p.inIntro){if(intro){$('presentation-caption').style.opacity=tourCaptionAlpha(p.clock,INTRO_SECONDS);return;}p.inIntro=false;shot=nextShot(now);if(!shot)return;}
 let seconds=p.clock;
 if(seconds>=shot.seconds){shot=nextShot(now);if(!shot||p.inIntro)return;seconds=0;}
 $('presentation-caption').style.opacity=tourCaptionAlpha(seconds,shot.seconds);
 window.ivryModel.film(tourFrame(shot,seconds));
}
function stopPresentation(){
 const p=presentation;if(!p.active)return;p.active=false;if(intro)endIntro();filming=false;
 const s=p.saved;$('wall-mode').value=s.walls;$('ceiling-mode').value=s.ceiling;
 for(const q of s.people){q.figure.position.x=q.x;q.figure.position.z=q.z;q.figure.rotation.y=q.angle;q.figure.visible=q.visible;setCharacterPose(q.figure,q.figure.userData.pose||'stand',q.figure.userData.seat);q.figure.userData.bounds=null;}
 Object.assign(view,s.view);applyDaylight();
 camera.fov=s.fov;camera.updateProjectionMatrix();camera.position.fromArray(s.camera);controls.target.fromArray(s.target);controls.update();
 document.body.classList.remove('presenting');$('presentation').hidden=true;$('present-start').setAttribute('aria-pressed','false');
 updateCutaway(10);shadowsDirty=true;invalidate();
}
$('present-start').onclick=()=>presentation.active?stopPresentation():startPresentation();$('presentation-stop').onclick=stopPresentation;
window.addEventListener('keydown',e=>{if(presentation.active&&e.key==='Escape'&&!intro){e.preventDefault();stopPresentation();}});

// ---------- Shell: menus, segmented choices, side panel and contextual tips.
function closeMenus(){let closed=false;document.querySelectorAll('.menu').forEach(menu=>{if(!menu.hidden){menu.hidden=true;closed=true;}});document.querySelectorAll('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));return closed;}
document.querySelectorAll('[data-menu]').forEach(button=>{const menu=$(button.dataset.menu);button.onclick=()=>{
const open=menu.hidden;closeMenus();if(open){
 if(button.id==='views-button')$('room-menu').open=true;
 menu.hidden=false;menu.scrollTop=0;button.setAttribute('aria-expanded','true');}};});
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.menu-anchor'))closeMenus();},true);
document.querySelectorAll('select[data-segmented]').forEach(select=>{const group=document.createElement('div');group.className='segmented';group.setAttribute('role','radiogroup');group.setAttribute('aria-label',document.querySelector(`label[for="${select.id}"]`)?.textContent||select.id);
for(const option of select.options){const b=document.createElement('button');b.type='button';b.textContent=option.textContent;b.dataset.value=option.value;b.setAttribute('role','radio');b.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));};group.append(b);}
select.hidden=true;select.after(group);select.syncSegmented=()=>{for(const b of group.children)b.setAttribute('aria-checked',String(b.dataset.value===select.value));};select.addEventListener('change',select.syncSegmented);select.syncSegmented();});
const inspector=$('inspector'),compactLayout=matchMedia('(max-width:850px)');
// Floor tools use the same metre coordinates in perspective and plan.
let tool=null,category='Tout';

function placedView(on){
 $('pax-options').open=false;
 $('shop').hidden=on;
 $('placed').hidden=!on;
 $('placed-toggle').textContent=on?'Catalogue':'Chez moi';
 $('placed-toggle').setAttribute('aria-pressed',String(on));
 inspector.querySelector('.panels').scrollTop=0;
}
$('placed-toggle').onclick=()=>{
 endTool();
 if(!$('placed').hidden)selectFurniture(null);
 placedView($('placed').hidden);
};
function filterProducts(){
 const term=$('shop-search').value.trim().toLowerCase();
 let count=0;
 for(const card of $('products').children){
  card.hidden=(category!=='Tout'&&category!==card.dataset.kind)||!card.textContent.toLowerCase().includes(term);
  if(!card.hidden)count++;
 }
 $('no-results').hidden=!!count;
}
$('shop-search').oninput=filterProducts;
for(const kind of new Set(['Tout',...library.map(row=>row[2])])){
 const chip=document.createElement('button');
 chip.textContent=({Storage:'Rangements',Decor:'Déco',Seats:'Assises',Beds:'Lits',Tables:'Tables'})[kind]||kind;
 chip.setAttribute('aria-pressed',String(kind===category));
 chip.onclick=()=>{
  category=kind;
  for(const other of $('categories').children)other.setAttribute('aria-pressed',String(other===chip));
  filterProducts();
 };
 $('categories').append(chip);
}
library.forEach(([id,label,kind,size,detail])=>{
 const card=document.createElement('button');
 card.dataset.kind=kind;
 card.dataset.product=id;
 card.innerHTML='<i></i><strong>'+label+'</strong><small>'+size+' cm</small>'+(detail?'<small>'+detail+'</small>':'');
 card.onclick=()=>beginTool(id,label);
 $('products').append(card);
});
function endTool(){
 if(!tool)return;
 if(press?.placing)press=null;
 if(tool.preview){
  scene.remove(tool.preview);
  tool.preview.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
 }
 tool=null;
 $('tool-hint').textContent='';
 $('tape').setAttribute('hidden','');
 $('length-label').hidden=$('turn-preview').hidden=$('cancel-tool').hidden=true;
 $('ruler').setAttribute('aria-pressed','false');
 $('products').querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed');
 editorCanvas.style.cursor='';
 invalidate();
}
function beginTool(id,label){
 endTool();
 resetPicking();
 if(activeView==='inside'||activeView==='skyline')setView('plan',true);
 if(compactLayout.matches)inspector.classList.remove('open');
 tool={id,label,remaining:id==='chair-viola'?4:1};
 $('cancel-tool').hidden=false;
 editorCanvas.style.cursor='crosshair';
 if(id){
  if(copyCount()>=MAX_FURNITURE_COPIES){endTool();toast('Retirez une copie pour ajouter un meuble');return;}
  if(!furn.visible){$('furniture').checked=true;$('furniture').onchange();}
  const preview=tool.preview=furnitureFactories.get(id).make();
  tool.bounds=localBounds(preview);
  preview.traverse(o=>{
   if(!o.isMesh)return;
   o.material=o.material.clone();
   o.material.transparent=true;o.material.opacity=.68;o.material.depthWrite=false;
   o.castShadow=false;
  });
  scene.add(preview);preview.visible=false;
  $('products').querySelector('[data-product="'+id+'"]').setAttribute('aria-pressed','true');
  $('turn-preview').hidden=false;
  $('tool-hint').textContent=tabletopDevice(id)?'Touchez un meuble ou le sol pour placer '+label:'Touchez le sol pour placer '+label+(tool.remaining>1?' · 1 sur 4':'');
 }else{
  $('ruler').setAttribute('aria-pressed','true');
  $('tool-hint').textContent='Choisissez le point de départ';
 }
 invalidate();
}
function updatePreview(){
 const {preview,bounds,point,label}=tool;
 if(!point)return;
 preview.position.copy(point);
 preview.visible=fitsFloor(bounds,point.x,point.z,preview.rotation.y,footprint);
 $('tool-hint').textContent=preview.visible?'Placer '+label+(tool.id==='chair-viola'?' · '+(5-tool.remaining)+' sur 4':''):'Placez-vous dans l’appartement';
 invalidate(false);
}
function aimTool(event){
 rayFromPointer(event);
 const point=pickRay.ray.intersectPlane(floorPlane,new THREE.Vector3());
 if(!point){if(tool.preview){tool.preview.visible=false;invalidate(false);}return false;}
 if(tool.id){
  if(tabletopDevice(tool.id))devicePoint(point,pickRay.ray,tool.id,tool.preview.rotation.y);
  else if($('object-snap').checked){
   point.x=Math.round(point.x*20)/20;
   point.z=Math.round(point.z*20)/20;
  }
  tool.point=point;
  updatePreview();
 }else if(tool.start&&!tool.fixed){
  if(event.shiftKey){
   if(Math.abs(point.x-tool.start.x)>Math.abs(point.z-tool.start.z))point.z=tool.start.z;
   else point.x=tool.start.x;
  }
  tool.point=point;
  drawTape();
 }
 return point;
}
function drawTape(){
 if(!tool?.start)return;
 const a=toScreen(tool.start),b=toScreen(tool.point);
 const tape=$('tape'),label=$('length-label');
 label.hidden=!a||!b;
 tape.toggleAttribute('hidden',label.hidden);
 if(!a||!b)return;
 const [line,first,last]=tape.children;
 for(const [p,dot,n] of [[a,first,1],[b,last,2]])for(const key of ['x','y']){
  dot.setAttribute('c'+key,p[key]);line.setAttribute(key+n,p[key]);
 }
 label.textContent=measureFloor(tool.start,tool.point);
 label.style.left=(a.x+b.x)/2+'px';
 label.style.top=(a.y+b.y)/2+'px';
}
function useTool(event){
 const point=aimTool(event);
 if(!point)return;
 if(!tool.id){
  if(!tool.start||tool.fixed){
   tool.start=tool.point=point;tool.fixed=false;
   $('tool-hint').textContent='Choisissez le point d’arrivée';
  }else{
   tool.fixed=true;
   $('tool-hint').textContent=measureFloor(tool.start,point).replace('.',',')+' · Touchez pour recommencer';
  }
  drawTape();return;
 }
 if(!tool.preview.visible)return;
 const {id,preview}=tool;
 const before=layoutSnapshot();
 const copy=spawnCopy(id,nextCopyId(id),point.x,point.z,preview.rotation.y);
 if(copy)styleCopy(copy);
 if(copy&&id==='turntable')toggleCover(copy);
 if(!copy){endTool();toast('Limite de meubles atteinte');return;}
 rememberLayout(before);
 if(--tool.remaining>0&&copyCount()<MAX_FURNITURE_COPIES){
  preview.visible=false;
  $('tool-hint').textContent='Placer '+tool.label+' · '+(5-tool.remaining)+' sur 4';
  renderObjectList();saveLayout();invalidate();return;
 }
 endTool();
 renderObjectList();selectFurniture(copy);saveLayout();
}
$('ruler').onclick=()=>tool&&!tool.id?endTool():beginTool(null);
$('turn-preview').onclick=()=>{tool.preview.rotation.y-=Math.PI/2;updatePreview();};
$('cancel-tool').onclick=endTool;
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&brush){chooseBrush(null);e.preventDefault();return;}
 if(e.target.matches('input,textarea,select'))return;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!roaming()&&!furnitureDrag&&(editingTab('layout')||editingTab('materials'))){
  e.preventDefault();e.stopImmediatePropagation();
  $(editingTab('materials')?'undo-paint':'undo-layout').click();return;
 }
 if(!tool)return;
 if(e.key==='Escape')endTool();
 else if(tool.id&&e.code==='KeyR')$('turn-preview').click();
 else return;
 e.preventDefault();e.stopImmediatePropagation();
},true);

function editingTab(name){
 return !document.body.classList.contains('panel-hidden')&&!$(name).hidden;
}
function resetPicking(){
 if(brush)chooseBrush(null);
 clearTimeout(press?.timer);
 press=lastTap=hoveredFurniture=null;
 editorCanvas.style.cursor='';
 selectFurniture(null);
 clearSurfaceSelection();
 surfaceUI();
}
function setEditing(enabled){
 closeMenus();
 if(enabled&&play.active)stopPlay();
 if(enabled&&walkthrough?.active)walkthrough.exit();
 if(!enabled){endTool();resetPicking();}
 document.body.classList.toggle('panel-hidden',!enabled);
 inspector.classList.toggle('open',enabled);
 $('panel-toggle').setAttribute('aria-pressed',String(enabled));
 $('panel-toggle').querySelector('span').textContent=enabled?'Terminé':'Meubler';
 invalidate();
}
$('panel-toggle').onclick=()=>{
 if(!document.body.classList.contains('panel-hidden'))return setEditing(false);
 placedView(false);showPanel('layout');
};
function showPanel(name,open=true){if(open){endTool();inspector.querySelector('.panels').scrollTop=0;}if(open&&$(name).hidden)resetPicking();document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===name);b.setAttribute('aria-selected',String(b.dataset.tab===name));});document.querySelectorAll('.tab-panel').forEach(p=>p.hidden=p.id!==name);if(open)setEditing(true);}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const same=b.classList.contains('active');if(compactLayout.matches&&same&&inspector.classList.contains('open')){inspector.classList.remove('open');return;}showPanel(b.dataset.tab,true);});
$('sheet-handle').onclick=()=>inspector.classList.toggle('open');
surfaceUI();renderRecentColours();choose('wall-mode',$('wall-mode').value);setPose('stand',false);setTableLength(localExtended,false);setQuality(view.quality);applyDaylight();showPanel('layout',false);
if(query.get('intro')==='1')startIntro();
requestAnimationFrame(frame);$('loading').hidden=true;
