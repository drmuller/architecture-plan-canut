import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const configFile=new URL('../dist/shared-config.js',import.meta.url);

export function publicConfig(url,publishableKey){
 if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url))throw Error('Adresse de projet Supabase invalide.');
 if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey))throw Error('Utilisez uniquement une clé sb_publishable_.');
 return {url:new URL(url).origin,publishableKey};
}

export async function check(config,request=fetch){
 const {url,publishableKey}=publicConfig(config.url,config.publishableKey);
 const response=await request(url+'/rest/v1/ivry_publications?is_default=eq.true&select=revision,published_at',{
  headers:{apikey:publishableKey},signal:AbortSignal.timeout(10000),redirect:'error'
 });
 if(!response.ok)throw Error('Supabase HTTP '+response.status+' — vérifiez la clé, la Data API et le schéma.');
 const rows=await response.json();
 if(Array.isArray(rows)&&!rows.length)return 0;
 if(rows.length!==1||!Number.isInteger(rows[0]?.revision))throw Error('Projet ivry absent ou inaccessible. Vérifiez le schéma et les droits de lecture.');
 return rows[0].revision;
}

async function main(){
 if(process.argv[2]==='configure'){
  const config=publicConfig(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY);
  await writeFile(configFile,'// Public browser configuration. Never include secret keys.\nwindow.IVRY_SHARED_CONFIG='+JSON.stringify(config)+';\n');
  console.log('Configuration enregistrée. Lancez npm run build.');
 }else{
  globalThis.window={};
  await import(configFile);
  console.log('Lecture Supabase réussie · version',await check(window.IVRY_SHARED_CONFIG));
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 main().catch(error=>{console.error(error.message,error.cause?.code||'');process.exitCode=1;});
}
