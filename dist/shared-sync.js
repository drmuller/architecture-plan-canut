// The server checks auth.uid() against its private allowlist on every RPC.
export async function startSharedDesign(unlock){
 const $=id=>document.getElementById(id);
 const api=window.ivryDesign, config=window.IVRY_SHARED_CONFIG;
 const status=message=>{$('cloud-status').textContent=message;};
 if(!config?.url||!config.publishableKey)return;
 if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(config.url)||!/^sb_publishable_[\w-]+$/.test(config.publishableKey)){
  status('Configuration Supabase invalide. Projet initial en lecture seule.');return;
 }
 const client=window.supabase.createClient(config.url,config.publishableKey,{
  auth:{flowType:'pkce',detectSessionInUrl:false},
  global:{fetch:(input,options={})=>fetch(input,{...options,signal:AbortSignal.timeout(20000)})}
 });
 const list=$('cloud-list');
 let admin=false, active=null, dirty=false, busy=false, timer, blocked=false;
 const unwrap=({error,data})=>{if(error)throw error;return data;};
 const rpc=async(op,args={})=>unwrap(await client.rpc('ivry_admin',{op,...args}));
 const key=row=>({target:row.id,expected:row.revision});
 const when=date=>new Date(date).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
 const label=()=>active?active.name+' · v'+active.revision:'Brouillon local';
 const node=(parent,tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 };
 function errorMessage(error){
  if(error.code==='40001')return 'Une autre version existe. Dupliquez votre brouillon ou rechargez la liste avant de rouvrir le projet.';
  return error.message||'Connexion impossible. Réessayez.';
 }
 async function run(action){
  if(busy)return;
  busy=true;
  $('cloud').inert=true;
  try{await action();}
  catch(e){
   if(e.code==='40001')blocked=true;
   status(errorMessage(e));
  }finally{
   busy=false;
   $('cloud').inert=false;
  }
 }
 function button(parent,title,action,primary=false){
  const button=node(parent,'button',title);
  if(primary)button.className='primary';
  button.onclick=()=>run(action);
 }
 async function loadPublic(row){
  const {payload}=unwrap(await client.from('ivry_publications').select('payload').eq('id',row.id).single());
  if(admin)return;
  await api.apply(payload,{markChanged:false});
  $('active-name').textContent=row.name;
  api.preview();
  status(row.is_default?'Disposition par défaut':'Consultation publique');
 }
 async function publicList(){
  const rows=unwrap(await client.from('ivry_publications').select('id,name,is_default,published_at').order('published_at',{ascending:false}));
  if(admin)return;
  list.replaceChildren();
  for(const row of rows){
   const card=node(list,'article','');
   node(card,'strong',(row.is_default?'★ ':'')+row.name);
   node(card,'small','Publiée le '+when(row.published_at));
   button(card,'Visiter',async()=>{await loadPublic(row);$('save-dialog').close();},true);
  }
  const main=rows.find(row=>row.is_default);
  if(main)await loadPublic(main);
 }
 function schedule(){
  clearTimeout(timer);
  if(!active||blocked)return;
  timer=setTimeout(()=>{
   if(busy||api.busy){schedule();return;}
   run(()=>save());
  },3000);
 }
 function changed(){
  dirty=true;
  if(!blocked)status(active?'Modifications en attente…':'Brouillon local · Enregistrez pour créer une disposition.');
  schedule();
 }
 async function save(){
  if(!active)return create(api.capture());
  if(blocked)throw Error('Conflit de versions. Dupliquez le brouillon ou rouvrez la disposition.');
  if(!dirty){status(label()+' · À jour');return;}
  clearTimeout(timer);
  const epoch=api.epoch;
  const row=await rpc('save',{...key(active),design:api.capture()});
  active=row;
  dirty=epoch!==api.epoch;
  await api.saveLocal(false);
  if(dirty)schedule();
  else status(label()+' · Enregistré');
  if($('save-dialog').open)await refresh();
 }
 async function select(row,design){
  clearTimeout(timer);
  await api.apply(design,{markChanged:false});
  active=row;dirty=blocked=false;
  await api.saveLocal(false);
  status(label()+' · Enregistré');
  await refresh();
 }
 function mayLeave(){
  return !dirty||confirm('Quitter ce brouillon sans enregistrer ses modifications dans le cloud ?');
 }
 $('name-cancel').onclick=()=>$('name-dialog').close('cancel');
 function askName(heading,name){
  const modal=$('name-dialog'),field=$('cloud-name');
  $('name-title').textContent=heading;
  field.value=name.slice(0,60);
  modal.returnValue='cancel';
  modal.showModal();
  field.select();
  return new Promise(resolve=>modal.addEventListener('close',()=>resolve(modal.returnValue==='save'?field.value.trim():null),{once:true}));
 }
 async function create(design,name='Ma disposition'){
  const title=await askName('Nouvelle disposition',name);
  if(!title)return;
  const row=await rpc('create',{title,design:api.validate(design)});
  await select(row,design);
 }
 async function open(row){
  if(!mayLeave())return;
  const design=await rpc('read',key(row));
  await select(row,design);
  $('save-dialog').close();
 }
 async function history(row,more){
  const previous=more.querySelector('section');
  if(previous){previous.remove();return;}
  const versions=await rpc('history',{target:row.id});
  const box=node(more,'section','');
  for(const v of versions){
   button(box,'Restaurer v'+v.revision+' · '+when(v.saved_at),async()=>{
    if(!mayLeave()||!confirm('Restaurer cette version dans un nouveau brouillon de la même disposition ?'))return;
    const design=api.validate(await rpc('read',{target:row.id,expected:v.revision}));
    const saved=await rpc('save',{...key(row),design});
    await select(saved,design);
   });
  }
 }
 async function update(row,op){
  const current=active?.id===row.id;
  if(current&&dirty)throw Error('Enregistrez vos modifications avant cette opération.');
  const args=key(row);
  if(op==='rename'){
   args.title=await askName('Renommer la disposition',row.name);
   if(!args.title)return;
  }
  if(op==='delete'&&!confirm('Supprimer définitivement « '+row.name+' » et son historique ?'))return;
  if(op==='publish'&&!confirm('Publier « '+row.name+' » avec ses textures, sans prix ni informations d’achat ?'))return;
  const result=await rpc(op,args);
  if(current){
   active=op==='delete'?null:result;
   await api.saveLocal(false);
  }
  status('Dispositions mises à jour.');
  await refresh();
 }
 async function refresh(rows){
  rows=rows||await rpc('list');
  list.replaceChildren();
  $('active-name').textContent=active?.name||'Brouillon local';
  $('cloud-copy').hidden=!active;
  api.preview();
  if(!rows.length)node(list,'p','Enregistrez votre première disposition pour la retrouver ici.');
  for(const row of rows){
   const card=node(list,'article','');
   if(row.id===active?.id)card.className='current';
   node(card,'strong',(row.is_default?'★ ':'')+row.name+(row.id===active?.id?' · En cours':''));
   node(card,'small','v'+row.revision+' · '+when(row.updated_at)+' · '+(row.published?'Publiée v'+row.published:'Privée'));
   button(card,'Ouvrir',()=>open(row),true);
   const more=node(card,'details','');
   node(more,'summary','Gérer');
   if(row.published!==row.revision)button(more,'Publier',()=>update(row,'publish'));
   if(row.published&&!row.is_default){
    button(more,'Définir par défaut',()=>update(row,'default'));
    button(more,'Masquer',()=>update(row,'hide'));
   }
   button(more,'Historique',()=>history(row,more));
   button(more,'Renommer',()=>update(row,'rename'));
   if(!row.is_default)button(more,'Supprimer',()=>update(row,'delete'));
  }
 }
 async function enable(rows){
  const base=await unlock();
  list.replaceChildren();
  admin=true;
  $('cloud-admin').hidden=false;
  $('login-open').hidden=true;
  dialog.close();
  if(base?.url===config.url&&base.id){
   const row=rows.find(r=>r.id===base.id);
   if(row){
    active={...row,revision:base.revision};
    blocked=row.revision!==base.revision;
    dirty=blocked||base.dirty;
   }
  }
  window.ivrySharing={changed,base:()=>active?{id:active.id,revision:active.revision,url:config.url,dirty}:null};
  status(blocked?'Version distante plus récente. Dupliquez ou rouvrez la disposition.':label()+' · Administrateur');
  if(dirty)schedule();
  await refresh(rows);
  $('cloud-refresh').onclick=()=>run(()=>refresh());
  $('cloud-new').onclick=()=>run(()=>mayLeave()&&create(api.initial(),'Appartement initial'));
  $('cloud-copy').onclick=()=>run(()=>create(api.capture(),(active?.name||'Appartement')+' · copie'));
  $('cloud-save').onclick=()=>run(()=>save());
  $('cloud-legacy').onclick=()=>run(async()=>{
   if(!mayLeave())return;
   const design=await rpc('legacy');
   if(!design)throw Error('Aucun ancien projet partagé.');
   await create(design,'Ancien projet partagé');
  });
  $('cloud-migrate').onclick=()=>run(async()=>{
   const records=await api.localLayouts();
   if(!records.length)return status('Aucune disposition locale à copier.');
   if(!confirm('Copier les dispositions locales avec les finitions initiales ? Les noms existants seront ignorés.'))return;
   const names=new Set((await rpc('list')).map(r=>r.name));
   let count=0;
   for(const record of records){
    if(names.has(record.name))continue;
    await rpc('create',{title:record.name,design:record.design});count++;
   }
   await refresh();status(count+' disposition(s) copiée(s).');
  });
  $('cloud-out').onclick=()=>run(async()=>{
   if(!mayLeave())return;
   await api.saveLocal(false);
   unwrap(await client.auth.signOut({scope:'local'}));
   location.reload();
  });
  client.auth.onAuthStateChange((event,session)=>{
   if(admin&&(event==='SIGNED_OUT'||!session))location.reload();
  });
 }
 const dialog=$('cloud-login'),form=$('cloud-form'),message=$('login-message');
 $('login-open').onclick=()=>dialog.showModal();
 $('login-close').onclick=()=>dialog.close();
 dialog.onclose=()=>{form.reset();message.textContent='';};
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 async function login(link){
  const email=$('login-email').value.trim();
  if(form.inert||!$('login-email').reportValidity())return;
  form.inert=true;
  message.textContent=link?'Envoi en cours…':'Connexion en cours…';
  try{
   if(link){
    unwrap(await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}}));
    message.textContent='Ouvrez le lien reçu dans ce même navigateur.';
   }else{
    unwrap(await client.auth.signInWithPassword({email,password:$('login-password').value}));
    await enable(await rpc('list'));
   }
  }catch(error){
   if(error.code==='42501')await client.auth.signOut({scope:'local'});
   message.textContent=error.code==='invalid_credentials'?'E-mail ou mot de passe incorrect.':
    error.code==='42501'?'Ce compte ne dispose pas des droits administrateur.':
    'Connexion impossible. Réessayez dans quelques instants.';
  }finally{
   form.inert=false;
   $('login-password').value='';
  }
 }
 form.onsubmit=event=>{event.preventDefault();login(false);};
 $('login-link').onclick=()=>login(true);
 await api.ready;
 const url=new URL(location.href);
 const code=url.searchParams.get('code');
 if(code){url.searchParams.delete('code');window.history.replaceState(null,'',url);}
 try{
  if(code)unwrap(await client.auth.exchangeCodeForSession(code));
  const {session}=unwrap(await client.auth.getSession());
  if(session){
   const rows=await rpc('list');
   await enable(rows);return;
  }
 }catch(e){
  if(e.code==='42501')await client.auth.signOut({scope:'local'});
  status('Accès administrateur indisponible. '+errorMessage(e));
 }
 $('login-open').hidden=false;
 try{await publicList();}
 catch{status('Projet initial · Connexion au catalogue indisponible.');}
}
