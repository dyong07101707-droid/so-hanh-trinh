import { noteLines, notePreview, noteHighlights } from './noteLayout';
import { exactMapsUrl } from './placeMeta';

export function PlaceNotes({note}:{note:string}){
 const lines=noteLines(note);if(!lines.length)return null;
 const highlights=noteHighlights(note);
 return <div className="place-notes">
 {highlights.length>0&&<div className="note-highlights">{highlights.map((s,i)=><span key={i}>{s}</span>)}</div>}
 <details className="note-details"><summary><span className="note-preview">{notePreview(note)}</span><span className="note-toggle">Ghi chú &amp; chi tiết</span></summary>
 <div className="note-body">{lines.map((line,i)=>{const maps=exactMapsUrl(line);return <p key={i}>{maps?<a href={maps.href} target="_blank" rel="noopener noreferrer">Mở vị trí đã đối chiếu trên Google Maps</a>:line}</p>})}</div></details>
 </div>
}
