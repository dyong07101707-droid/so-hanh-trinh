
import type {Activity} from './Workspace';
import type {PlaceCategory} from './placeMeta';

export type FoundPlace={id:string;name:string;address:string;lat:number|null;lng:number|null;note?:string;category?:PlaceCategory;source:'saved'|'verified'|'photon'|'maptiler'|'manual';mapsUrl?:string;existing?:boolean};
export const normalizeSearch=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/\b(?:cafe|coffee)\b/g,'ca phe').replace(/[^a-z0-9]+/g,' ').trim();
const verified:FoundPlace[]=[{id:'verified-binh-minh-oi-dalat',name:'Tiệm cà phê Bình Minh Ơi',address:'89 Hoàng Hoa Thám, phường Xuân Hương – Đà Lạt, Lâm Đồng, Việt Nam',lat:11.9336278,lng:108.4647733,category:'coffee',source:'verified',mapsUrl:'https://www.google.com/maps/search/?api=1&query=Ti%E1%BB%87m+c%C3%A0+ph%C3%AA+B%C3%ACnh+Minh+%C6%A0i+89+Ho%C3%A0ng+Hoa+Th%C3%A1m+%C4%90%C3%A0+L%E1%BA%A1t',note:'Giá tham khảo: 75.000đ gồm nước và tham quan; vé đêm nhạc 160.000đ. Chưa xác nhận giá dịp lễ.\nGiờ tham khảo: 04:30–22:00 · ĐT: +84 925 903 634\nNguồn chính thức: https://binhminhoi.vn/dat-ban/\nGPS đối chiếu ghim Google Maps: 11.9336278, 108.4647733 (31/12/2026).'}];
export function localPlaces(term:string,activities:Activity[]):FoundPlace[]{
 const query=normalizeSearch(term),tokens=query.split(' ').filter(Boolean);if(query.length<2)return [];
 const existing:FoundPlace[]=activities.map(a=>({id:a.id,name:a.title,address:a.address,lat:a.lat,lng:a.lng,note:a.note,category:a.category,source:'saved',existing:true}));
 const candidates=[...existing,...verified.filter(v=>!existing.some(a=>normalizeSearch(a.name)===normalizeSearch(v.name)))];
 return candidates.filter(p=>{const text=normalizeSearch(p.name+' '+p.address);return tokens.every(token=>text.includes(token))}).slice(0,20);
}
export function googleSearch(term:string){const u=new URL('https://www.google.com/maps/search/');u.searchParams.set('api','1');u.searchParams.set('query',term);return u.href;}
const string=(x:unknown)=>typeof x==='string'?x.trim():'';
function category(p:Record<string,unknown>):PlaceCategory{const tag=string(p.osm_value);return ['cafe','coffee_shop'].includes(tag)?'coffee':['restaurant','fast_food','food_court','bar'].includes(tag)?'food':['attraction','viewpoint','museum','park'].includes(tag)?'checkin':'other'}
export function parsePhoton(input:unknown,onlyVietnam:boolean):FoundPlace[]{
 if(!input||typeof input!=='object'||!('features'in input)||!Array.isArray(input.features))throw Error('Dữ liệu tìm kiếm không hợp lệ.');
 return input.features.flatMap((x:unknown,i:number)=>{if(!x||typeof x!=='object')return[];const f=x as Record<string,unknown>,p=(f.properties||{}) as Record<string,unknown>,g=(f.geometry||{}) as Record<string,unknown>;const c=g.coordinates;if(g.type!=='Point'||!Array.isArray(c)||typeof c[0]!=='number'||typeof c[1]!=='number'||!Number.isFinite(c[0])||!Number.isFinite(c[1])||Math.abs(c[0])>180||Math.abs(c[1])>90)return[];
 const cc=string(p.countrycode).toUpperCase(),country=normalizeSearch(string(p.country));if(onlyVietnam&&cc!=='VN'&&!['viet nam','vietnam'].includes(country))return [];
 const name=string(p.name)||string(p.street);if(!name)return [];
 const address=[string(p.housenumber),string(p.street)].filter(Boolean).join(' ');const addressParts=[address,string(p.district),string(p.city),string(p.state),string(p.country)].filter(Boolean);
 return [{id:'photon-'+(string(p.osm_type)||'')+'-'+String(p.osm_id||i),name:name.slice(0,120),address:[...new Set(addressParts)].join(', ').slice(0,500),lat:c[1],lng:c[0],category:category(p),source:'photon' as const,note:'Nguồn vị trí: Photon / OpenStreetMap (cần đối chiếu khi lưu).'}]});
}
const cache=new Map<string,FoundPlace[]>();let lastRequest=0;
export async function searchPhoton(term:string,onlyVietnam:boolean,signal:AbortSignal){
 const key=(onlyVietnam?'vn:':'all:')+normalizeSearch(term);const cached=cache.get(key);if(cached)return cached;
 if(Date.now()-lastRequest<1200)throw Error('Vui lòng chờ một chút rồi thử lại.');lastRequest=Date.now();
 const params=new URLSearchParams({q:term,limit:'8'});if(onlyVietnam)params.set('countrycode','VN');
 const r=await fetch('https://photon.komoot.io/api/?'+params.toString(),{signal});if(!r.ok)throw Error('Nguồn tìm kiếm miễn phí hiện không phản hồi. Mở Google Maps hoặc thử lại sau.');
 const places=parsePhoton(await r.json(),onlyVietnam);if(cache.size>=60)cache.clear();cache.set(key,places);return places;
}
