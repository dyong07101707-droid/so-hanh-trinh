import { useEffect, useRef, useState, type FormEvent } from 'react';

export type FoundPlace = { id: string; name: string; address: string; lat: number; lng: number };
export function parsePlaces(input: unknown): FoundPlace[] {
  if (!input || typeof input !== 'object' || !('features' in input) || !Array.isArray(input.features)) throw new Error('Dữ liệu tìm kiếm không hợp lệ.');
  return input.features.flatMap((item: unknown, index: number) => {
    if (!item || typeof item !== 'object') return [];
    const f = item as Record<string, unknown>;
    const props = f.properties && typeof f.properties === 'object' ? f.properties as Record<string, unknown> : {};
    const geometry = f.geometry && typeof f.geometry === 'object' ? f.geometry as Record<string, unknown> : {};
    const coordinates = Array.isArray(f.center) ? f.center : geometry.type === 'Point' && Array.isArray(geometry.coordinates) ? geometry.coordinates : null;
    if (!coordinates || typeof coordinates[0] !== 'number' || typeof coordinates[1] !== 'number' || !Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1]) || Math.abs(coordinates[0]) > 180 || Math.abs(coordinates[1]) > 90) return [];
    const label = [f.place_name, props.place_name, f.text, props.name].find(x => typeof x === 'string' && x.trim()) as string | undefined;
    if (!label) return [];
    const name = [f.text, props.name, label.split(',')[0]].find(x => typeof x === 'string' && x.trim()) as string;
    return [{ id: typeof f.id === 'string' ? f.id : String(index), name: name.slice(0, 120), address: label.slice(0, 500), lng: coordinates[0], lat: coordinates[1] }];
  });
}
export function PlaceSearch({ apiKey, onSelect, onAdd, onClose }: { apiKey: string; onSelect: (p: FoundPlace) => void; onAdd: (p: FoundPlace) => void; onClose: () => void }) {
  const [query, setQuery] = useState(''); const [onlyVietnam, setOnlyVietnam] = useState(true);
  const [results, setResults] = useState<FoundPlace[]>([]); const [selected, setSelected] = useState<FoundPlace | null>(null);
  const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false); const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function search(event: FormEvent) {
    event.preventDefault(); const term = query.trim();
    if (!apiKey) { setMessage('Hãy thêm khóa MapTiler tại Tùy chọn bản đồ trước.'); return; }
    if (term.length < 2) { setMessage('Nhập ít nhất 2 ký tự để tìm.'); return; }
    request.current?.abort(); const controller = new AbortController(); request.current = controller;
    setLoading(true); setMessage('Đang tìm địa điểm…'); setResults([]); setSelected(null);
    try {
      const params = new URLSearchParams({ key: apiKey, language: 'vi', limit: '8', autocomplete: 'false' });
      if (onlyVietnam) params.set('country', 'vn');
      const response = await fetch(`https://api.maptiler.com/geocoding/${encodeURIComponent(term)}.json?${params}`, { signal: controller.signal });
      if (!response.ok) throw new Error(response.status === 403 ? 'Không thể dùng khóa MapTiler hoặc đã hết hạn mức miễn phí.' : 'Không tìm được địa điểm. Hãy kiểm tra kết nối và thử lại.');
      const places = parsePlaces(await response.json()); if (controller.signal.aborted) return;
      setResults(places); setMessage(places.length ? `Tìm thấy ${places.length} kết quả. Chọn kết quả để xem trên bản đồ.` : 'Không tìm thấy kết quả. Thử tên hoặc địa chỉ khác.');
    } catch (error) { if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Không thể tìm địa điểm.'); }
    finally { if (request.current === controller) setLoading(false); }
  }
  return <section className="place-search" aria-label="Tìm địa điểm theo tên"><div className="search-panel-head"><strong>Tìm địa điểm theo tên</strong><button onClick={onClose} aria-label="Đóng tìm địa điểm">×</button></div><form onSubmit={event => void search(event)}><div className="place-search-row"><input aria-label="Tên hoặc địa chỉ địa điểm" maxLength={200} value={query} onChange={event => setQuery(event.target.value)} placeholder="Ví dụ: Bến Ninh Kiều"/><button type="submit" disabled={loading}>{loading ? 'Đang tìm…' : 'Tìm'}</button></div><label className="search-vietnam"><input type="checkbox" checked={onlyVietnam} onChange={event=>setOnlyVietnam(event.target.checked)}/> Chỉ tìm tại Việt Nam</label></form><p>Tên tìm kiếm được gửi tới MapTiler khi bấm Tìm.</p>{message && <p role="status">{message}</p>}<div className="place-results">{results.map(place=><button type="button" className={selected?.id===place.id?'selected':''} key={place.id} onClick={()=>{setSelected(place);onSelect(place)}}><strong>{place.name}</strong><span>{place.address}</span></button>)}</div>{selected && <button className="place-add" onClick={()=>onAdd(selected)}>+ Thêm {selected.name} vào lịch trình</button>}<small>Địa điểm: © <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noreferrer">MapTiler</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a></small></section>;
}
