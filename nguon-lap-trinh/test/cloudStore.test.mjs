import test from 'node:test';
import assert from 'node:assert/strict';
import { isPlannerState, loadPlanner, savePlanner, keyFromShortcut, accessFromBrowser, rememberAccess, BookAccessError } from '../src/cloudStore.ts';

const key='a'.repeat(64);
const empty={version:1,trips:[]};
const trip={id:'trip-1',name:'Đà Nẵng',destination:'Đà Nẵng',start:'2026-12-01',end:'2026-12-03',activities:[],expenses:[]};

test('reads an existing book without changing old contents', async()=>{
  let writes=0;
  globalThis.fetch=async(_url,init)=>{assert.equal(init.method,'GET');assert.equal(init.headers['x-book-key'],key);writes++;return Response.json({revision:3,content:{trips:[{old:true}],album:[{private:true}]}})};
  assert.deepEqual(await loadPlanner(key),{revision:3,state:empty});assert.equal(writes,1);
});
test('saves only the planner field with the observed revision',async()=>{
  globalThis.fetch=async(_url,init)=>{assert.equal(init.method,'POST');assert.deepEqual(JSON.parse(init.body),{revision:3,content:{planner:{version:1,trips:[trip]}}});return Response.json({revision:4})};
  assert.equal((await savePlanner(key,3,{version:1,trips:[trip]})).revision,4);
});
test('conflicting writes remain failures and are never retried blindly',async()=>{
  let calls=0;globalThis.fetch=async()=>{calls++;return Response.json({error:'Sổ vừa được sửa trên thiết bị khác.'},{status:409})};
  await assert.rejects(savePlanner(key,3,empty),/thiết bị khác/);assert.equal(calls,1);
});
test('refuses invalid and duplicate data before sending',async()=>{
  let calls=0;globalThis.fetch=async()=>{calls++;throw Error('unexpected call')};
  assert.equal(isPlannerState({version:1,trips:[trip,trip]}),false);
  await assert.rejects(savePlanner(key,3,{version:1,trips:[{...trip,start:'2026-02-31'}]}),/không hợp lệ/);assert.equal(calls,0);
});
test('does not treat a malformed online planner as an empty book',async()=>{
  globalThis.fetch=async()=>Response.json({revision:3,content:{planner:{version:2,trips:[]}}});
  await assert.rejects(loadPlanner(key),/Bản gốc vẫn được giữ nguyên/);
});
test('rejects an oversized planner before sending',async()=>{
  let calls=0;globalThis.fetch=async()=>{calls++;throw Error('unexpected call')};
  const cover='data:image/jpeg;base64,'+'a'.repeat(350000);
  const state={version:1,trips:[0,1,2].map(i=>({...trip,id:'trip-'+i,cover}))};
  await assert.rejects(savePlanner(key,3,state),/quá lớn/);assert.equal(calls,0);
});
test('reads only a valid shortcut from the expected website',()=>{
  const url='https://dyong07101707-droid.github.io/so-hanh-trinh/#key='+key;
  assert.equal(keyFromShortcut('[InternetShortcut]\r\nURL='+url+'\r\n'),key);
  assert.throws(()=>keyFromShortcut(url.replace('dyong07101707-droid.github.io','invalid.example')),/không phải/);
  assert.throws(()=>keyFromShortcut('URL=garbage'),/không phải/);
});
test('a link is not stored before successful validation',()=>{
  let stored='b'.repeat(64),urlChanged=false;
  globalThis.localStorage={getItem:()=>stored,setItem:(_,v)=>{stored=v}};
  globalThis.window={location:{hash:'#key='+key}};
  globalThis.location={pathname:'/so-hanh-trinh/',search:''};
  globalThis.history={replaceState:()=>{urlChanged=true}};
  assert.equal(accessFromBrowser(),key);assert.equal(stored,'b'.repeat(64));assert.equal(urlChanged,false);
  rememberAccess(key);assert.equal(stored,key);assert.equal(urlChanged,true);
});
test('unauthorized book access is identifiable for recovery',async()=>{
  globalThis.fetch=async()=>Response.json({error:'Đường dẫn không hợp lệ.'},{status:403});
  await assert.rejects(loadPlanner(key),BookAccessError);
});

test('priority is optional, boolean and preserved through guarded planner saves',async()=>{
 const activity={id:'a-1',title:'Điểm mẫu',date:'2026-12-01',time:'09:00',address:'',note:'',lat:11.9,lng:108.4};
 const make=(a)=>({version:1,trips:[{...trip,activities:[a]}]});
 assert(isPlannerState(make(activity)));assert(isPlannerState(make({...activity,priority:false})));assert(!isPlannerState(make({...activity,priority:'yes'})));
 const saved=make({...activity,priority:true});globalThis.fetch=async(_url,init)=>{assert.equal(init.method,'POST');assert.deepEqual(JSON.parse(init.body).content.planner,saved);return Response.json({revision:4})};
 assert.deepEqual((await savePlanner(key,3,saved)).state,saved);
});