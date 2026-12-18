import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryTotals,priceCents} from '../dist/inventory.js';
import {designFingerprint,validateDesign} from '../dist/design-format.js';
import {livingArrangement,livingPresets} from '../dist/furniture-models.js';

test('EUR prices preserve cents and distinguish free from unpriced',()=>{
 assert.equal(priceCents(' 1,09 '),109);
 assert.equal(priceCents('120.5'),12050);
 assert.equal(priceCents('0'),0);
 assert.equal(priceCents(''),null);
 for(const invalid of ['-2','1.199','2e5','a','10000000'])assert.throws(()=>priceCents(invalid));
 const rows=[{owned:true,cents:109},{owned:false,cents:12050},{owned:false,cents:0},{owned:false,cents:null},{owned:true,cents:null}];
 assert.deepEqual(inventoryTotals(rows),{count:5,owned:2,total:12159,remaining:12050,missing:2,missingToBuy:1});
});
test('Inventory survives validation and changes shared design fingerprints',()=>{
 const spec={surfaces:[],finishes:[],furnitureIds:['sdb-vanity'],copyBases:['tikamoon-magda']};
 const item={id:'sdb-vanity',x:1,z:1,angle:0};
 const design={format:'ivry-design',version:1,units:'metres',materials:{},textures:{},ceilings:{box:2.48,main:4},furniture:[item,{...item,id:'tikamoon-magda~1',of:'tikamoon-magda'}]};
 const original=validateDesign(design,spec);
 item.purchase={owned:true,cents:12345};
 design.furniture[1].purchase={owned:false,cents:0};
 const saved=validateDesign(JSON.parse(JSON.stringify(design)),spec);
 assert.deepEqual(saved,design);
 assert.notEqual(designFingerprint(original),designFingerprint(saved));
 for(const purchase of [{owned:1,cents:null},{owned:true,cents:1.2},{owned:false,cents:-1},null]){
  item.purchase=purchase;
  assert.throws(()=>validateDesign(design,spec),/ownership or price/);
 }
});
test('Living presets retain ownership and prices when repositioning furniture',()=>{
 const purchase={owned:true,cents:15900};
 for(const preset of livingPresets){
  const next=livingArrangement(preset,[{id:'dining-table',purchase}]);
  assert.deepEqual(next.furniture.find(row=>row.id==='dining-table').purchase,purchase);
 }
});
