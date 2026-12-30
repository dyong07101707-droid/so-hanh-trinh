
import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {Activity} from './Workspace';
import {localPlaces,searchPhoton,googleSearch,type FoundPlace} from './placeLookup';
import {searchUrl} from './placeMeta';
export type {FoundPlace} from './placeLookup';
const label={saved:'Đã có trong sổ',verified:'Nguồn công khai đã đối chiếu',photon:'Photon / OpenStreetMap',maptiler:'MapTiler',manual:'Nhập thủ công'};
export function PlaceSearch({activities,onSelect,onAdd,onClose}:{activities:Activity[];onSelect:(p:FoundPlace)=>void;onAdd:(p:FoundPlace)=>void;onClose:()=>void}){
 const [query,setQuery]=useState(''),[onlyVietnam,setOnlyVietnam]=useState(true),[results,setResults]=useState<FoundPlace[]>([]),[selected,setSelected]=useState<FoundPlace|null>(null),[message,setMessage]=useState(''),[loading,setLoading]=useState(false),[searched,setSearched]=useState(false);
 const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 async function search(event:FormEvent){event.preventDefault();const term=query.trim();if(term.length<2){setMessage('Nhập ít nhất 2 ký tự để tìm.');return}
 request.current?.abort();const controller=new AbortController();request.current=controller;setSearched(true);setSelected(null);setResults([]);setMessage('Đang tìm…');
 const local=localPlaces(term,activities);if(local.length){setResults(local);setMessage('Tìm thấy '+local.length+' kết quả trong sổ hoặc nguồn đã đối chiếu.');setLoading(false);return}
 setLoading(true);
 try{const timeout=window.setTimeout(()=>controller.abort(),12000);try{const online=await searchPhoton(term,onlyVietnam,controller.signal);if(controller.signal.aborted)return;setResults(online);setMessage(online.length?'Chọn kết quả, đối chiếu tên và vị trí trước khi lưu.':'Chưa tìm thấy tên này trong nguồn miễn phí. Thử tên ngắn hơn hoặc mở Google Maps.')}finally{clearTimeout(timeout)}}
 catch(e){if(request.current===controller)setMessage(controller.signal.aborted?'Nguồn tìm kiếm phản hồi chậm. Mở Google Maps hoặc thử lại.':e instanceof Error?e.message:'Không thể tìm địa điểm.')}
 finally{if(request.current===controller)setLoading(false)}
 }
 const selectedMaps=selected?(selected.mapsUrl||searchUrl({title:selected.name,address:selected.address,lat:selected.lat,lng:selected.lng,note:selected.note})):null;
 return <section className="place-search" aria-label="Tìm địa điểm theo tên"><div className="search-panel-head"><strong>Tìm địa điểm theo tên</strong><button onClick={onClose} aria-label="Đóng tìm địa điểm">×</button></div>
 <form onSubmit={e=>void search(e)}><div className="place-search-row"><input aria-label="Tên hoặc địa chỉ địa điểm" maxLength={200} value={query} onChange={e=>{setQuery(e.target.value);setSearched(false);setSelected(null);setResults([]);setMessage('');request.current?.abort();request.current=null;setLoading(false)}} placeholder="Tên quán / địa chỉ"/><button type="submit" disabled={loading}>{loading?'Đang tìm…':'Tìm'}</button></div><label className="search-vietnam"><input type="checkbox" checked={onlyVietnam} onChange={e=>setOnlyVietnam(e.target.checked)}/> Chỉ tìm tại Việt Nam</label></form>
 <p>Tìm trong sổ trước; nếu chưa có, dùng nguồn Photon/OSM miễn phí khi bấm Tìm. Không cần khóa API.</p>{message&&<p role="status">{message}</p>}
 <div className="place-results">{results.map(place=><button type="button" className={selected?.id===place.id?'selected':''} key={place.id} onClick={()=>{setSelected(place);onSelect(place)}}><strong>{place.name}</strong><span>{place.address}</span><small>{label[place.source]}{place.lat===null?' · Chưa có GPS':''}</small></button>)}</div>
 {selected&&<div className="search-result-actions">{selected.lat===null&&<p>Chưa xác minh tọa độ số; đối chiếu vị trí trên Google Maps.</p>}{selectedMaps&&<a href={selectedMaps} target="_blank" rel="noopener noreferrer">Mở Google Maps ↗</a>}{selected.existing?<p>Điểm này đã có trong chuyến đi. Không tạo bản trùng.</p>:<button className="place-add" onClick={()=>onAdd(selected)}>+ Lưu vào danh sách địa điểm</button>}</div>}
 {searched&&!loading&&query.trim()&&<div className="search-result-actions"><a href={googleSearch(query.trim())} target="_blank" rel="noopener noreferrer">Tìm thêm trên Google Maps ↗</a>{!results.length&&<button className="place-add" onClick={()=>onAdd({id:'manual',name:query.trim().slice(0,120),address:'',lat:null,lng:null,source:'manual'})}>+ Nhập địa điểm thủ công</button>}</div>}
 <small>Tra cứu không thường xuyên · <a href="https://photon.komoot.io/" target="_blank" rel="noreferrer">Photon</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></small></section>
}
