import assert from 'node:assert/strict';
import test from 'node:test';
import {ALL_DAYS,resolveDayScope,activitiesInDayScope,suggestedActivityDate,gpsGroupsByDay} from '../src/dayScope.ts';
const days=['2027-01-01','2027-01-02','2027-01-03'];
const point=(id,date,time,lat=11,lng=108)=>({id,date,time,title:id,address:'',note:'',lat,lng});
const a=[point('c',days[2],'09:00'),point('b',days[0],'13:00'),point('a',days[0],'07:00'),point('missing',days[1],'08:00',null,null),point('d',days[1],'09:00')];
test('each day and all days retain chronological order with no mutation',()=>{const before=JSON.stringify(a);assert.deepEqual(activitiesInDayScope(a,ALL_DAYS).map(x=>x.id),['a','b','missing','d','c']);for(const day of days)assert(activitiesInDayScope(a,day).every(x=>x.date===day));assert.equal(JSON.stringify(a),before);assert.equal(resolveDayScope('all',days),'all');assert.equal(resolveDayScope('invalid',days),days[0])});
test('day groups keep missing GPS visible and never join across midnight',()=>{const g=gpsGroupsByDay(a,days);assert.deepEqual(g.map(x=>x.activities.length),[2,2,1]);assert.deepEqual(g.map(x=>x.pins.map(p=>p.id)),[['a','b'],['d'],['c']])});
test('adding a place from all days defaults to actual trip day, with a valid date',()=>{assert.equal(suggestedActivityDate('all',days[0],days[2],days[1]),days[1]);assert.equal(suggestedActivityDate('all',days[0],days[2],'2027-01-04'),days[0]);assert.equal(suggestedActivityDate(days[2],days[0],days[2],days[0]),days[2])});
