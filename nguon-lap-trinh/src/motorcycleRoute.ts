import type { Activity } from './Workspace';
import { hasCoordinates } from './placeMeta.ts';
import {sortItinerary} from './itinerary.ts';
export type MotorcycleLeg = {date:string;part:number;from:string;to:string;url:string};
export function motorcycleLegs(activities:Activity[]):MotorcycleLeg[]{
 const dates=[...new Set(activities.map(a=>a.date))].sort();
 return dates.flatMap(date=>{
   const points=sortItinerary(activities).filter(a=>a.date===date&&hasCoordinates(a));
   const out:MotorcycleLeg[]=[];
   // Maximum 3 intermediate waypoints in mobile browsers. Leave the shared
   // boundary point in two consecutive chunks so no segment is skipped.
   for(let i=0;i<points.length-1;i+=4){
     const part=points.slice(i,i+5),first=part[0],last=part.at(-1)!;
     const loc=(a:Activity)=>a.lat+','+a.lng;
     const url=new URL('https://www.google.com/maps/dir/');
     url.searchParams.set('api','1');url.searchParams.set('travelmode','two-wheeler');
     url.searchParams.set('origin',loc(first));url.searchParams.set('destination',loc(last));
     if(part.length>2)url.searchParams.set('waypoints',part.slice(1,-1).map(loc).join('|'));
     out.push({date,part:out.length+1,from:first.title,to:last.title,url:url.href});
   }
   return out;
 });
}
