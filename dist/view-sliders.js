// Two scrollbar-like sliders for the camera. The one along the bottom turns the view
// around the point it is looking at; the one up the side raises or lowers the camera on
// the same arc. Neither changes what is looked at, nor the distance to it.
// Offsets are camera position minus target; angles follow OrbitControls.

// Heading of the camera around its target, in degrees from -180 to 180.
export function headingOf(offset){return Math.atan2(offset.x,offset.z)*180/Math.PI;}
// Angle down from straight overhead, in radians.
export function polarOf(offset){const radius=Math.hypot(offset.x,offset.y,offset.z)||1;return Math.acos(Math.max(-1,Math.min(1,offset.y/radius)));}
// The same distance from the target, at a new heading and polar angle.
export function orbitTo(offset,headingDegrees,polar){const radius=Math.hypot(offset.x,offset.y,offset.z)||1,theta=headingDegrees*Math.PI/180;
return {x:radius*Math.sin(polar)*Math.sin(theta),y:radius*Math.cos(polar),z:radius*Math.sin(polar)*Math.cos(theta)};}
// Slider travel 0-1 for heading: the middle is heading 0.
export function headingFromFraction(fraction){return Math.max(0,Math.min(1,fraction))*360-180;}
export function fractionFromHeading(degrees){return ((degrees+180)%360+360)%360/360;}
// Slider travel 0-1 for height: 0 is the lowest the camera may go, 1 is overhead.
export function polarFromFraction(fraction,minPolar,maxPolar){return maxPolar-(maxPolar-minPolar)*Math.max(0,Math.min(1,fraction));}
export function fractionFromPolar(polar,minPolar,maxPolar){return Math.max(0,Math.min(1,(maxPolar-polar)/(maxPolar-minPolar)));}

// A track with a thumb, driven by pointer or keyboard. Range inputs are not used because
// a vertical one cannot be styled on every tablet.
export function createSlider({mount,vertical=false,label,onInput,onStart=()=>{},onEnd=()=>{},step=.02}){
mount.classList.add('view-slider',vertical?'vertical':'horizontal');mount.setAttribute('role','slider');mount.setAttribute('aria-label',label);mount.setAttribute('aria-orientation',vertical?'vertical':'horizontal');mount.setAttribute('aria-valuemin','0');mount.setAttribute('aria-valuemax','100');mount.tabIndex=0;mount.title=label;
const track=document.createElement('i'),thumb=document.createElement('b');mount.append(track,thumb);
let value=0,grab=null;
const show=(fraction,text)=>{value=Math.max(0,Math.min(1,fraction));mount.style.setProperty('--f',value.toFixed(4));mount.setAttribute('aria-valuenow',String(Math.round(value*100)));if(text!==undefined){mount.setAttribute('aria-valuetext',text);thumb.dataset.value=text;}};
// Where along the track a pointer is, allowing for the thumb's own length.
const along=event=>{const box=mount.getBoundingClientRect(),size=vertical?thumb.offsetHeight:thumb.offsetWidth,length=(vertical?box.height:box.width)-size;if(length<=0)return value;const position=vertical?box.bottom-event.clientY:event.clientX-box.left;return Math.max(0,Math.min(1,(position-size/2-grab)/length));};
mount.addEventListener('pointerdown',event=>{if(event.button>0)return;event.preventDefault();mount.setPointerCapture?.(event.pointerId);mount.classList.add('dragging');
// Taking hold of the thumb keeps it under the finger; pressing the track jumps to that point.
const box=thumb.getBoundingClientRect(),centre=vertical?box.top+box.height/2:box.left+box.width/2,at=vertical?event.clientY:event.clientX,onThumb=Math.abs(at-centre)<=(vertical?box.height:box.width)/2;
grab=onThumb?(vertical?centre-at:at-centre):0;onStart();if(!onThumb){show(along(event));onInput(value);}});
mount.addEventListener('pointermove',event=>{if(grab===null)return;show(along(event));onInput(value);});
const release=()=>{if(grab===null)return;grab=null;mount.classList.remove('dragging');onEnd();};
mount.addEventListener('pointerup',release);mount.addEventListener('pointercancel',release);mount.addEventListener('lostpointercapture',release);
mount.addEventListener('keydown',event=>{const delta={ArrowRight:step,ArrowUp:step,ArrowLeft:-step,ArrowDown:-step,PageUp:step*5,PageDown:-step*5}[event.key];let next=null;if(delta)next=value+delta;else if(event.key==='Home')next=0;else if(event.key==='End')next=1;if(next===null)return;event.preventDefault();event.stopPropagation();onStart();show(next);onInput(value);onEnd();});
return {set(fraction,text){if(grab===null||text!==undefined)show(grab===null?fraction:value,text);},get value(){return value;},get dragging(){return grab!==null;}};
}
