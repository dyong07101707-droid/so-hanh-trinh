import {useState} from 'react';
import type {Activity} from './Workspace';
import {hasCoordinates} from './placeMeta';
import {reorderRoutePlace} from './routeSelection';
type Props={active:boolean;onActive:(active:boolean)=>void;places:Activity[];selected:Activity[];onToggle:(id:string)=>void;onReorder:(ids:string[])=>void;onClear:()=>void;onUseLocation?:()=>void};
export function RouteSelection({active,onActive,places,selected,onToggle,onReorder,onClear,onUseLocation}:Props){
 const [expanded,setExpanded]=useState(false);const [query,setQuery]=useState('');
 const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
 const ids=selected.map(a=>a.id);
 const choices=places.filter(a=>normal(a.title+' '+a.address).includes(normal(query)));
 return <section className="route-select" aria-label="Chọn điểm cho tuyến đường">
  <div className="route-select-bar"><button type="button" className="route-select-toggle" aria-pressed={active} onClick={()=>{onActive(!active);setExpanded(!active)}}>{active?'✓ Tuyến đã chọn ('+selected.length+')':'＋ Chọn điểm đi'}</button>{active&&<><button type="button" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>{expanded?'Thu gọn':'Chỉnh tuyến'}</button><button type="button" onClick={()=>{onClear();setExpanded(false)}}>Xóa lựa chọn</button></>}</div>
  {active&&expanded&&<div className="route-select-editor">
   <p>Chọn từ lịch trình hoặc địa điểm chưa lên lịch. Thứ tự bên dưới là thứ tự ghé; không sửa lịch đã lưu.</p>
   {onUseLocation&&<button type="button" onClick={onUseLocation}>＋ Vị trí hiện tại (điểm xuất phát)</button>}
   {selected.length>0&&<ol className="route-selection-order">{selected.map((a,i)=><li key={a.id}><strong>{i+1}. {a.title}</strong><div><button type="button" aria-label={'Đưa '+a.title+' lên'} disabled={i===0} onClick={()=>onReorder(reorderRoutePlace(ids,a.id,-1))}>↑</button><button type="button" aria-label={'Đưa '+a.title+' xuống'} disabled={i===selected.length-1} onClick={()=>onReorder(reorderRoutePlace(ids,a.id,1))}>↓</button><button type="button" aria-label={'Bỏ '+a.title+' khỏi tuyến'} onClick={()=>onToggle(a.id)}>×</button></div></li>)}</ol>}
   <input aria-label="Tìm điểm để chọn tuyến" placeholder="Tìm tên hoặc địa chỉ…" value={query} onChange={e=>setQuery(e.target.value)}/>
   <div className="route-choice-list">{choices.map(a=><label className="route-choice" key={a.id}><input type="checkbox" checked={ids.includes(a.id)} disabled={!hasCoordinates(a)||(!ids.includes(a.id)&&ids.length>=20)} onChange={()=>onToggle(a.id)}/><span><b>{a.title}</b><small>{a.address||'Chưa có địa chỉ'}{!hasCoordinates(a)?' · Thiếu GPS':''}</small></span></label>)}</div>
   <button type="button" className="route-selection-done" onClick={()=>setExpanded(false)}>Xem trên bản đồ ({selected.length} điểm)</button>
  </div>}
 </section>
}
