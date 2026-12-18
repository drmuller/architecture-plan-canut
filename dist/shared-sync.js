import {SharedDesignSession} from './shared-session.js?v=4d5e7ad1b1d1';
function startSharedDesign(){
const api=window.ivryDesign,$=id=>document.getElementById(id),config=window.IVRY_SHARED_CONFIG||{};
if(!api||!config.url||!config.publishableKey)return;
let origin;try{const url=new URL(config.url);if(url.protocol!=='https:'||url.username||url.password)throw Error();origin=url.origin;}catch{$('shared-status').textContent='Adresse du stockage partagé invalide';return;}
if(config.publishableKey.startsWith('sb_secret_')){$('shared-status').textContent='Utilisez une clé publique, jamais une clé secrète';return;}
if(config.publishableKey.startsWith('eyJ')){try{const payload=JSON.parse(atob(config.publishableKey.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(payload.role!=='anon')throw Error();}catch{$('shared-status').textContent='Utilisez une clé publique ou anonyme';return;}}
async function request(path,body){const response=await fetch(origin+'/rest/v1/'+path,{method:body?'POST':'GET',headers:{apikey:config.publishableKey,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});let data;try{data=await response.json();}catch{throw new Error('Réponse illisible du stockage partagé.');}if(!response.ok){const error=new Error(data.message||'Échec de la requête de partage ('+response.status+').');error.code=data.code;error.status=response.status;throw error;}return data;}
const conflictBox=document.createElement('div');conflictBox.className='save-status';conflictBox.hidden=true;const message=document.createElement('p');message.textContent='Une version plus récente a été enregistrée. Exportez votre brouillon, chargez la dernière version ou remplacez-la par votre brouillon.';const replace=document.createElement('button');replace.className='wide';replace.textContent='Remplacer le projet partagé par mon brouillon';conflictBox.append(message,replace);$('design-status').before(conflictBox);
const session=new SharedDesignSession({
read:async()=>{const rows=await request('ivry_design?id=eq.ivry&select=revision,payload,updated_at');return rows[0];},
write:async(revision,payload)=>{const rows=await request('rpc/ivry_save_design',{expected_revision:revision,design:payload});return rows[0];},
capture:api.capture,apply:payload=>api.apply(payload,{markChanged:false}),fingerprint:api.fingerprint,busy:()=>api.busy,
onPersist:()=>api.saveLocal(false),
onChange:s=>{const error=!!s.error;conflictBox.hidden=!s.conflict;$('save-shared').disabled=s.working||s.conflict;$('load-shared').disabled=s.working;replace.disabled=s.working;
$('shared-status').textContent=s.working?'Connexion au projet partagé…':s.conflict?'Une version plus récente est disponible':error?'Vérifiez la connexion au projet partagé':s.dirty?'Modifications non partagées':'Projet partagé à jour';
$('shared-detail').textContent=s.error||(s.conflict?'Votre brouillon local est conservé.':s.dirty?'Enregistrez le projet partagé pour rendre vos modifications visibles.':`Version ${s.revision??0} · Toute personne disposant du lien peut modifier le projet. Vérification toutes les 10 secondes.`);
}
});
window.ivrySharing={changed:()=>session.changed(),base:()=>{const b=session.base();return b?{...b,url:origin}:null;}};
$('save-shared').onclick=()=>session.save();
$('load-shared').onclick=async()=>{if(session.dirty&&!window.confirm('Remplacer le brouillon local par le projet partagé ? Exportez d’abord votre brouillon pour le conserver.'))return;await session.refresh({discard:true});};
replace.onclick=()=>session.save({replaceLatest:true});
api.ready.then(recovery=>{if(recovery?.base?.url!==origin)recovery={hasDraft:recovery?.hasDraft,base:null};return session.initialize(recovery);});
setInterval(()=>{if(!document.hidden)session.refresh();},10000);window.addEventListener('focus',()=>session.refresh());
}
if(window.ivryDesign)startSharedDesign();else window.addEventListener('ivry-design-ready',startSharedDesign,{once:true});
