import assert from 'node:assert/strict';
import {validateDesign,designFingerprint,MAX_FURNITURE_COPIES} from '../dist/design-format.js';
const spec={surfaces:['floor'],finishes:['oak'],furnitureIds:['table','chair-a','person'],copyBases:['table','chair-a'],retiredFurnitureIds:['chair-old'],furnitureDefaults:{table:{x:1,z:1,angle:0},'chair-a':{x:2,z:2,angle:0},person:{x:3,z:3,angle:0}}};
const base={format:'ivry-design',version:1,units:'metres',materials:{floor:{finish:'oak',tint:'#ffffff',roughness:.7,scale:1}},textures:{},ceilings:{box:2.9,main:4}};
const at=(id,extra={})=>({id,x:2,z:2,angle:0,...extra});
// A plain design is unchanged, so designs saved before copies existed still compare equal.
const plain={...base,furniture:[at('table'),at('chair-a'),at('person')]};assert.deepEqual(validateDesign(plain,spec),plain);
// Removed pieces and copies survive a round trip, with their colours.
const edited={...base,furniture:[at('table'),at('chair-a',{removed:true}),at('person'),at('chair-a~1',{of:'chair-a'}),at('chair-a~12',{of:'chair-a'}),at('table~1',{of:'table'})],furnitureColours:{'chair-a~1':{upholstery:'#bd8065'}}};
assert.deepEqual(validateDesign(JSON.parse(JSON.stringify(edited)),spec),edited);assert.notEqual(designFingerprint(plain),designFingerprint(edited));
// Pieces the apartment no longer has are dropped; missing ones come back at their defaults.
const old={...base,furniture:[at('table'),at('chair-old'),at('chair-a')]};
assert.deepEqual(validateDesign(old,spec).furniture.map(f=>f.id),['table','chair-a','person']);
// Anything else is refused.
for(const bad of [at('chair-b'),at('chair-a~1',{of:'person'}),at('chair-a~1',{of:'table'}),at('chair-a~0',{of:'chair-a'}),at('chair-a~x',{of:'chair-a'}),at('chair-a~1234',{of:'chair-a'}),at('table',{removed:'yes'}),at('table')])
 assert.throws(()=>validateDesign({...base,furniture:[at('table'),at('chair-a'),at('person'),bad]},spec),/furniture/,JSON.stringify(bad));
assert.throws(()=>validateDesign({...base,furniture:[at('table'),at('chair-a'),at('person'),at('chair-a~1',{of:'chair-a'}),at('chair-a~1',{of:'chair-a'})]},spec));
assert.throws(()=>validateDesign({...plain,furnitureColours:{'chair-a~1':{upholstery:'#bd8065'}}},spec),/colour/);
// The number of copies is bounded.
const many=n=>({...base,furniture:[at('table'),at('chair-a'),at('person'),...Array.from({length:n},(_,i)=>at('chair-a~'+(i+1),{of:'chair-a'}))]});
assert.equal(validateDesign(many(MAX_FURNITURE_COPIES),spec).furniture.length,3+MAX_FURNITURE_COPIES);assert.throws(()=>validateDesign(many(MAX_FURNITURE_COPIES+1),spec));
// Groups: a name shared by pieces, or null for a piece taken out of its default group.
const grouped={...base,furniture:[at('table',{group:'dining'}),at('chair-a',{group:'dining'}),at('person',{group:null})]};assert.deepEqual(validateDesign(JSON.parse(JSON.stringify(grouped)),spec),grouped);
for(const group of ['Dining','','x'.repeat(30),3,{}])assert.throws(()=>validateDesign({...base,furniture:[at('table',{group}),at('chair-a'),at('person')]},spec),/group/);
console.log('PASS: saved designs keep copies and removals, drop retired pieces, and refuse anything unknown');
