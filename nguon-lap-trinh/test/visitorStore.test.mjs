import test from 'node:test';
import assert from 'node:assert/strict';
import { loadVisitor, saveVisitor } from '../src/visitorStore.ts';

const empty={version:1,trips:[]};
function storage(){let items=new Map();globalThis.localStorage={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};return items}
test('a new visitor starts with a usable empty planner',()=>{storage();assert.deepEqual(loadVisitor(),{revision:0,state:empty})});
test('visitor data survives reload and detects an outdated second tab',()=>{storage();const saved=saveVisitor(0,empty);assert.deepEqual(loadVisitor(),saved);assert.throws(()=>saveVisitor(0,empty),/cửa sổ khác/);assert.deepEqual(loadVisitor(),saved)});
test('broken data is retained and never silently replaced',()=>{const items=storage();items.set('hanh-trinh-visitor-v1','broken');assert.throws(loadVisitor,/dữ liệu cũ vẫn được giữ/);assert.throws(()=>saveVisitor(0,empty));assert.equal(items.get('hanh-trinh-visitor-v1'),'broken')});
test('browser storage quota errors are reported',()=>{storage();globalThis.localStorage.setItem=()=>{throw Error('quota')};assert.throws(()=>saveVisitor(0,empty),/không lưu được/i)});
