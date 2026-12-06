import { useMemo, useState } from 'react';
import { routing, ServiceError } from '@maptiler/client';
import type { Activity } from './Workspace';

export type RouteResult = { key: string; points: [number, number][]; km: number; seconds: number };
export function routeStops(activities: Activity[]) { return activities.filter(a=>a.lat!==null && a.lng!==null).map((a,i)=>({a,i})).sort((x,y)=>x.a.date.localeCompare(y.a.date)||x.i-y.i).map(x=>x.a); }
export function routeKey(stops: Activity[]) { return JSON.stringify(stops.map(a=>[a.id,a.lat,a.lng,a.date])); }
export function straightKm(stops: Activity[]) { let km=0; for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i];const r=Math.PI/180,dLat=(b.lat!-a.lat!)*r,dLng=(b.lng!-a.lng!)*r;const h=Math.sin(dLat/2)**2+Math.cos(a.lat!*r)*Math.cos(b.lat!*r)*Math.sin(dLng/2)**2;km+=12742*Math.asin(Math.min(1,Math.sqrt(h)));} return km; }
export function RouteControls({ activities, apiKey, route, onRoute }: { activities: Activity[]; apiKey: string; route: RouteResult | null; onRoute: (route: RouteResult | null) => void }) {
  const stops = useMemo(()=>routeStops(activities),[activities]); const key=routeKey(stops); const current=route?.key===key?route:null;
  const [profile,setProfile]=useState<'car'|'bicycle'|'pedestrian'>('car');const [loading,setLoading]=useState(false);const [message,setMessage]=useState('');
  async function calculate(){
    if(!apiKey){setMessage('Hãy nhập khóa MapTiler trong Tùy chọn bản đồ.');return} if(stops.length<2||stops.length>20)return;
    setLoading(true);setMessage('Đang tính tuyến theo đường…');
    try {
      const data=await routing.directionsPost({profile,locations:stops.map(a=>({lat:a.lat!,lon:a.lng!})),response:{units:'km',additionalData:{detailLevel:'legs'}}},{apiKey});
      const {legs,summary}=data.route;
      if(!Array.isArray(legs)||!Number.isFinite(summary?.totalLength)||!Number.isFinite(summary?.totalTime)) throw new Error('Dữ liệu tuyến đường không hợp lệ.');
      const coordinates=legs.flatMap(leg=>leg.geometry).filter(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90).map(p=>[p[1],p[0]] as [number,number]);
      if(coordinates.length<2) throw new Error('Không có hình dạng tuyến đường.');
      onRoute({key,points:coordinates,km:summary.totalLength,seconds:summary.totalTime});setMessage('Đã tính tuyến theo đường.');
    } catch(error) {setMessage(error instanceof ServiceError && error.res.status===403?'Không thể dùng khóa hoặc đã hết hạn mức MapTiler.':'Không tìm được tuyến đường. Hãy thử phương tiện hoặc địa điểm khác.');}finally{setLoading(false)}
  }
  return <section className="route-controls"><strong>Tuyến đường & khoảng cách</strong>{stops.length<2?<p>Thêm ít nhất 2 địa điểm có tọa độ để nối trên bản đồ.</p>:<><p>{stops.length} điểm theo thứ tự ngày và lịch trình. Đường nét đứt: khoảng cách thẳng {straightKm(stops).toFixed(1)} km.</p>{stops.length>20?<p>Chỉ tính tuyến đường cho tối đa 20 điểm; đường thẳng vẫn hiển thị.</p>:<><label>Phương tiện <select value={profile} onChange={e=>{setProfile(e.target.value as typeof profile);onRoute(null)}}><option value="car">Ô tô</option><option value="bicycle">Xe đạp</option><option value="pedestrian">Đi bộ</option></select></label><button onClick={()=>void calculate()} disabled={loading}>{loading?'Đang tính…':'Tính tuyến theo đường'}</button><p>Tọa độ các điểm được gửi đến MapTiler khi bạn bấm tính.</p></>}{current&&<p><strong>Đường đi: {current.km.toFixed(1)} km · khoảng {Math.max(1,Math.round(current.seconds/60))} phút</strong></p>}</>}{message&&<p role="status">{message}</p>}<small>© MapTiler · © OpenStreetMap</small></section>;
}
