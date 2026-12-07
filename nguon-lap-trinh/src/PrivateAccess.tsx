import { useState, type ChangeEvent, type FormEvent } from 'react';
import { keyFromShortcut } from './cloudStore';

export function PrivateAccess({ onClose, onOpen, reason }: { onClose: () => void; onOpen: (key: string) => Promise<void>; reason: string }) {
  const [link, setLink] = useState('');
  const [message, setMessage] = useState(reason);
  const [busy, setBusy] = useState(false);
  async function open(raw: string) {
    if (busy) return;
    setBusy(true); setMessage('');
    try { await onOpen(keyFromShortcut(raw)); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Không mở được sổ.'); }
    finally { setBusy(false); }
  }
  async function select(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    if (file.size > 65536) { setMessage('Tệp đường dẫn quá lớn. Hãy chọn tệp lối mở riêng.'); return; }
    try { await open(await file.text()); }
    catch { setMessage('Không đọc được tệp. Hãy chọn lại.'); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void open(link); }
  return <div className="backdrop" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)onClose()}}>
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="private-access-title">
      <h2 id="private-access-title">Mở sổ riêng của bạn</h2>
      <p>Chọn tệp lối mở riêng đã được lưu trên máy, hoặc dán đường dẫn riêng bạn đã nhận.</p>
      <label>Tệp lối mở riêng<input type="file" accept=".url,.txt" disabled={busy} onChange={event=>void select(event)}/></label>
      <form onSubmit={submit}>
        <label>Hoặc dán đường dẫn riêng<input type="password" autoComplete="off" value={link} onChange={event=>setLink(event.target.value)} /></label>
        <p className="muted">Đường dẫn riêng cho phép xem và sửa sổ; chỉ chia sẻ với người bạn tin tưởng.</p>
        {message&&<p className="form-error" role="alert">{message}</p>}
        <div className="actions modal-actions"><button type="button" disabled={busy} onClick={onClose}>Hủy</button><button className="primary" type="submit" disabled={busy||!link.trim()}>{busy?'Đang kiểm tra…':'Mở sổ'}</button></div>
      </form>
    </div>
  </div>;
}
