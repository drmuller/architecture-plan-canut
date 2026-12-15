#!/usr/bin/env node
// Films a guided visit of the apartment, room by room, and encodes it as an MP4.
//
//   node scripts/tour-video.cjs                     full film -> video/atelier-canut-tour.mp4
//   node scripts/tour-video.cjs --stills            three stills per shot -> video/stills/ (quick check)
//   node scripts/tour-video.cjs --only living,kitchen     redraw those shots, then cut the film again
//   node scripts/tour-video.cjs --clean                    delete the kept frames afterwards
//   node scripts/tour-video.cjs --size 1920x1080 --fps 30 --workers 4 --out my-tour.mp4
//
// Needs Node 18+, Playwright with Chromium (npm i -D playwright && npx playwright install chromium)
// and ffmpeg on the PATH. Each frame is drawn on its own from the shot list below, so the film
// is the same on every run and the frames can be rendered by several browsers at once.
// To change the visit, edit SHOTS: cameras and people are in metres, x from the west wall,
// z from the north wall, y up; times of day are minutes after midnight in Lyon.
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os'),{spawnSync}=require('child_process');
const {chromium}=require('playwright');

const args=process.argv.slice(2),flag=name=>args.includes('--'+name),option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const repo=path.resolve(__dirname,'..'),dist=path.join(repo,'dist');
const [WIDTH,HEIGHT]=option('size','1280x720').split('x').map(Number),FPS=Number(option('fps',24));
const WORKERS=Number(option('workers',Math.max(1,Math.min(4,os.cpus().length))));
const OUT=path.resolve(repo,option('out','video/atelier-canut-tour.mp4')),ONLY=option('only','').split(',').filter(Boolean);
const FRAMES=path.join(path.dirname(OUT),'frames');
const DATE='2026-09-22',DAY=15*60,DUSK=20*60+5;

// People stand still at a point [x,z,heading in degrees] or walk a path [[x,z],...] at 0.9 m/s.
const still=(id,x,z,heading)=>({id,at:[x,z,heading]});
const walk=(id,points,delay=0,speed=.9)=>({id,path:points,delay,speed});
const away=id=>({id,hidden:true});
const SOPHIA='person',NATHAN='person-nathan';

// One entry per shot. camera and target each run from the first to the second point.
const SHOTS=[
 {id:'building',seconds:9,intro:[0,10.4],title:'Atelier Canut',text:'A canut apartment on the slopes of the Croix-Rousse, Lyon'},
 {id:'overview',seconds:7,fov:40,walls:'auto',ceiling:'auto',minutes:DAY,
  orbit:{centre:[7.2,.6,4.8],radius:[16,13.5],height:[12.5,9.5],angle:[26,62]},
  title:'90 m² on the second floor',text:'Two bedrooms, an office, two bathrooms and a 5 m wide living room facing south',
  people:[still(SOPHIA,10.75,6.7,25),still(NATHAN,12.2,4.4,200)]},
 {id:'entry',seconds:6,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[8.45,1.62,4.28],[7.3,1.6,4.28]],target:[[4.0,1.35,4.3],[3.0,1.3,4.3]],
  title:'The hall',text:'A warm red corridor serves every room, with a full-height wardrobe by the door',
  people:[walk(NATHAN,[[5.9,4.3],[3.6,4.3]],1.2),away(SOPHIA)]},
 {id:'living',seconds:9,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[9.3,1.65,4.5],[10.1,1.6,5.1]],target:[[12.4,1.35,7.4],[12.9,1.3,7.9]],
  title:'Living room',text:'4 m under exposed joists, two tall windows on the street and room for a real sofa corner',
  people:[walk(SOPHIA,[[12.6,4.6],[13.3,5.6],[13.3,6.6]],1.5),still(NATHAN,12.2,3.75,180)]},
 {id:'dining',seconds:7,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[13.3,1.6,8.0],[12.6,1.6,8.2]],target:[[10.2,1.3,4.2],[9.8,1.3,4.0]],
  title:'Dining and library',text:'An extending table for four to eight, against an oak bookcase that hides the entrance',
  people:[still(SOPHIA,10.6,5.6,200),walk(NATHAN,[[12.4,4.2],[11.2,5.3]],1)]},
 {id:'kitchen',seconds:7,fov:62,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[11.5,1.62,5.0],[11.9,1.58,4.4]],target:[[13.2,1.15,1.4],[13.3,1.1,1.0]],
  title:'Kitchen',text:'Oak units, a linoleum worktop and a peninsula with three stools, open to the living room',
  people:[still(NATHAN,12.3,1.75,20),still(SOPHIA,11.5,2.3,100)]},
 {id:'office',seconds:6,fov:64,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[6.2,1.62,5.2],[6.5,1.58,5.7]],target:[[7.3,1.1,8.3],[7.5,1.05,8.4]],
  title:'Office',text:'A quiet third room: a wall-to-wall desk at the window, a sofa and 1.70 m of wardrobes',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bedroom-2',seconds:7,fov:66,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[5.25,1.62,5.15],[5.0,1.58,5.6]],target:[[3.9,.95,7.5],[4.1,.85,7.6]],
  title:'Child’s bedroom',text:'Cot, chest of drawers and a rug to play on, with its own tall window',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bedroom-1',seconds:8,fov:66,walls:'full',ceiling:'full',minutes:DUSK-35,
  camera:[[2.55,1.62,5.2],[2.45,1.58,6.0]],target:[[.7,1.15,7.4],[.6,1.1,7.9]],
  title:'Main bedroom',text:'A double bed under a long oak ledge, wall lamps, and 1.75 m of wardrobes',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'shower',seconds:6,fov:68,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[2.7,1.62,4.35],[2.45,1.6,4.32]],target:[[.4,1.15,3.9],[.3,1.1,3.85]],
  title:'Shower room',text:'En suite: walk-in shower, a long vanity and terracotta tiles',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'bathroom',seconds:5,fov:70,walls:'full',ceiling:'full',minutes:DAY,
  camera:[[9.26,1.61,2.72],[9.3,1.6,2.58]],target:[[10.35,1.12,.95],[10.4,1.1,.9]],
  title:'Bathroom',text:'A second bathroom with a tub, off the yellow entrance',
  people:[away(SOPHIA),away(NATHAN)]},
 {id:'evening',seconds:8,fov:62,walls:'full',ceiling:'full',minutes:DUSK,
  camera:[[12.9,1.65,4.9],[12.5,1.62,5.3]],target:[[9.9,1.5,7.0],[9.7,1.45,7.2]],
  title:'In the evening',text:'Linen pendants over the table, and the lights of the Croix-Rousse behind the curtains',
  people:[still(SOPHIA,10.55,6.0,150),walk(NATHAN,[[10.9,4.4],[10.7,5.3]],1.5)]},
 {id:'closing',seconds:7,fov:40,walls:'auto',ceiling:'auto',minutes:DUSK,
  orbit:{centre:[7.2,.6,4.8],radius:[13,18],height:[9,13],angle:[58,82]},
  title:'Atelier Canut',text:'90.65 m² · second floor · Croix-Rousse, Lyon',
  people:[still(SOPHIA,10.55,6.0,150),still(NATHAN,10.7,5.3,350)]}
];

const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function personAt(p,seconds){
 if(p.hidden)return {id:p.id,hidden:true,x:0,z:-30,angle:0};
 if(p.at)return {id:p.id,x:p.at[0],z:p.at[1],angle:p.at[2]*Math.PI/180};
 let left=Math.max(0,seconds-p.delay)*p.speed,walked=left,last=p.path.length-2;
 for(let i=0;i<=last;i++){
  const [ax,az]=p.path[i],[bx,bz]=p.path[i+1],length=Math.hypot(bx-ax,bz-az),angle=Math.atan2(bx-ax,bz-az);
  if(left<length||i===last){const t=Math.min(1,left/length),moving=left<length&&seconds>p.delay?1:0;
   if(!moving)walked=p.path.slice(1).reduce((sum,q,j)=>sum+Math.hypot(q[0]-p.path[j][0],q[1]-p.path[j][1]),0);
   return {id:p.id,x:mix(ax,bx,t),z:mix(az,bz,t),angle,moving,phase:walked*4.3,walked};}
  left-=length;
 }
}
// Everything the page needs to draw frame `index` of `shot`.
function frameState(shot,index,count){
 const t=count>1?index/(count-1):0,seconds=index/FPS,k=ease(t);
 if(shot.intro)return {intro:mix(shot.intro[0],shot.intro[1],t)};
 let camera,target;
 if(shot.orbit){const o=shot.orbit,a=mix(o.angle[0],o.angle[1],k)*Math.PI/180,r=mix(o.radius[0],o.radius[1],k);
  camera=[o.centre[0]+Math.sin(a)*r,mix(o.height[0],o.height[1],k),o.centre[2]+Math.cos(a)*r];target=o.centre;}
 else{camera=mix3(shot.camera[0],shot.camera[1],k);target=mix3(shot.target[0],shot.target[1],k);}
 return {camera,target,fov:shot.fov,walls:shot.walls,ceiling:shot.ceiling,minutes:shot.minutes,date:DATE,time:seconds,people:(shot.people||[]).map(p=>personAt(p,seconds))};
}
// Caption opacity: in over the first 0.6 s, out over the last 0.5 s.
const captionAlpha=(index,count)=>Math.max(0,Math.min(1,index/FPS/.6,(count-1-index)/FPS/.5));

const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.glb':'model/gltf-binary','.json':'application/json'};
function serve(){return new Promise(resolve=>{const server=http.createServer((request,response)=>{
 const file=path.join(dist,decodeURIComponent(request.url.split('?')[0]).replace(/^\/$/,'/index.html'));
 if(!file.startsWith(dist)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){response.writeHead(404);response.end();return;}
 response.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(response);
});server.listen(0,'127.0.0.1',()=>resolve(server));});}

const STYLE=`#viewport{position:fixed!important;inset:0!important;z-index:9000!important}
#viewport>*:not(#canvas-wrap),#toast,#loading{display:none!important}
#tour-caption{position:fixed;left:5%;bottom:8%;z-index:9500;max-width:62%;padding:16px 22px 17px;border-radius:14px;background:rgba(24,30,26,.62);color:#fff;font-family:'DM Sans',system-ui,sans-serif;backdrop-filter:blur(6px)}
#tour-caption b{display:block;font-size:${Math.round(HEIGHT/21)}px;font-weight:600;letter-spacing:.01em;line-height:1.15}
#tour-caption span{display:block;margin-top:6px;font-size:${Math.round(HEIGHT/40)}px;line-height:1.35;opacity:.92}
#tour-caption i{display:block;width:44px;height:3px;margin-bottom:11px;border-radius:2px;background:#d9b77a}`;

async function openPage(browser,url){
 const page=await browser.newPage({viewport:{width:WIDTH,height:HEIGHT}});
 page.on('pageerror',error=>console.error('Page error:',error.message));
 await page.goto(url);
 await page.waitForFunction(()=>window.ivryModel&&document.getElementById('loading').hidden,null,{timeout:180000});
 await page.addStyleTag({content:STYLE});
 await page.evaluate(()=>{const caption=document.createElement('div');caption.id='tour-caption';caption.innerHTML='<i></i><b></b><span></span>';document.body.append(caption);window.dispatchEvent(new Event('resize'));});
 // The two scanned people load after the page; wait for both before the first frame.
 await page.waitForTimeout(4000);
 return page;
}
async function draw(page,shot,index,count,file){
 const state=frameState(shot,index,count);
 await page.evaluate(async({state,title,text,alpha})=>{
  const caption=document.getElementById('tour-caption');caption.style.opacity=alpha;caption.querySelector('b').textContent=title;caption.querySelector('span').textContent=text;
  if('intro' in state){window.ivryModel.introAt(state.intro,true);await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))));}
  else window.ivryModel.film(state);
 },{state,title:shot.title,text:shot.text,alpha:captionAlpha(index,count)});
 await page.screenshot({path:file,type:'jpeg',quality:93});
}

(async()=>{
 const shots=SHOTS.filter(shot=>!ONLY.length||ONLY.includes(shot.id)),server=await serve(),base='http://127.0.0.1:'+server.address().port+'/?quality=high&date='+DATE+'&time=15:00';
 const launch=()=>chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const frames=[];
 if(flag('stills')){
  const folder=path.join(path.dirname(OUT),'stills');fs.mkdirSync(folder,{recursive:true});
  for(const shot of shots){const count=Math.round(shot.seconds*FPS);for(const [n,index] of [0,Math.floor(count/2),count-1].entries())frames.push({shot,index,count,file:path.join(folder,shot.id+'-'+(n+1)+'.jpg')});}
 }else{
  // Frames are kept per shot, so --only redraws just those shots and the film is cut again from all of them.
  for(const shot of shots){const folder=path.join(FRAMES,shot.id),count=Math.round(shot.seconds*FPS);fs.rmSync(folder,{recursive:true,force:true});fs.mkdirSync(folder,{recursive:true});
   for(let index=0;index<count;index++)frames.push({shot,index,count,file:path.join(folder,String(index).padStart(5,'0')+'.jpg')});}
 }
 // The opening runs the app's own introduction, which changes the scene for good, so it gets
 // a page of its own; the other frames are shared out in contiguous runs.
 const opening=frames.filter(f=>f.shot.intro),rest=frames.filter(f=>!f.shot.intro),size=Math.ceil(rest.length/WORKERS)||1;
 const runs=[opening,...Array.from({length:WORKERS},(_,i)=>rest.slice(i*size,(i+1)*size))].filter(run=>run.length);
 let done=0;const started=Date.now();
 const report=setInterval(()=>process.stdout.write('\r'+done+' / '+frames.length+' frames, '+Math.round((Date.now()-started)/1000)+' s '),2000);
 await Promise.all(runs.map(async run=>{const browser=await launch(),page=await openPage(browser,base);
  for(const f of run){await draw(page,f.shot,f.index,f.count,f.file);done++;}
  await browser.close();}));
 clearInterval(report);server.close();console.log('\r'+frames.length+' frames drawn in '+Math.round((Date.now()-started)/1000)+' s');
 if(flag('stills')){console.log('Stills in '+path.dirname(frames[0].file));return;}
 // Line the shots up in film order; a shot that was never drawn stops the cut.
 const reel=path.join(FRAMES,'_reel');fs.rmSync(reel,{recursive:true,force:true});fs.mkdirSync(reel,{recursive:true});
 let total=0;
 for(const shot of SHOTS){const folder=path.join(FRAMES,shot.id),count=Math.round(shot.seconds*FPS);
  for(let index=0;index<count;index++){const file=path.join(folder,String(index).padStart(5,'0')+'.jpg');
   if(!fs.existsSync(file)){console.error('No frames for "'+shot.id+'" yet: run once without --only.');process.exit(1);}
   fs.copyFileSync(file,path.join(reel,String(total++).padStart(5,'0')+'.jpg'));}}
 const encode=spawnSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(reel,'%05d.jpg'),
  '-vf','fade=t=in:st=0:d=0.8,fade=t=out:st='+(total/FPS-1).toFixed(2)+':d=1,format=yuv420p','-c:v','libx264','-crf','18','-preset','slow','-movflags','+faststart',OUT],{stdio:'inherit'});
 fs.rmSync(reel,{recursive:true,force:true});
 if(encode.status!==0){console.error('ffmpeg failed; the frames are kept in '+FRAMES);process.exit(1);}
 if(flag('clean'))fs.rmSync(FRAMES,{recursive:true,force:true});
 console.log('Film written to '+OUT+' ('+(total/FPS).toFixed(1)+' s)');
})().catch(error=>{console.error(error);process.exit(1);});
