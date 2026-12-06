import { useRef, useState, type ChangeEvent } from 'react';
import type { Trip } from './Workspace';

async function prepareCover(file: File): Promise<string> {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) throw new Error('Chọn ảnh JPG, PNG hoặc WebP không quá 15 MB.');
  const bitmap = await createImageBitmap(file);
  try { const scale=Math.min(1,1400/bitmap.width,900/bitmap.height); const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Không thể xử lý ảnh.');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);for(const quality of [0.82,0.7,0.55,0.4,0.25]){const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=390000)return data;}throw new Error('Ảnh quá lớn sau khi nén. Hãy chọn ảnh khác.'); } finally { bitmap.close(); }
}
export function CoverPicker({ trip, busy, onUpdate }: {trip:Trip;busy:boolean;onUpdate:(trip:Trip)=>Promise<boolean>}) {
  const file=useRef<HTMLInputElement>(null);const [message,setMessage]=useState('');const [processing,setProcessing]=useState(false);
  async function change(event:ChangeEvent<HTMLInputElement>){const image=event.target.files?.[0];event.target.value='';if(!image)return;setProcessing(true);setMessage('');try{const cover=await prepareCover(image);if(await onUpdate({...trip,cover}))setMessage('Đã lưu ảnh bìa.');}catch(error){setMessage(error instanceof Error?error.message:'Không thể tải ảnh.')}finally{setProcessing(false)}}
  async function remove(){const next={...trip};delete next.cover;if(await onUpdate(next))setMessage('Đã xóa ảnh bìa.');}
  return <div className="cover-picker"><input ref={file} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void change(e)}/><button type="button" disabled={busy||processing} onClick={()=>file.current?.click()}>{processing?'Đang xử lý…':'Ảnh bìa'}</button>{trip.cover&&<button type="button" disabled={busy||processing} onClick={()=>void remove()}>Xóa ảnh</button>}{message&&<span role="status">{message}</span>}</div>;
}
