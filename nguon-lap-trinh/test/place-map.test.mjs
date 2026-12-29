import test from 'node:test';
import assert from 'node:assert/strict';
import {categoryOf, filterPlaces, hasCoordinates, directionsUrl, searchUrl} from '../src/placeMeta.ts';
import {createGpsTracker} from '../src/gpsTracker.ts';
import {isPlannerState, savePlanner,loadPlanner} from '../src/cloudStore.ts';
const activity={id:'old',title:'Điểm thử nghiệm A',address:'Địa chỉ thử',date:'2027-01-01',time:'',note:'',lat:11.923,lng:108.44};
const categories=['food','coffee','checkin','other'];
const activities=[activity,...categories.map((category,i)=>({...activity,id:'p'+i,category}))];
test('legacy unclassified data reads exactly as before, categories are explicit and filters do not mutate',()=>{
 const before=JSON.stringify(activities);
 assert.equal(categoryOf(activity),'other');
 for(const cat of categories)assert.equal(filterPlaces(activities,cat).length,cat==='other'?2:1);
 assert.equal(filterPlaces(activities,'all').length,5);
 assert.equal(JSON.stringify(activities),before);assert.equal(categoryOf({category:'unknown'}),'other');
});
test('map links use only destination, omit live GPS and never build route to missing/invalid coords',()=>{
 let u=new URL(directionsUrl(activity));assert.equal(u.hostname,'www.google.com');assert.equal(u.pathname,'/maps/dir/');assert.equal(u.searchParams.get('api'),'1');assert.equal(u.searchParams.get('destination'),'11.923,108.44');assert.equal(u.searchParams.get('dir_action'),'navigate');assert(!u.searchParams.has('origin'));
 for(const bad of [{...activity,lat:null,lng:null},{...activity,lat:91},{...activity,lng:NaN}]){assert.equal(hasCoordinates(bad),false);assert.equal(directionsUrl(bad),null)}
 u=new URL(searchUrl({...activity,lat:null,lng:null}));assert.equal(u.searchParams.get('query'),'Điểm thử nghiệm A, Địa chỉ thử');assert.equal(u.pathname,'/maps/search/');
});
test('GPS watcher starts explicitly, first fix recenters only once, stops and ignores stale callbacks',()=>{
 let callback,err,cleared=[],opts,calls=[];
 const geo={watchPosition(s,e,o){callback=s;err=e;opts=o;return 7},clearWatch(i){cleared.push(i)}};
 const tracker=createGpsTracker(geo);
 assert.equal(callback,undefined);
 tracker.start((p,f)=>calls.push([p,f]),m=>calls.push(m));assert(opts.enableHighAccuracy);
 callback({coords:{latitude:11.9,longitude:108.4,accuracy:10}});
 callback({coords:{latitude:11.91,longitude:108.41,accuracy:5}});
 assert.deepEqual(calls.map(v=>v[1]),[true,false]);
 const old=callback;tracker.stop();assert.deepEqual(cleared,[7]);old({coords:{latitude:12,longitude:108,accuracy:5}});assert.equal(calls.length,2);
 tracker.start((p,f)=>calls.push([p,f]),m=>calls.push(m));err({code:1});assert.equal(cleared.length,2);assert.match(calls.at(-1),/chưa cho phép/);
});
test('category addition is optional, survives private mocked planner save/load; no real API used',async()=>{
 const state={version:1,trips:[{id:'trip',name:'QA',destination:'QA',start:'2027-01-01',end:'2027-01-01',activities,expenses:[]}]};
 assert(isPlannerState(state));let sent;
 globalThis.fetch=async(_url,request)=>{if(request.method==='POST'){sent=JSON.parse(request.body);return Response.json({revision:2})}return Response.json({revision:2,content:{planner:sent.content.planner,album:['not touched']}})};
 const key='a'.repeat(64);const saved=await savePlanner(key,1,state);assert.deepEqual(saved.state,state);assert.deepEqual((await loadPlanner(key)).state,state);assert.deepEqual(Object.keys(sent.content),['planner']);
});
