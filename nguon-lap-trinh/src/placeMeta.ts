/** Explicit categories only. Existing unclassified activities remain untouched. */
export const placeCategories = [
  {id:'food', label:'Ăn uống', glyph:'🍴', color:'#c66a17'},
  {id:'coffee', label:'Cà phê', glyph:'☕', color:'#785034'},
  {id:'checkin', label:'Tham quan / check-in', glyph:'📷', color:'#38845b'},
  {id:'other', label:'Chưa phân loại', glyph:'•', color:'#65778c'},
] as const;
export type PlaceCategory = typeof placeCategories[number]['id'];
export type PlaceFilter = 'all' | PlaceCategory;
export type TravelProfile = 'car'|'motorcycle'|'bicycle'|'pedestrian';
export const googleTravelMode: Record<TravelProfile,string> = {car:'driving',motorcycle:'two-wheeler',bicycle:'bicycling',pedestrian:'walking'};
type Mappable = {category?: unknown;title:string;address:string;lat:number|null;lng:number|null;note?:string};
export function categoryOf(a: {category?:unknown}): PlaceCategory {
  return placeCategories.find(c=>c.id===a.category)?.id || 'other';
}
export function placeMeta(a: {category?:unknown}) {
  return placeCategories.find(c=>c.id===categoryOf(a))!;
}
export function filterPlaces<T extends {category?:unknown}>(places:T[], filter:PlaceFilter):T[] {
  return filter==='all'?places:places.filter(p=>categoryOf(p)===filter);
}
export function hasCoordinates(p: Pick<Mappable,'lat'|'lng'>):boolean {
  return typeof p.lat==='number' && Number.isFinite(p.lat) && Math.abs(p.lat)<=90 &&
         typeof p.lng==='number' && Number.isFinite(p.lng) && Math.abs(p.lng)<=180;
}
/** Only the explicitly recorded verified Google Maps link is accepted. */
export function exactMapsUrl(note?:string):URL|null {
  const raw=note?.match(/Maps chính xác:\s*(https:\/\/www\.google\.com\/maps\/search\/\?[^\s]+)/)?.[1];
  if(!raw)return null;
  try{const u=new URL(raw);return u.protocol==='https:'&&u.hostname==='www.google.com'&&u.pathname==='/maps/search/'&&u.searchParams.get('api')==='1'&&u.searchParams.get('query')&&u.searchParams.get('query_place_id')?u:null}catch{return null}
}
export function directionsUrl(p: Mappable, profile?:TravelProfile):string|null {
  // Google Maps chooses its origin (normally the device's current position).
  // Never include the location from our GPS watcher in a link.
  const exact=exactMapsUrl(p.note);
  if(!hasCoordinates(p)&&!exact)return null;
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');
  url.searchParams.set('destination',hasCoordinates(p)?p.lat+','+p.lng:exact!.searchParams.get('query')!);
  if(!hasCoordinates(p)&&exact)url.searchParams.set('destination_place_id',exact.searchParams.get('query_place_id')!);
  if(profile)url.searchParams.set('travelmode',googleTravelMode[profile]);
  url.searchParams.set('dir_action','navigate');
  return url.href;
}
export function searchUrl(p: Mappable):string {
  const exact=exactMapsUrl(p.note);if(!hasCoordinates(p)&&exact)return exact.href;
  const url=new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api','1');
  url.searchParams.set('query',hasCoordinates(p)?p.lat+','+p.lng:[p.title,p.address].filter(Boolean).join(', '));
  return url.href;
}
