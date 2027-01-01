import {useRef} from 'react';
import type {Activity} from './Workspace';
import type {TravelProfile} from './placeMeta';
import {gpsGroupsByDay} from './dayScope';
import {straightKm} from './RoutePlanner';
import {selectedMapsLegs} from './routeSelection';

const dateLabel=(day:string)=>day.split('-').reverse().join('/');
const modes:Record<TravelProfile,string>={car:'Ô tô',motorcycle:'Xe máy',bicycle:'Xe đạp',pedestrian:'Đi bộ'};
export function AllDaysRouteSummary({activities,days,profile,routeHidden}:{activities:Activity[];days:string[];profile:TravelProfile;routeHidden:boolean}){
 const groups=gpsGroupsByDay(activities,days);
 const count=groups.reduce((n,g)=>n+g.pins.length,0);
 const km=groups.reduce((n,g)=>n+straightKm(g.pins),0);
 const hasLeg=groups.some(g=>g.pins.length>=2);
 const dialog=useRef<HTMLDialogElement>(null);const opener=useRef<HTMLButtonElement>(null);
 return <div className="route-launcher route-map-legend" aria-label="Chú thích tuyến tổng hợp"><div className="route-legend-head"><div><span>Tất cả {days.length} ngày · {modes[profile]} · {count}/{activities.length} GPS</span><b>{hasLeg?km.toFixed(1)+' km thẳng · — phút':'Chưa đủ GPS cùng ngày'}</b><small>Cộng từng ngày, không nối qua đêm{routeHidden?' · Tuyến đang ẩn':''}</small></div><div className="route-legend-actions"><button type="button" ref={opener} className="legend-details" aria-label="Tuyến đường, xem chi tiết chặng" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>Chi tiết chặng</button></div></div><dialog ref={dialog} className="route-dialog" aria-labelledby="all-days-route-heading" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onClose={()=>opener.current?.focus({preventScroll:true})}><div className="route-dialog-inner"><div className="route-dialog-heading"><h2 id="all-days-route-heading">Tổng hợp tuyến theo ngày</h2><button type="button" className="route-close" aria-label="Đóng tuyến đường" onClick={()=>dialog.current?.close()}>×</button></div><section className="route-controls"><p>Khoảng cách thẳng cộng theo từng ngày, chưa phải quãng đường chạy xe. Để tính km/phút, chọn một ngày hoặc dùng Chọn điểm đi.</p>{groups.map((g,i)=><div className="all-days-route-row" key={g.date}><strong>Ngày {i+1} · {dateLabel(g.date)}</strong><span>{g.pins.length}/{g.activities.length} GPS · {g.pins.length>=2?straightKm(g.pins).toFixed(1)+' km thẳng':'Chưa đủ GPS'}</span><div className="route-quick-links">{selectedMapsLegs(g.pins,profile).map(l=><a key={l.part} href={l.url} target="_blank" rel="noopener noreferrer">Google Maps · Chặng {l.part}</a>)}</div></div>)}</section></div></dialog></div>
}
