import test from 'node:test';
import assert from 'node:assert/strict';
import { directionsUrl, searchUrl } from '../src/placeMeta.ts';
import { motorcycleLegs } from '../src/motorcycleRoute.ts';
import { noteLines, noteHighlights, notePreview } from '../src/noteLayout.ts';
const point={id:'a',title:'Điểm mẫu',date:'2027-01-01',time:'09:00',address:'Đà Lạt',lat:11.9,lng:108.4,note:''};
test('all four travel modes and verified Maps-only destination',()=>{
 for(const [mode,value] of [['car','driving'],['motorcycle','two-wheeler'],['bicycle','bicycling'],['pedestrian','walking']]){
   const url=new URL(directionsUrl(point,mode));assert.equal(url.searchParams.get('travelmode'),value);assert(!url.searchParams.has('origin'));
 }
 const note='Chưa GPS. Maps chính xác: https://www.google.com/maps/search/?api=1&query=Example&query_place_id=ChIJtest';
 const p={...point,lat:null,lng:null,note};const u=new URL(directionsUrl(p,'motorcycle'));
 assert.equal(u.searchParams.get('destination_place_id'),'ChIJtest');assert.equal(u.searchParams.get('travelmode'),'two-wheeler');assert.equal(searchUrl(p),note.split('Maps chính xác: ')[1]);
 assert.equal(directionsUrl({...p,note:'Maps chính xác: https://evil.example/?query=unsafe'},'motorcycle'),null);
});
test('motorcycle day legs preserve order with mobile waypoint limits and do not use missing GPS',()=>{
 const points=Array.from({length:9},(_,i)=>({...point,id:String(i),title:'A'+i,lat:11+i/100}));
 const input=[...points,{...point,id:'x',lat:null,lng:null},{...point,id:'secondDay',date:'2027-01-02',lat:12}];
 const copy=JSON.stringify(input);const legs=motorcycleLegs(input);
 assert.equal(legs.length,2);assert.equal(legs[0].from,'A0');assert.equal(legs[0].to,'A4');assert.equal(legs[1].from,'A4');assert.equal(legs[1].to,'A8');
 for(const leg of legs){const u=new URL(leg.url);assert.equal(u.searchParams.get('travelmode'),'two-wheeler');assert.equal(u.searchParams.get('waypoints').split('|').length,3);}
 assert.equal(JSON.stringify(input),copy);
});
test('note display separates metadata, leaves source untouched, preserves long notes in expanded display',()=>{
 const note='Check-in Tà Nung. Chọn một trong hai.\nTà Nung · Đánh giá 4.4/5 (3591 lượt) · Giờ tham khảo: 07:00–18:00 · ĐT: 123';
 assert.equal(noteLines(note).length,5);assert.equal(notePreview(note),'Check-in Tà Nung.');assert.equal(noteHighlights(note).length,2);
 assert.equal(noteLines(note).join(' ').includes('ĐT: 123'),true);
 assert.equal(notePreview('word '.repeat(40)).endsWith('…'),true);
});
