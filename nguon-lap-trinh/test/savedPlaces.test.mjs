
import test from 'node:test';
import assert from 'node:assert/strict';
import { isPlannerState } from '../src/cloudStore.ts';
import { scheduleSavedPlace } from '../src/itinerary.ts';
const loc=i=>({id:'place-'+i,title:'Điểm mẫu '+i,address:'',note:'Mẫu',lat:11.9,lng:108.4,date:'',time:'',category:'coffee',priority:i===20});
const trip={id:'trip',name:'Mẫu',destination:'',start:'2027-01-01',end:'2027-01-03',activities:Array.from({length:19},(_,i)=>({...loc(i),date:'2027-01-01',time:'08:00'})),savedPlaces:Array.from({length:32},(_,i)=>loc(i+19)),expenses:[]};
const state=t=>({version:1,trips:[t]});
test('saved places are independent from scheduled places',()=>{assert(isPlannerState(state(trip)));assert.equal(trip.activities.length,19);assert.equal(trip.savedPlaces.length,32);assert(!isPlannerState(state({...trip,savedPlaces:[{...loc(20),date:trip.start}]})));assert(!isPlannerState(state({...trip,savedPlaces:[{...loc(0)}]})));assert(isPlannerState(state({...trip,savedPlaces:undefined})))});
test('schedule one saved place without changing old activities or identity',()=>{const a={...trip.savedPlaces[1],date:'2027-01-02',time:'15:30'};const next=scheduleSavedPlace(trip,a);assert(next);assert(isPlannerState(state(next)));assert.equal(next.activities.length,20);assert.equal(next.savedPlaces.length,31);assert.deepEqual(next.activities.slice(0,19),trip.activities);assert.deepEqual(next.activities.at(-1),a);assert.equal(scheduleSavedPlace(next,a),null);assert.equal(scheduleSavedPlace(trip,{...a,date:'2027-01-04'}),null);assert.equal(trip.savedPlaces.length,32);});
