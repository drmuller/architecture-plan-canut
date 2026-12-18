import test from 'node:test';
import assert from 'node:assert/strict';
import {publicConfig,check} from '../scripts/supabase.mjs';

const url='https://abcdefghijklmnopqrst.supabase.co';
const config=publicConfig(url,'sb_publishable_example');
test('Supabase setup refuses privileged keys and unrelated hosts',()=>{
 for(const key of ['sb_secret_example','eyJ.example.token',undefined])assert.throws(()=>publicConfig(url,key));
 assert.throws(()=>publicConfig(url+'.example.org',config.publishableKey));
});
test('Supabase check reads only metadata and detects hidden rows',async()=>{
 const revision=await check(config,async(path,options)=>{
  assert.equal(path,url+'/rest/v1/ivry_design?id=eq.ivry&select=revision,updated_at');
  assert.equal(options.method??'GET','GET');
  assert.equal(options.headers.apikey,config.publishableKey);
  return Response.json([{revision:7}]);
 });
 assert.equal(revision,7);
 await assert.rejects(check(config,async()=>Response.json([])),/inaccessible/);
 await assert.rejects(check(config,async()=>new Response(null,{status:401})),/401/);
});
