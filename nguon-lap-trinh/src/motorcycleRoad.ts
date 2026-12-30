import type {Activity} from './Workspace';
export type RoadLeg={fromId:string;toId:string;km:number;seconds:number;points:[number,number][]};
export function decodeShape(shape:string):[number,number][]{
 const pts:[number,number][]=[];let index=0,lat=0,lon=0;
 const next=()=>{let shift=0,result=0,b=0;do{if(index>=shape.length||shift>30)throw Error('Invalid route shape');b=shape.charCodeAt(index++)-63;if(b<0||b>63)throw Error('Invalid route shape');result|=(b&31)<<shift;shift+=5;}while(b>=32);return result&1?~(result>>1):result>>1;};
 while(index<shape.length){lat+=next();lon+=next();if(Math.abs(lat)>90e6||Math.abs(lon)>180e6)throw Error('Invalid coordinates');pts.push([lat/1e6,lon/1e6]);}
 return pts;
}
export function parseMotorcycleRoute(data:unknown,stops:Activity[]):RoadLeg[]{
 const trip=(data as {trip?:{legs?:Array<{summary?:{length?:number;time?:number};shape?:string}>;units?:string}})?.trip;
 if(!trip||trip.units!=='kilometers'||!Array.isArray(trip.legs)||trip.legs.length!==stops.length-1)throw Error('Invalid route');
 return trip.legs.map((leg,i)=>{const km=leg.summary?.length,seconds=leg.summary?.time,shape=leg.shape;if(typeof km!=='number'||!Number.isFinite(km)||km<0||typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<0||typeof shape!=='string')throw Error('Invalid leg');const points=decodeShape(shape);if(points.length<2)throw Error('Invalid route shape');return {fromId:stops[i].id,toId:stops[i+1].id,km,seconds,points}});
}
export async function motorcycleRoad(stops:Activity[],signal?:AbortSignal){
 if(stops.length<2||stops.length>20||stops.some(a=>a.lat===null||a.lng===null))throw Error('Invalid stops');
 const req={locations:stops.map(a=>({lat:a.lat,lon:a.lng,type:'break'})),costing:'motorcycle',costing_options:{motorcycle:{use_highways:0,use_trails:0}},units:'kilometers',directions_type:'none'};
 const url=new URL('https://valhalla1.openstreetmap.de/route');url.searchParams.set('json',JSON.stringify(req));
 const response=await fetch(url,{headers:{'X-Client-Id':'dyong07101707-droid.github.io/so-hanh-trinh'},signal});
 if(!response.ok)throw Error('Routing unavailable');
 return parseMotorcycleRoute(await response.json(),stops);
}
