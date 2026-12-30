/** Format display only, keeping the stored note untouched. */
export function noteLines(note:string):string[]{
  return note.split(/\r?\n/).flatMap((line,index)=>index>0?line.split(' · '):[line]).filter(line=>line.trim().length>0);
}
export function notePreview(note:string, max=115):string {
  const first=noteLines(note)[0]||'';
  const sentence=first.match(/^.*?[.!?](?=\s|$)/)?.[0]||first;
  if(sentence.length<=max)return sentence;
  const shortened=sentence.slice(0,max);return shortened.slice(0,shortened.lastIndexOf(' ')>max/2?shortened.lastIndexOf(' '):max)+'…';
}
export function noteHighlights(note:string):string[]{
  return noteLines(note).filter(s=>/^(Đánh giá|Giờ tham khảo):? /.test(s)).map(s=>s.length>80?s.slice(0,77)+'…':s).slice(0,2);
}

/** Reuse the exact hours from the existing note; never infer opening hours. */
export function referenceHours(note:string):string|undefined {return noteLines(note).find(line=>/^Giờ tham khảo:?\s/i.test(line.trim()))?.trim()}
