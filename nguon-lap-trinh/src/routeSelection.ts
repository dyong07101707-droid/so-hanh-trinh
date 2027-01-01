import type { Activity } from './Workspace.tsx';
import { googleTravelMode, hasCoordinates, type TravelProfile } from './placeMeta.ts';

export function selectedRoutePlaces(ids: string[], places: Activity[]): Activity[] {
 const byId=new Map(places.filter(hasCoordinates).map(p=>[p.id,p]));
 return [...new Set(ids)].flatMap(id=>byId.has(id)?[byId.get(id)!]:[]);
}
export function toggleRoutePlace(ids:string[],id:string,max=20):string[]{
 return ids.includes(id)?ids.filter(x=>x!==id):ids.length<max?[...ids,id]:ids;
}
export function reorderRoutePlace(ids:string[],id:string,delta:-1|1):string[]{
 const index=ids.indexOf(id),target=index+delta;
 if(index<0||target<0||target>=ids.length)return ids;
 const next=[...ids];[next[index],next[target]]=[next[target],next[index]];return next;
}
/** Google Maps mobile links support up to three intermediate stops; share only
 * the explicit selected coordinates, in selection order. */
export function selectedMapsLegs(stops:Activity[],profile:TravelProfile){
 const points=stops.filter(hasCoordinates);
 const result:{part:number;from:string;to:string;url:string}[]=[];
 for(let i=0;i<points.length-1;i+=4){
  const part=points.slice(i,i+5),loc=(a:Activity)=>a.lat+','+a.lng;
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');url.searchParams.set('travelmode',googleTravelMode[profile]);
  url.searchParams.set('origin',loc(part[0]));url.searchParams.set('destination',loc(part.at(-1)!));
  if(part.length>2)url.searchParams.set('waypoints',part.slice(1,-1).map(loc).join('|'));
  result.push({part:result.length+1,from:part[0].title,to:part.at(-1)!.title,url:url.href});
 }
 return result;
}
