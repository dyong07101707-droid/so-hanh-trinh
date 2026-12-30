import { useMemo, useState, useRef } from 'react';
import { routing, ServiceError } from '@maptiler/client';
import type { Activity } from './Workspace';
import type { TravelProfile } from './placeMeta';
import { motorcycleLegs } from './motorcycleRoute';
import { motorcycleRoad, type RoadLeg } from './motorcycleRoad';

export type RouteResult = { key: string; profile:TravelProfile; points: [number, number][]; km: number; seconds: number; legs?:RoadLeg[] };
export function routeStops(activities: Activity[]) { return activities.filter(a=>a.lat!==null && a.lng!==null).map((a,i)=>({a,i})).sort((x,y)=>x.a.date.localeCompare(y.a.date)||x.i-y.i).map(x=>x.a); }
export function routeKey(stops: Activity[]) { return JSON.stringify(stops.map(a=>[a.id,a.lat,a.lng,a.date])); }
export function straightKm(stops: Activity[]) { let km=0; for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i];const r=Math.PI/180,dLat=(b.lat!-a.lat!)*r,dLng=(b.lng!-a.lng!)*r;const h=Math.sin(dLat/2)**2+Math.cos(a.lat!*r)*Math.cos(b.lat!*r)*Math.sin(dLng/2)**2;km+=12742*Math.asin(Math.min(1,Math.sqrt(h)));} return km; }
export function RouteControls({ activities, apiKey, route, onRoute, profile, onProfile }: { activities: Activity[]; apiKey: string; route: RouteResult | null; onRoute: (route: RouteResult | null) => void; profile:TravelProfile; onProfile:(profile:TravelProfile)=>void }) {
  const stops = useMemo(()=>routeStops(activities),[activities]); const key=routeKey(stops); const current=route?.profile===profile&&route.key===key?route:null;
  const dialog=useRef<HTMLDialogElement>(null);const opener=useRef<HTMLButtonElement>(null);
  const holdingProfile:Record<TravelProfile,string>={car:'Ô tô',motorcycle:'Xe máy',bicycle:'Xe đạp',pedestrian:'Đi bộ'};
  const [loading,setLoading]=useState(false);const [message,setMessage]=useState('');const legs=useMemo(()=>motorcycleLegs(activities),[activities]);
  async function calculate(){
    if(profile==='motorcycle'){if(stops.length<2||stops.length>20)return;setLoading(true);setMessage('Đang tính tuyến xe máy…');try{const road=await motorcycleRoad(stops,AbortSignal.timeout(15000));onRoute({key,profile,legs:road,points:road.flatMap(l=>l.points),km:road.reduce((n,l)=>n+l.km,0),seconds:road.reduce((n,l)=>n+l.seconds,0)});setMessage('Đã tính tuyến xe máy. Đây là ước tính, không có giao thông trực tiếp.')}catch{setMessage('Chưa lấy được tuyến xe máy. Không thay bằng số liệu ô tô; dùng Google Maps để xác nhận.')}finally{setLoading(false)}return}
    if(!apiKey){setMessage('Hãy nhập khóa MapTiler trong Tùy chọn bản đồ.');return} if(stops.length<2||stops.length>20)return;
    setLoading(true);setMessage('Đang tính tuyến theo đường…');
    try {
      const data=await routing.directionsPost({profile,locations:stops.map(a=>({lat:a.lat!,lon:a.lng!})),response:{units:'km',additionalData:{detailLevel:'legs'}}},{apiKey});
      const {legs,summary}=data.route;
      if(!Array.isArray(legs)||!Number.isFinite(summary?.totalLength)||!Number.isFinite(summary?.totalTime)) throw new Error('Dữ liệu tuyến đường không hợp lệ.');
      const coordinates=legs.flatMap(leg=>leg.geometry).filter(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90).map(p=>[p[1],p[0]] as [number,number]);
      if(coordinates.length<2) throw new Error('Không có hình dạng tuyến đường.');
      onRoute({key,profile,points:coordinates,km:summary.totalLength,seconds:summary.totalTime});setMessage('Đã tính tuyến theo đường.');
    } catch(error) {setMessage(error instanceof ServiceError && error.res.status===403?'Không thể dùng khóa hoặc đã hết hạn mức MapTiler.':'Không tìm được tuyến đường. Hãy thử phương tiện hoặc địa điểm khác.');}finally{setLoading(false)}
  }
  return <div className="route-launcher"><button type="button" ref={opener} className="route-open" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><span>↗ Tuyến đường</span><span>{holdingProfile[profile]} · {current?current.km.toFixed(1)+" km / "+Math.max(1,Math.round(current.seconds/60))+"p":stops.length+" điểm"}</span></button><dialog ref={dialog} className="route-dialog" aria-labelledby="journey-route-heading" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onClose={()=>opener.current?.focus({preventScroll:true})}><div className="route-dialog-inner"><div className="route-dialog-heading"><h2 id="journey-route-heading">Tuyến đường &amp; phương tiện</h2><button type="button" className="route-close" aria-label="Đóng tuyến đường" onClick={()=>dialog.current?.close()}>×</button></div><section className="route-controls">
   <strong>Tuyến đường &amp; khoảng cách</strong>
   <label className="vehicle-select">Phương tiện <select aria-label="Phương tiện" value={profile} disabled={loading} onChange={e=>{onProfile(e.target.value as TravelProfile);onRoute(null);setMessage('')}}><option value="car">Ô tô</option><option value="motorcycle">Xe máy</option><option value="bicycle">Xe đạp</option><option value="pedestrian">Đi bộ</option></select></label>
   {stops.length<2?<p>Thêm ít nhất 2 địa điểm có tọa độ để nối trên bản đồ.</p>:<p className="route-summary"><strong>{stops.length} điểm · {straightKm(stops).toFixed(1)} km</strong><span>Khoảng cách thẳng (nét đứt), không phải đường đi.</span></p>}
   {profile==='motorcycle'?<div className="motorcycle-options"><p>Dẫn đường xe máy qua Google Maps; không dùng tuyến ô tô thay thế.</p>{stops.length>=2&&stops.length<=20&&<><button className="calculate-route" onClick={()=>void calculate()} disabled={loading}>{loading?"Đang tính…":"Tính km và phút xe máy"}</button><p className="route-provider-note">Gửi các ghim GPS của ngày sang dịch vụ thử nghiệm Valhalla/OSM khi bấm tính. Không mất phí API; kết quả ước tính, kiểm tra Google Maps trước khi chạy.</p></>}{stops.length<activities.length&&<p role="note">Chỉ tính qua {stops.length}/{activities.length} điểm có GPS, bỏ qua điểm thiếu tọa độ. Không phải tổng quãng đường toàn ngày.</p>}{legs.length>0&&<details><summary>Mở tuyến xe máy theo ngày</summary><div className="motorcycle-legs">{legs.map(leg=><a key={leg.date+'-'+leg.part} href={leg.url} target="_blank" rel="noopener noreferrer"><strong>{leg.date.split('-').reverse().join('/')} · Chặng {leg.part}</strong><span>{leg.from} → {leg.to}</span></a>)}</div><small>Chỉ gồm điểm có GPS; điểm còn lại mở riêng trong danh sách. Kiểm tra biển báo và chế độ xe máy trên Maps.</small></details>}</div>:stops.length>=2&&(stops.length>20?<p>Chỉ tính tuyến đường cho tối đa 20 điểm; đường thẳng vẫn hiển thị.</p>:<><button className="calculate-route" onClick={()=>void calculate()} disabled={loading}>{loading?'Đang tính…':'Tính tuyến theo đường'}</button><p className="route-provider-note">Tọa độ gửi đến MapTiler khi bấm tính.</p></>)}
   {current&&<p><strong>Đường đi: {current.km.toFixed(1)} km · khoảng {Math.max(1,Math.round(current.seconds/60))} phút</strong></p>}
   {current?.legs&&<div className="road-leg-list">{current.legs.map(l=><div key={l.fromId+":"+l.toId}><span>{stops.find(a=>a.id===l.fromId)?.title} → {stops.find(a=>a.id===l.toId)?.title}</span><b>{l.km.toFixed(1)} km · {Math.max(1,Math.round(l.seconds/60))} phút</b></div>)}</div>}{message&&<p role="status">{message}</p>}<small>© MapTiler · © OpenStreetMap</small>
  </section></div></dialog></div>;
}
