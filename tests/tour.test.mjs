import test from 'node:test';
import assert from 'node:assert/strict';
import {TOUR_SHOTS,planTourPeople,tourFrame} from '../dist/tour.js';

test('Tour opens on the building and looks out from the living room without a corridor stop',()=>{
 assert.equal(TOUR_SHOTS[0].id,'building');
 assert.ok(TOUR_SHOTS.some(s=>s.id==='skyline'));
 assert.ok(!TOUR_SHOTS.some(s=>s.id==='entry'||/couloir/i.test(s.title)));
});

test('Moving furniture changes the route and keeps both figures clear throughout the shot',()=>{
 const shot=TOUR_SHOTS.find(s=>s.id==='dining');
 const empty=planTourPeople(shot,()=>false);
 const [[x,z],[u,v]]=empty.find(p=>p.path).path;
 const blocked=(a,b,r)=>Math.hypot(a-(x+u)/2,b-(z+v)/2)<.18+r;
 const people=planTourPeople(shot,blocked);
 assert.ok(people.some(p=>p.path));
 assert.notDeepEqual(people,empty);
 for(let i=0;i<shot.seconds*60;i++){
  const [a,b]=tourFrame({...shot,people},i/60).people;
  for(const p of [a,b])assert.ok(!p.hidden&&!blocked(p.x,p.z,.31));
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.68);
 }
});

test('No space means no figures, and a single free spot is reserved for a standing figure',()=>{
 const shot=TOUR_SHOTS.find(s=>s.id==='living');
 assert.ok(planTourPeople(shot,()=>true).every(p=>p.hidden));
 const cast=planTourPeople(shot,(x,z)=>Math.hypot(x-11,z-5)>.15);
 assert.ok(cast[0].hidden&&cast[1].at);
});
