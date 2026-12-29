// Location only lives in the visible map's memory. No persistence or network request.
type Point = {lat:number;lng:number;accuracy:number};
type Geo = Pick<Geolocation,'watchPosition'|'clearWatch'>;
export function createGpsTracker(geo:Geo) {
  let id:number|null=null,epoch=0;
  function stop(){epoch++;if(id!==null){geo.clearWatch(id);id=null}}
  function start(onPosition:(point:Point,first:boolean)=>void,onError:(message:string)=>void){
    stop();const ticket=epoch;let first=true;
    try{
      const next=geo.watchPosition(pos=>{
        if(ticket!==epoch)return;
        const {latitude:lat,longitude:lng,accuracy}=pos.coords;
        if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180||!Number.isFinite(accuracy)||accuracy<0)return;
        onPosition({lat,lng,accuracy},first);first=false;
      },error=>{
        if(ticket!==epoch)return;
        stop();
        onError(error.code===1?'Bạn chưa cho phép truy cập vị trí.':'Không xác định được vị trí. Hãy thử lại.');
      },{enableHighAccuracy:true,timeout:15000,maximumAge:5000});
      if(ticket===epoch)id=next;else geo.clearWatch(next);
    }catch{if(ticket===epoch){stop();onError('Không thể bật GPS. Hãy kiểm tra quyền vị trí và kết nối an toàn.')}}
  }
  return {start,stop};
}
