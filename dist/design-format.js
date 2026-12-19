import {validatePax} from './pax.js?v=c515787553ab';
// Versioned, portable design format. Imported files are validated before changing the model.
export const DESIGN_FORMAT='ivry-design';
export const MAX_DESIGN_BYTES=8*1024*1024;
export const MAX_FURNITURE_COPIES=40;
export function validateDesign(input,spec){
const bad=message=>{throw new Error(message);};
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const number=(v,min,max,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)bad('Invalid '+label);return v;};
if(!record(input)||input.format!==DESIGN_FORMAT||input.version!==1)bad('Choose an Ivry design export (version 1).');
if(input.units!=='metres')bad('The design must use metres.');
if(!record(input.materials)||!record(input.ceilings)||!record(input.textures))bad('The design is missing finishes or ceiling settings.');
const materials={},textures={};
for(const key of spec.surfaces){const missing=input.materials[key]===undefined;const parent=spec.surfaceParents?.[key];const m=missing?(parent?input.materials[parent]:spec.surfaceDefaults?.[key]):input.materials[key];if(!record(m)||!spec.finishes.includes(m.finish)||!/^#[0-9a-f]{6}$/i.test(m.tint))bad('Invalid finish for '+key);materials[key]={finish:m.finish,tint:m.tint,roughness:number(m.roughness,.1,1,'roughness'),scale:number(m.scale,.25,4,'texture scale')};
const texture=input.textures[key]??(missing&&parent&&input.textures[parent]!==undefined?'@'+parent:undefined);if(texture!==undefined){const data=texture;if(typeof data!=='string'||data.length>1500000||(!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(data)&&!(data.startsWith('@')&&spec.surfaces.includes(data.slice(1)))))bad('Invalid texture for '+key);textures[key]=data;}}
for(const key of Object.keys(textures))resolveDesignTexture(textures,key);
const ids=new Set(spec.furnitureIds);if(!Array.isArray(input.furniture))bad('The furniture list does not match this apartment.');
// A piece may be marked removed, and a copy names the standard piece it was made from.
// Pieces that this apartment no longer has are dropped from older designs.
const bases=new Set(spec.copyBases||[]),retired=new Set(spec.retiredFurnitureIds||[]),copies=new Set(),furniture=[];
for(const item of input.furniture){if(!record(item)||typeof item.id!=='string')bad('Unknown or duplicate furniture item');if(retired.has(item.id))continue;
const place={id:item.id,x:number(item.x,-2,16,'furniture X'),z:number(item.z,-2,11,'furniture Y'),angle:number(item.angle,-100*Math.PI,100*Math.PI,'rotation')};
if(item.purchase!==undefined){
 const p=item.purchase;
 if(!record(p)||typeof p.owned!=='boolean'||(p.cents!==null&&(!Number.isSafeInteger(p.cents)||p.cents<0||p.cents>999999999)))bad('Invalid furniture ownership or price');
 place.purchase={owned:p.owned,cents:p.cents};
}
// Pieces sharing a group name move together; null means the piece was taken out of its group.
// People keep their pose: standing, or seated at a seat height.
if(item.pose!==undefined){if(item.pose!=='sit'&&item.pose!=='stand')bad('Invalid furniture pose');place.pose=item.pose;}if(item.seat!==undefined)place.seat=number(item.seat,.2,1.2,'seat height');
if(item.group!==undefined){if(item.group!==null&&(typeof item.group!=='string'||!/^[a-z][a-z0-9-]{0,23}$/.test(item.group)))bad('Invalid furniture group');place.group=item.group;}
if(item.of!==undefined){if(!bases.has(item.of)||!item.id.startsWith(item.of+'~')||!/^[1-9][0-9]{0,2}$/.test(item.id.slice(item.of.length+1))||copies.has(item.id)||copies.size>=MAX_FURNITURE_COPIES)bad('Unknown or duplicate furniture item');copies.add(item.id);furniture.push({...place,of:item.of});continue;}
if(!ids.delete(item.id))bad('Unknown or duplicate furniture item');
if(item.removed!==undefined){if(item.removed!==true)bad('Invalid furniture state');place.removed=true;}
furniture.push(place);}
// Pieces added after a design was saved take their original position.
for(const id of ids){const d=spec.furnitureDefaults?.[id];if(!d)bad('The furniture list does not match this apartment.');furniture.push({id,x:d.x,z:d.z,angle:d.angle});}
const ceilings={box:number(input.ceilings.box,2.4,3.4,'box ceiling'),main:number(input.ceilings.main,3.5,4.5,'main ceiling')};
const result={format:DESIGN_FORMAT,version:1,units:'metres',materials,textures,furniture,ceilings};
if(input.pax!==undefined)result.pax=validatePax(input.pax);
if(input.furnitureColours!==undefined){if(!record(input.furnitureColours))bad('Invalid furniture colours');const colours={};for(const [id,parts] of Object.entries(input.furnitureColours)){if(!(spec.furnitureIds.includes(id)||copies.has(id))||!record(parts))bad('Unknown furniture colour target');colours[id]={};for(const [part,colour] of Object.entries(parts)){if(!['wood','upholstery','bedding','frame','backrest','timber','basin','glass','lacquer','hair','skin','top','bottoms','shoes'].includes(part)||typeof colour!=='string'||!/^#[0-9a-f]{6}$/i.test(colour))bad('Invalid furniture colour');colours[id][part]=colour;}}result.furnitureColours=colours;}
// The scale figure's pose is optional; older designs show her standing.
if(input.figure!==undefined){if(!record(input.figure)||!['stand','sit'].includes(input.figure.pose))bad('Invalid figure pose');result.figure={pose:input.figure.pose};}
// The dining table extends; designs that do not say are shown extended.
if(input.diningTable!==undefined){if(!record(input.diningTable)||typeof input.diningTable.extended!=='boolean')bad('Invalid dining table state');result.diningTable={extended:input.diningTable.extended};}
if(input.recentColours!==undefined){if(!Array.isArray(input.recentColours)||input.recentColours.length>12||input.recentColours.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))bad('Invalid saved colour palette');result.recentColours=[...new Set(input.recentColours.map(c=>c.toLowerCase()))];}
if(JSON.stringify(result).length>MAX_DESIGN_BYTES)bad('This design is too large (maximum 8 MB).');
return result;
}
export function designFingerprint(design){return JSON.stringify({pax:design.pax,materials:design.materials,textures:design.textures,furniture:design.furniture,ceilings:design.ceilings,recentColours:design.recentColours,furnitureColours:design.furnitureColours,figure:design.figure,diningTable:design.diningTable});}

// References preserve a formerly shared texture without duplicating it per wall.
export function resolveDesignTexture(textures,key){
const seen=new Set();let data=textures[key];
while(typeof data==='string'&&data.startsWith('@')){if(seen.has(key))throw new Error('Cyclic texture reference');seen.add(key);key=data.slice(1);data=textures[key];}
if(typeof data!=='string'||!data.startsWith('data:image/'))throw new Error('Missing texture reference');return data;
}
