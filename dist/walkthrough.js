import * as THREE from 'three';

export function walkDirection(yaw,pitch){const c=Math.cos(pitch);return {x:Math.sin(yaw)*c,y:Math.sin(pitch),z:-Math.cos(yaw)*c};}
export function turnHead(yaw,pitch,dx,dy){return {yaw:yaw-dx*.004,pitch:Math.max(-1.25,Math.min(1.25,pitch+dy*.0035))};}
export function isWalkClick(maxDistance){return maxDistance<=6;}

// Sample explicit room/doorway routes, keeping the named room stops in the menu.
export function buildWalkPoints(destinations,routes,spacing=.50){
 const result=destinations.map(p=>({...p}));
 for(const route of routes){const destination=destinations.find(p=>p.id===route.destination);if(!destination)continue;let count=0;
  for(let i=1;i<route.path.length;i++){const a=route.path[i-1],b=route.path[i],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/spacing));
   for(let j=0;j<=steps;j++){const x=a[0]+(b[0]-a[0])*j/steps,z=a[1]+(b[1]-a[1])*j/steps;if(result.some(p=>Math.hypot(p.x-x,p.z-z)<.24))continue;
    result.push({id:'path-'+route.id+'-'+count++,label:destination.label,destination:destination.id,route:true,step:count,x,z});
   }
  }
 }return result;
}

export function createWalkthrough({camera,canvas,viewport,architecture,furniture,points,onEnter,onExit,notify,onSceneClick=()=>{}}){
 const eyeHeight=1.65,ray=new THREE.Raycaster(),bounds=new THREE.Box3();
 let active=false,yaw=0,pitch=-.22,current=null,gesture=null,lastMarkers=0;
 const markerLayer=document.createElement('div');markerLayer.className='walk-markers';markerLayer.hidden=true;viewport.append(markerLayer);
 const panel=document.createElement('div');panel.className='walk-panel';panel.hidden=true;
 const location=document.createElement('span');location.className='walk-location';location.setAttribute('role','status');
 const label=document.createElement('label');label.textContent='Aller à ';const menu=document.createElement('select');menu.setAttribute('aria-label','Destination de la visite');label.append(menu);
 const exitButton=document.createElement('button');exitButton.innerHTML='Exit<span> walkthrough</span>';exitButton.onclick=()=>exit();
 const hint=document.createElement('small');hint.textContent='Cliquez au sol pour avancer · Glissez pour regarder · Flèches pour tourner · Échap pour sortir';
 panel.append(location,label,exitButton,hint);viewport.append(panel);
 // The panel wraps on narrow screens; bars stacked above it follow its real height.
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>viewport.style.setProperty('--walk-h',panel.offsetHeight+'px')).observe(panel);
 const flash=document.createElement('div');flash.className='walk-flash';viewport.append(flash);
 const entries=points.map(point=>{const button=document.createElement('button');button.className='walk-point'+(point.route?' walk-route-point':'');button.dataset.walkId=point.id;button.setAttribute('aria-label',point.route?'Suivre '+point.label+' · point '+point.step:'Aller à '+point.label);button.title=point.label;const ring=document.createElement('span');ring.setAttribute('aria-hidden','true');const text=document.createElement('small');text.textContent=point.label;button.append(ring,text);button.onclick=e=>{if(e.detail===0)jump(point.id);};markerLayer.append(button);let option=null;if(!point.route){option=document.createElement('option');option.value=point.id;option.textContent=point.label;menu.append(option);}return {...point,button,option,position:new THREE.Vector3(point.x,.035,point.z)};});
 const visible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
 function obstacles(){const result=[];architecture.updateWorldMatrix(true,true);furniture.updateWorldMatrix(true,true);for(const root of [architecture,furniture])root.traverse(mesh=>{if(!mesh.isMesh||!visible(mesh))return;bounds.setFromObject(mesh);if(bounds.max.y>=.16&&bounds.min.y<=eyeHeight+.15)result.push(bounds.clone());});return result;}
 function occupied(point,boxes=obstacles()){return boxes.some(b=>point.x>b.min.x-.10&&point.x<b.max.x+.10&&point.z>b.min.z-.10&&point.z<b.max.z+.10);}
 function orient(){const d=walkDirection(yaw,pitch);camera.lookAt(camera.position.x+d.x,camera.position.y+d.y,camera.position.z+d.z);camera.updateMatrixWorld();}
 function jump(id,{first=false}={}){const point=entries.find(p=>p.id===id);if(!point)return false;if(occupied(point)){notify('Un meuble occupe cet emplacement. Choisissez un autre point.');menu.value=current?.destination||current?.id||'';return false;}
  current=point;camera.position.set(point.x,eyeHeight,point.z);orient();location.textContent='Visite · '+point.label;menu.value=point.destination||point.id;lastMarkers=0;
  if(!first&&!matchMedia('(prefers-reduced-motion: reduce)').matches){flash.classList.remove('jumping');void flash.offsetWidth;flash.classList.add('jumping');}return true;
 }
 function start(){if(active)return;const point=entries.find(p=>!occupied(p));if(!point){notify('Déplacez un meuble pour libérer un point de visite.');return;}
  active=true;onEnter();yaw=0;pitch=-.22;camera.fov=74;camera.zoom=1;camera.updateProjectionMatrix();markerLayer.hidden=false;panel.hidden=false;viewport.classList.add('walkthrough');canvas.tabIndex=0;canvas.focus({preventScroll:true});jump(point.id,{first:true});
 }
 function exit(restore=true){if(!active)return;active=false;cancelGesture();markerLayer.hidden=true;panel.hidden=true;viewport.classList.remove('walkthrough');flash.classList.remove('jumping');onExit(restore);}
 menu.onchange=()=>jump(menu.value);
 function update(time){if(!active)return;orient();if(time-lastMarkers<120)return;lastMarkers=time;
  architecture.updateWorldMatrix(true,true);furniture.updateWorldMatrix(true,true);const rect=canvas.getBoundingClientRect(),boxes=obstacles();
  for(const point of entries){const blocked=occupied(point,boxes);if(point.option)point.option.disabled=blocked;let show=point!==current&&!blocked&&point.position.distanceTo(camera.position)<7;const projected=point.position.clone().project(camera);
   show=show&&projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.85;
   if(show){const direction=point.position.clone().sub(camera.position),distance=direction.length();ray.set(camera.position,direction.normalize());ray.far=distance-.10;show=!ray.intersectObjects([architecture,furniture],true).some(hit=>visible(hit.object)&&!(hit.object.material.transparent&&hit.object.material.opacity<.5));}
   point.button.hidden=!show;if(show){point.button.style.left=(projected.x*.5+.5)*rect.width+'px';point.button.style.top=(-projected.y*.5+.5)*rect.height+'px';}
  }
 }
 function isSceneTarget(target){return target===canvas||markerLayer.contains(target);}
 function cancelGesture(){if(gesture&&viewport.hasPointerCapture(gesture.id))viewport.releasePointerCapture(gesture.id);gesture=null;viewport.classList.remove('looking');}
 viewport.addEventListener('pointerdown',e=>{if(!active||!isSceneTarget(e.target)||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();if(gesture)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,maxDistance:0,additive:e.shiftKey,destination:e.target.closest('[data-walk-id]')?.dataset.walkId};viewport.setPointerCapture(e.pointerId);viewport.classList.add('looking');},true);
 viewport.addEventListener('pointermove',e=>{if(!active||!gesture||gesture.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();const next=turnHead(yaw,pitch,e.clientX-gesture.x,e.clientY-gesture.y);yaw=next.yaw;pitch=next.pitch;gesture.x=e.clientX;gesture.y=e.clientY;gesture.maxDistance=Math.max(gesture.maxDistance,Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY));lastMarkers=0;},true);
 viewport.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();const saved=gesture;cancelGesture();if(isWalkClick(Math.max(saved.maxDistance,Math.hypot(e.clientX-saved.startX,e.clientY-saved.startY)))){if(saved.destination&&!saved.additive)jump(saved.destination);else onSceneClick(e,!!saved.additive);}},true);
 for(const event of ['pointercancel','lostpointercapture'])viewport.addEventListener(event,e=>{if(gesture?.id===e.pointerId)cancelGesture();},true);
 viewport.addEventListener('wheel',e=>{if(!active||!isSceneTarget(e.target))return;e.preventDefault();e.stopImmediatePropagation();zoom(e.deltaY>0?1.04:.96);},{capture:true,passive:false});
 window.addEventListener('blur',cancelGesture);
 window.addEventListener('keydown',e=>{if(e.defaultPrevented||!active||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea,[contenteditable=true]'))return;const turns={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]};if(e.key==='Escape'){e.preventDefault();exit();}else if(turns[e.key]){e.preventDefault();yaw+=turns[e.key][0];pitch=Math.max(-1.25,Math.min(1.25,pitch+turns[e.key][1]));lastMarkers=0;}});
 function zoom(factor){camera.fov=Math.max(45,Math.min(85,camera.fov*factor));camera.updateProjectionMatrix();lastMarkers=0;}
 // Steering from outside (the camera joystick): relative turns and absolute headings.
 function turn(dYaw,dPitch){if(!active)return;yaw+=dYaw;pitch=Math.max(-1.25,Math.min(1.25,pitch+dPitch));lastMarkers=0;}
 function look(nextYaw,nextPitch=pitch){if(!active)return;yaw=nextYaw;pitch=Math.max(-1.25,Math.min(1.25,nextPitch));lastMarkers=0;}
 return {start,exit,update,zoom,turn,look,get active(){return active;}};
}
