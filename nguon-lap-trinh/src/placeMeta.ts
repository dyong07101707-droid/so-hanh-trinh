/** Explicit categories only. Existing unclassified activities remain untouched. */
export const placeCategories = [
  {id:'food', label:'Ăn uống', glyph:'🍴', color:'#c66a17'},
  {id:'coffee', label:'Cà phê', glyph:'☕', color:'#785034'},
  {id:'checkin', label:'Tham quan / check-in', glyph:'📷', color:'#38845b'},
  {id:'other', label:'Chưa phân loại', glyph:'•', color:'#65778c'},
] as const;
export type PlaceCategory = typeof placeCategories[number]['id'];
export type PlaceFilter = 'all' | PlaceCategory;
type Mappable = {category?: unknown;title:string;address:string;lat:number|null;lng:number|null};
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
export function directionsUrl(p: Mappable):string|null {
  // Google Maps chooses its origin (normally the device's current position).
  // Never include the location from our GPS watcher in a link.
  if(!hasCoordinates(p))return null;
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');
  url.searchParams.set('destination',p.lat+','+p.lng);
  url.searchParams.set('dir_action','navigate');
  return url.href;
}
export function searchUrl(p: Mappable):string {
  const url=new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api','1');
  url.searchParams.set('query',hasCoordinates(p)?p.lat+','+p.lng:[p.title,p.address].filter(Boolean).join(', '));
  return url.href;
}
