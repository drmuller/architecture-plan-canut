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
// To change the visit, edit the shot list in dist/tour.js; the app's Present button plays the
// same list live.
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os'),{spawnSync}=require('child_process');
const {chromium}=require('playwright');

const args=process.argv.slice(2),flag=name=>args.includes('--'+name),option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const repo=path.resolve(__dirname,'..'),dist=path.join(repo,'dist');
const [WIDTH,HEIGHT]=option('size','1280x720').split('x').map(Number),FPS=Number(option('fps',24));
const WORKERS=Number(option('workers',Math.max(1,Math.min(4,os.cpus().length))));
const OUT=path.resolve(repo,option('out','video/atelier-canut-tour.mp4')),ONLY=option('only','').split(',').filter(Boolean);
const FRAMES=path.join(path.dirname(OUT),'frames');
// The shots live in dist/tour.js, shared with the Present button of the app.
let TOUR_SHOTS,TOUR_DATE,tourFrame,tourCaptionAlpha;
const frameState=(shot,index,count)=>tourFrame(shot,index/FPS,count>1?index/(count-1):0);
const captionAlpha=(index,count)=>tourCaptionAlpha(index/FPS,(count-1)/FPS);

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
 ({TOUR_SHOTS,TOUR_DATE,tourFrame,tourCaptionAlpha}=await import(require('url').pathToFileURL(path.join(dist,'tour.js')).href));
 const SHOTS=TOUR_SHOTS,DATE=TOUR_DATE;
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
