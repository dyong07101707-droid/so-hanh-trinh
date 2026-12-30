import type { Trip } from './Workspace';

export type PlannerState = { version: 1; trips: Trip[] };
export type PlannerSnapshot = { revision: number; state: PlannerState };

const endpoint = 'https://xfrdvxbbfqpnoxklyvuh.supabase.co/functions/v1/so-hanh-trinh-api?action=book';
const validKey = (key: string) => /^[a-f0-9]{64}$/.test(key);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
const day = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0,10) === v;

export function isPlannerState(value: unknown): value is PlannerState {
  if (!isObject(value) || value.version !== 1 || !Array.isArray(value.trips) || value.trips.length > 500) return false;
  const ids = new Set<string>();
  const id = (v: unknown) => { if (typeof v !== 'string' || !v || v.length > 100 || ids.has(v)) return false; ids.add(v); return true; };
  const dateTime = (v: unknown) => v === '' || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(v) && day(v.slice(0,10)));
  return value.trips.every((t: unknown) => {
    if (!isObject(t) || !id(t.id) || !text(t.name,120) || !(t.name as string).trim() || !text(t.destination,200) || !day(t.start) || !day(t.end) || t.start > t.end || (Date.parse(t.end)-Date.parse(t.start))/86400000 >= 90) return false;
    if (t.cover !== undefined && (typeof t.cover !== 'string' || t.cover.length > 400000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(t.cover))) return false;
    const place = (a: unknown, reserve:boolean) => isObject(a) && (a.priority===undefined||typeof a.priority==='boolean') && id(a.id) && text(a.title,120) && !!(a.title as string).trim() && (reserve ? a.date === '' && a.time === '' : day(a.date) && a.date >= (t.start as string) && a.date <= (t.end as string) && text(a.time,5) && (a.time === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(a.time as string))) && text(a.address,500) && text(a.note,5000) && (a.lat === null || (typeof a.lat === 'number' && Number.isFinite(a.lat) && Math.abs(a.lat) <= 90)) && (a.lng === null || (typeof a.lng === 'number' && Number.isFinite(a.lng) && Math.abs(a.lng) <= 180)) && ((a.lat === null) === (a.lng === null));
    if (!Array.isArray(t.activities) || t.activities.length > 5000 || !t.activities.every(a=>place(a,false))) return false;
    if (t.savedPlaces !== undefined && (!Array.isArray(t.savedPlaces) || t.savedPlaces.length>5000 || !t.savedPlaces.every(a=>place(a,true)))) return false;
    if (!Array.isArray(t.expenses) || t.expenses.length > 5000 || !t.expenses.every((e: unknown) => isObject(e) && id(e.id) && text(e.title,120) && !!(e.title as string).trim() && day(e.date) && Number.isSafeInteger(e.amount) && (e.amount as number) >= 0 && (e.amount as number) <= 1e12 && text(e.note,1000))) return false;
    if (t.budget !== undefined && (!Array.isArray(t.budget) || t.budget.length > 5000 || !t.budget.every((e: unknown) => isObject(e) && id(e.id) && text(e.title,120) && !!(e.title as string).trim() && day(e.date) && Number.isSafeInteger(e.amount) && (e.amount as number) >= 0 && (e.amount as number) <= 1e12 && text(e.note,1000)))) return false;
    return t.bookings === undefined || (Array.isArray(t.bookings) && t.bookings.length <= 500 && t.bookings.every((b: unknown) => isObject(b) && id(b.id) && ['hotel','flight','transport','other'].includes(b.kind as string) && text(b.title,120) && !!(b.title as string).trim() && text(b.provider,200) && text(b.code,200) && dateTime(b.start) && dateTime(b.end) && (!b.start || !b.end || (b.start as string) <= (b.end as string)) && text(b.note,5000)));
  });
}

// The existing book uses this same fragment and browser storage. Never log or send it in a URL.
export function accessFromBrowser(): string | null {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const fromLink = fragment.get('key');
  let saved = '';
  try { saved = localStorage.getItem('journey-access') || ''; } catch { /* storage may be unavailable */ }
  const key = fromLink || saved;
  if (!key) return null;
  if (!validKey(key)) throw new Error('Đường dẫn riêng không hợp lệ. Hãy kiểm tra lại đường dẫn.');
  return key;
}

export function rememberAccess(key: string): void {
  if (!validKey(key)) throw new Error('Đường dẫn riêng không hợp lệ.');
  try { localStorage.setItem('journey-access', key); }
  catch { throw new Error('Trình duyệt không cho phép ghi nhớ đường dẫn riêng. Hãy cho phép lưu dữ liệu trang web rồi thử lại.'); }
  if (new URLSearchParams(window.location.hash.slice(1)).has('key')) history.replaceState(null, '', location.pathname + location.search);
}

export function keyFromShortcut(contents: string): string {
  if (contents.length > 65536) throw new Error('Tệp đường dẫn quá lớn.');
  const raw = contents.match(/^URL\s*=\s*(.+)$/im)?.[1]?.trim() || contents.trim();
  try {
    const url = new URL(raw);
    const key = new URLSearchParams(url.hash.slice(1)).get('key') || '';
    if (url.protocol === 'https:' && url.hostname === 'dyong07101707-droid.github.io' && url.pathname.startsWith('/so-hanh-trinh/') && validKey(key)) return key;
  } catch { /* show the same message for any invalid input */ }
  throw new Error('Đây không phải tệp hoặc đường dẫn riêng hợp lệ của Sổ Hành Trình.');
}

export class BookAccessError extends Error {}

async function request(key: string, method: 'GET'|'POST', payload?: unknown): Promise<Record<string, unknown>> {
  if (!validKey(key)) throw new Error('Đường dẫn riêng không hợp lệ.');
  const body = payload === undefined ? undefined : JSON.stringify(payload);
  if (body && new TextEncoder().encode(body).byteLength > 950000) throw new Error('Dữ liệu lịch trình quá lớn để lưu. Hãy xuất bản sao và giảm số ảnh bìa trước khi thử lại.');
  const response = await fetch(endpoint, { method, headers: { 'x-book-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body, cache: 'no-store' });
  const result: unknown = await response.json();
  if (response.status === 403) throw new BookAccessError('Đường dẫn riêng này không còn hợp lệ. Hãy chọn lối mở riêng mới để vào sổ.');
  if (!response.ok) throw new Error(isObject(result) && typeof result.error === 'string' ? result.error : 'Không kết nối được nơi lưu trữ.');
  if (!isObject(result)) throw new Error('Máy chủ trả về dữ liệu không hợp lệ.');
  return result;
}

export async function loadPlanner(key: string): Promise<PlannerSnapshot> {
  const result = await request(key, 'GET');
  if (!isObject(result.content) || !Number.isSafeInteger(result.revision) || (result.revision as number) < 0) throw new Error('Dữ liệu trực tuyến không hợp lệ.');
  const planner = result.content.planner;
  if (planner === undefined) return { revision: result.revision as number, state: { version: 1, trips: [] } };
  if (!isPlannerState(planner)) throw new Error('Không thể mở dữ liệu lịch trình. Bản gốc vẫn được giữ nguyên.');
  return { revision: result.revision as number, state: planner };
}

export async function savePlanner(key: string, revision: number, state: PlannerState): Promise<PlannerSnapshot> {
  if (!Number.isSafeInteger(revision) || revision < 0 || !isPlannerState(state)) throw new Error('Dữ liệu lịch trình không hợp lệ; chưa lưu thay đổi.');
  // The server merges top-level properties, leaving notes, checklists, album and old trips intact.
  const result = await request(key, 'POST', { revision, content: { planner: state } });
  if (!Number.isSafeInteger(result.revision) || (result.revision as number) !== revision + 1) throw new Error('Không xác nhận được trạng thái lưu. Hãy tải lại trang để kiểm tra.');
  return { revision: result.revision as number, state };
}
