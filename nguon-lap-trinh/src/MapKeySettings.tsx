import { useState, type FormEvent } from 'react';

const storageKey = 'hanh-trinh-maptiler-key';
export function readMapKey() { try { return localStorage.getItem(storageKey) || ''; } catch { return ''; } }
export function MapKeySettings({ mapKey, onChange }: { mapKey: string; onChange: (key: string) => void }) {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);
  async function save(event: FormEvent) {
    event.preventDefault();
    const key = value.trim();
    if (!key || checking) return;
    setChecking(true); setMessage('Đang kiểm tra khóa…');
    try {
      const result = await fetch('https://api.maptiler.com/tiles/satellite-v2/tiles.json?key=' + encodeURIComponent(key));
      if (!result.ok) throw new Error('invalid');
      const metadata: unknown = await result.json();
      if (!metadata || typeof metadata !== 'object' || !('tiles' in metadata) || !Array.isArray(metadata.tiles) || !metadata.tiles.length) throw new Error('invalid');
      try { localStorage.setItem(storageKey, key); } catch { throw new Error('storage'); }
      onChange(key); setValue(''); setMessage('Đã lưu khóa trên trình duyệt này.');
    } catch (error) {
      setMessage(error instanceof Error && error.message === 'storage' ? 'Không lưu được khóa trên trình duyệt.' : 'Không kiểm tra được khóa. Hãy kiểm tra khóa, quyền truy cập và kết nối.');
    } finally { setChecking(false); }
  }
  function remove() { try { localStorage.removeItem(storageKey); } catch { setMessage('Không xóa được khóa trên trình duyệt.'); return; } onChange(''); setValue(''); setMessage('Đã chuyển về ảnh vệ tinh EOX.'); }
  return <details className="map-key-settings"><summary>Ảnh vệ tinh nét hơn {mapKey ? '· đã kết nối' : '· thiết lập miễn phí'}</summary><p>Đăng ký MapTiler gói Free và lấy API key. Độ nét phụ thuộc khu vực; gói miễn phí có giới hạn sử dụng.</p><a href="https://cloud.maptiler.com/account/keys/" target="_blank" rel="noreferrer">Lấy khóa MapTiler ↗</a><form onSubmit={event => void save(event)}><label htmlFor="maptiler-key">API key</label><input id="maptiler-key" type="password" autoComplete="off" value={value} onChange={event => setValue(event.target.value)} placeholder={mapKey ? 'Nhập khóa mới' : 'Dán API key'} /><button type="submit" disabled={checking || !value.trim()}>Lưu khóa</button>{mapKey && <button type="button" onClick={remove} disabled={checking}>Xóa khóa</button>}</form><p>Khóa được lưu trong trình duyệt trên máy này và gửi tới MapTiler khi tải bản đồ.</p>{message && <p role="status">{message}</p>}</details>;
}
