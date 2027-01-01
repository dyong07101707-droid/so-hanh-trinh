import {noteLines} from './noteLayout';
import {PlaceNotes} from './PlaceNotes';
import {placeMeta,searchUrl,directionsUrl,type TravelProfile} from './placeMeta';
import type {Activity,Trip,Dialog} from './Workspace';

export const displayDate=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
export const money=(n:number)=>n.toLocaleString('vi-VN')+' ₫';
export const totalCost=(items:{amount:number}[])=>items.reduce((n,e)=>n+e.amount,0);
export function contactOf(note:string){
 const raw=noteLines(note).find(s=>/^ĐT:\s*/.test(s))?.replace(/^ĐT:\s*/,'').trim();
 return raw&&/^\+?[\d\s.-]{8,20}$/.test(raw)?raw:null;
}
export function JourneyOverview({trip,days,onDay,onOpen,profile,readOnly=false}:{trip:Trip;days:string[];onDay:(date:string)=>void;onOpen:(d:Dialog)=>void;profile:TravelProfile;readOnly?:boolean}){
 return <main className="journey-overview journey-enter">
 <header className="journey-intro"><div><p className="journey-eyebrow">SỔ HÀNH TRÌNH / LỊCH THEO NGÀY</p><h1>{trip.name}</h1><p>{displayDate(trip.start)} – {displayDate(trip.end)}</p></div><div className="journey-intro-count"><div><strong>{days.length}</strong><span>ngày</span></div><div><strong>{trip.activities.length}</strong><span>trong lịch</span></div><div><strong>{trip.savedPlaces?.length||0}</strong><span>dự phòng</span></div></div></header>
 <div className="journey-overview-map-entry"><p className="journey-hint">Chọn một ngày hoặc xem chung tất cả ngày trên bản đồ.</p><button className="journey-map-open" type="button" onClick={()=>onDay("all")}>⌖ Bản đồ tất cả {days.length} ngày <span>→</span></button></div>
 <div className="journey-day-list">{days.map((date,i)=>{const points=trip.activities.filter(a=>a.date===date);return <section key={date} className="journey-day glow-card"><header className="journey-day-head"><span className="journey-day-index">{String(i+1).padStart(2,'0')}</span><div><h2>Ngày {i+1} <span>· {displayDate(date)}</span></h2><p>{points.length} địa điểm{!readOnly&&<> · {totalCost(trip.expenses.filter(e=>e.date===date))>0?money(totalCost(trip.expenses.filter(e=>e.date===date)))+' đã chi':'Chưa ghi chi phí'}</>}</p></div><button className="journey-map-open" onClick={()=>onDay(date)} aria-label={'Mở bản đồ ngày '+(i+1)}>⌖ Bản đồ ngày {i+1} <span>→</span></button></header>
 <div className="journey-day-points">{points.map(a=><OverviewPoint key={a.id} a={a} profile={profile} onEdit={readOnly?undefined:()=>onOpen({kind:'activity',item:a,date})}/>)}</div>
 {!points.length&&<p className="journey-empty">Chưa có địa điểm cho ngày này.</p>}
 {!readOnly&&<button className="journey-add" onClick={()=>onOpen({kind:'activity',date})}>+ Thêm hoạt động ngày {i+1}</button>}</section>})}</div>
 </main>
}
function OverviewPoint({a,profile,onEdit}:{a:Activity;profile:TravelProfile;onEdit?:()=>void}){
 const phone=contactOf(a.note),route=directionsUrl(a,profile),meta=placeMeta(a);
 return <article className="journey-point glow-card"><div className="journey-point-time"><b>{a.time||'—'}</b><span>{meta.glyph}</span></div><div className="journey-point-main"><strong>{a.title}</strong><p>{a.address||'Chưa có địa chỉ'}</p><div className="journey-point-links"><a href={searchUrl(a)} target="_blank" rel="noopener noreferrer">⌖ Google Maps</a>{route&&<a href={route} target="_blank" rel="noopener noreferrer">↗ Dẫn đường</a>}{phone&&<a href={'tel:'+phone.replace(/[^\d+]/g,'')}>☎ {phone}</a>}{onEdit&&<button type="button" onClick={onEdit}>Sửa</button>}</div>{a.note&&<details className="journey-more"><summary>Thông tin &amp; ghi chú</summary><PlaceNotes note={a.note}/></details>}</div></article>
}
