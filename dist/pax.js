import {officeAccessories} from './shelf-details.js?v=61d27ebca0ad';
import * as THREE from './vendor/three.module.js';

// IKEA France, 236 cm high PAX frames and 229 cm hinged fronts.
// Swatches approximate the catalogue finishes under neutral lighting.
export const paxFinishes={
 white:['Blanc','#f4f3ef'],oak:['Chêne blanchi','#d5bf9e'],taupe:['Gris beige','#a49c90'],
 graphite:['Gris foncé','#474947'],grey:['Gris','#919694'],sage:['Vert gris','#819080'],
 cream:['Blanc cassé','#ece6d9'],sand:['Beige clair','#dfd1bd'],blue:['Bleu','#495a72'],
 red:['Brun rouge','#844c3f'],silver:['Miroir','#bed0d6'],walnut:['Placage noyer','#72503a'],
 natural:['Placage chêne','#b68d5e'],brown:['Chêne brun','#74543b'],dark:['Chêne foncé','#4b392e'],
 mist:['Gris clair','#c4c5c5']
};
export const paxFrames=['white','oak','taupe','graphite'];
// Number of recessed fields, followed by surface treatment.
export const paxDoors={
 FORSAND:[['white','oak','taupe'],0],
 BERGSBO:[['white','oak','taupe','graphite'],5],
 GRIMO:[['white','grey','sage'],2],
 FARDAL:[['white','mist'],0,'gloss'],
 FLISBERGET:[['cream','sand'],3],
 GULLABERG:[['white','grey'],3],
 REINSVOLL:[['taupe','sage'],0,'grip'],
 STORKLINTA:[['natural','dark'],0],
 'Verre TONSTAD':[['natural','brown'],1,'glass'],
 'Verre TYSSEDAL':[['white'],2,'glass'],
 TONSTAD:[['cream','natural','brown'],1],
 TYSSEDAL:[['white','taupe'],2],
 VIKANES:[['white','red'],0,'grip'],
 FYRUDDEN:[['blue'],1],
 BJÖRNESKOGEN:[['walnut'],0],
 KAMMARTORP:[['grey'],1,'mirror'],
 ÅHEIM:[['silver'],0,'mirror']
};
export const narrowFronts=['FORSAND-white','FORSAND-taupe','FARDAL-white','ÅHEIM-silver'];
export const defaultPax={frame:'white',door:'FORSAND',finish:'white',narrow:'auto'};
function validateStyle(p){
 if(!p||typeof p.door!=='string'||!paxFrames.includes(p.frame)||!Object.hasOwn(paxDoors,p.door)||
    !paxDoors[p.door][0].includes(p.finish)||!(p.narrow==='auto'||narrowFronts.includes(p.narrow)))
  throw new Error('Unsupported PAX frame or door finish.');
 return {frame:p.frame,door:p.door,finish:p.finish,narrow:p.narrow};
}
export function validatePax(p){
 const result=validateStyle(p);
 if(p.byId===undefined)return result;
 if(!p.byId||typeof p.byId!=='object'||Array.isArray(p.byId))throw new Error('Invalid wardrobe options.');
 result.byId={};
 for(const [id,style] of Object.entries(p.byId)){
  if(!/^(?:(?:wardrobe-1|wardrobe-2|wardrobe-office|cupboard-entry|pax100)(?:~[1-9][0-9]{0,2})?|shower|recess|laundry)$/.test(id))
   throw new Error('Unknown wardrobe.');
  result.byId[id]=validateStyle(style);
 }
 return result;
}
export function quarterFront(p){
 const match=p.door+'-'+p.finish;
 return p.narrow==='auto'?(narrowFronts.includes(match)?match:'ÅHEIM-silver'):p.narrow;
}

export function paxBuilder(wood){
 const materials=new Map();
 function finish(key,type){
  const id=key+'-'+type;
  if(!materials.has(id)){
   const timber=['oak','brown','natural','walnut','dark'].includes(key);
   const m=new THREE.MeshStandardMaterial({color:paxFinishes[key][1],roughness:type==='gloss'?.15:.59});
   if(timber&&wood?.map){m.map=wood.map;m.bumpMap=wood.bumpMap;m.bumpScale=.1;}
   if(type==='glass'){m.color.set('#acb8b8');m.metalness=.45;m.roughness=.12;}
   if(key==='silver'){m.metalness=.94;m.roughness=.08;}
   materials.set(id,m);
  }
  return materials.get(id);
 }
 const pull=new THREE.MeshStandardMaterial({color:'#827a70',metalness:.8,roughness:.36});
 function populate(root,p){
  const {modules,depth,height,custom,frontOnly}=root.userData.pax;
  root.traverse(o=>o.geometry?.dispose());
  root.clear();root.userData.bounds=null;
  const width=modules.reduce((a,b)=>a+b,0),frame=finish(p.frame);
  const panel=(x,y,z,w,h,d,m)=>{
   const part=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
   part.position.set(x,y+h/2,z);part.castShadow=part.receiveShadow=true;root.add(part);
  };
  const face=depth/2-.02;
  // IKEA 706.038.51 adds 20 cm to the run. Keep the centre of the
  // combined footprint on the saved anchor, including when rotated.
  let left=-width/2;
  if(root.userData.pax.sideUnit){
   left+=.10;
   const x=left-.10,z=-.01,oak=finish('oak');
   panel(left-.009,0,z,.018,height,.58,oak);
   for(const edge of [-1,1])panel(x-.009,0,z+edge*.281,.182,height,.018,oak);
   panel(x,0,z,.175,.07,.544,oak);
   for(const y of [.07,.32,.652,.984,1.316,1.649,1.881,2.113,height-.018])
    panel(x-.009,y,z,.182,.018,.544,oak);
   const books=officeAccessories();
   books.rotation.y=-Math.PI/2;
   books.position.set(x-.009,0,z);
   root.add(books);
  }
  for(const span of modules){
   if(!frontOnly){
    // Full-depth gables, thin back and shelves leave the case hollow.
    const inner=span-.038;
    for(const x of [left+.01,left+span-.01])panel(x,.07,-.01,.018,height-.07,depth-.02,frame);
    panel(left+span/2,.07,-depth/2+.004,inner,height-.07,.008,frame);
    for(const y of [.07,.43,.82,1.21,1.60,1.99,height-.018])
     panel(left+span/2,y,-.01,inner,.018,depth-.04,frame);
    panel(left+span/2,0,-.025,span-.035,.07,depth-.08,frame);
   }
   const leaves=custom?[span]:span===1?[.5,.5]:span===.75?[.5,.25]:[.5];
   for(const [i,w] of leaves.entries()){
    const [model,colour]=w===.25?quarterFront(p).split('-'):[p.door,p.finish];
    const [,count,type]=paxDoors[model],m=finish(colour,type);
    const x=left+w/2,h=height-.07,y=.067;
    const edge=x+(i?-1:1)*(w/2-.045);
    const start=root.children.length;
    panel(x,y,face+.007,w-.005,h,.014,m);
    if(count){
     const rail=.061;
     for(const sign of [-1,1])panel(x+sign*(w/2-rail/2-.0025),y,face+.017,rail,h,.006,m);
     for(let j=0;j<=count;j++)panel(x,y+(h-rail)*j/count,face+.017,w-2*rail-.005,rail,.006,m);
     if(type==='glass'){
      const bottom=y+rail+(count===2?(h-rail)/2:0);
      panel(x,bottom,face+.015,w-2*rail-.005,y+h-rail-bottom,.002,finish('white','glass'));
     }
     if(type==='mirror')panel(x,y+rail,face+.015,w-2*rail-.005,h-2*rail,.002,finish('silver'));
    }else if(type==='grip'){
     panel(edge,.78,face+.015,.016,.47,.002,finish('graphite'));
    }
    if(type!=='grip'&&model!=='ÅHEIM')panel(edge,.94,face+.023,.014,.135,.02,pull);
    // The washing machine front already swings on its own parent.
    if(!frontOnly){
     const pivot=new THREE.Group(),side=i?1:-1;
     pivot.position.set(x+side*(w/2-.0025),0,face+.02);
     pivot.userData.hinge={side,width:w,open:false,progress:0};
     for(const part of root.children.slice(start)){
      part.position.sub(pivot.position);
      pivot.add(part);
     }
     root.add(pivot);
    }
    left+=w;
   }
  }
  return root;
 }
 function make(modules,p,options={}){
  const root=new THREE.Group();
  root.userData.pax={modules,depth:.60,height:2.364,...options};
  return populate(root,p);
 }
 return {make,populate};
}

// Rotate around the outer stile in cabinet space, even after moving a PAX.
export function stepPaxDoor(pivot,dt){
 const h=pivot.userData.hinge;
 const target=h.open?1:0;
 if(h.progress===target)return false;
 h.progress+=Math.sign(target-h.progress)*Math.min(Math.abs(target-h.progress),dt*2.35);
 const t=h.progress;
 pivot.rotation.y=h.side*t*t*(3-2*t)*Math.PI/2;
 pivot.parent.userData.bounds=null;
 return true;
}
