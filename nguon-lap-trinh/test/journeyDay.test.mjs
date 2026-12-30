
import test from 'node:test';import assert from 'node:assert/strict';
import {isPlannerState} from '../src/cloudStore.ts';
import {decodeShape,parseMotorcycleRoute} from '../src/motorcycleRoad.ts';
const p={id:'trip',name:'Trip',destination:'',start:'2027-01-01',end:'2027-01-03',activities:[],expenses:[{id:'e1',title:'Actual',date:'2027-01-01',amount:500,note:''}]};
const b={id:'b1',title:'Budget',date:'2027-01-01',amount:999,note:'Public price reference'};
test('budget optional and never counted in actual expenses',()=>{assert(isPlannerState({version:1,trips:[p]}));assert(isPlannerState({version:1,trips:[{...p,budget:[b]}]}));assert(!isPlannerState({version:1,trips:[{...p,budget:[{...b,id:'e1'}]}]}));assert(!isPlannerState({version:1,trips:[{...p,budget:[{...b,amount:-1}]}]}));assert.equal(p.expenses.reduce((s,e)=>s+e.amount,0),500)});
test('motorcycle route validates units, per-leg data and shape',()=>{const stops=[{id:'a1'},{id:'a2'}];const good={trip:{units:'kilometers',legs:[{summary:{length:1.5,time:180},shape:'????'}]}};assert.deepEqual(decodeShape('????'),[[0,0],[0,0]]);assert.equal(parseMotorcycleRoute(good,stops)[0].km,1.5);assert.throws(()=>parseMotorcycleRoute({...good,trip:{...good.trip,units:'miles'}},stops));assert.throws(()=>decodeShape('~'))});
