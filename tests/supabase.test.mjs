import test from 'node:test';
import assert from 'node:assert/strict';
import {publicConfig,check} from '../scripts/supabase.mjs';

const url='https://abcdefghijklmnopqrst.supabase.co';
const config=publicConfig(url,'sb_publishable_example');
test('Supabase setup refuses privileged keys and unrelated hosts',()=>{
 for(const key of ['sb_secret_example','eyJ.example.token',undefined])assert.throws(()=>publicConfig(url,key));
 assert.throws(()=>publicConfig(url+'.example.org',config.publishableKey));
});
test('Supabase check reads only metadata and allows an empty catalogue',async()=>{
 const revision=await check(config,async(path,options)=>{
  assert.equal(path,url+'/rest/v1/ivry_publications?is_default=eq.true&select=revision,published_at');
  assert.equal(options.method??'GET','GET');
  assert.equal(options.headers.apikey,config.publishableKey);
  return Response.json([{revision:7}]);
 });
 assert.equal(revision,7);
 assert.equal(await check(config,async()=>Response.json([])),0);
 await assert.rejects(check(config,async()=>new Response(null,{status:401})),/401/);
});

import {homeDesign} from '../dist/home-design.js';
test('Offline public fallback contains the December layout and no private purchases',()=>{
 assert.ok(homeDesign.furniture.some(f=>f.of==='sofa-carmo-chaise'));
 assert.equal(homeDesign.furniture.filter(f=>f.of==='projector').length,2);
 assert.ok(!homeDesign.furniture.some(f=>'purchase' in f||'owned' in f||'cents' in f));
});
