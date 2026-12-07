import { isPlannerState, type PlannerSnapshot, type PlannerState } from './cloudStore.ts';

const storageKey = 'hanh-trinh-visitor-v1';

export function loadVisitor(): PlannerSnapshot {
  let raw: string | null;
  try { raw = localStorage.getItem(storageKey); }
  catch { throw new Error('Trình duyệt không cho phép lưu dữ liệu. Hãy bật bộ nhớ trang web rồi thử lại.'); }
  if (raw === null) return { revision: 0, state: { version: 1, trips: [] } };
  let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new Error('Không đọc được dữ liệu trên thiết bị; dữ liệu cũ vẫn được giữ lại.'); }
  if (!value || typeof value !== 'object' || !('revision' in value) || !Number.isSafeInteger(value.revision) || (value.revision as number) < 0 || !('state' in value) || !isPlannerState(value.state)) {
    throw new Error('Dữ liệu trên thiết bị không hợp lệ; dữ liệu cũ vẫn được giữ lại.');
  }
  return value as PlannerSnapshot;
}

export function saveVisitor(revision: number, state: PlannerState): PlannerSnapshot {
  if (!Number.isSafeInteger(revision) || revision < 0 || !isPlannerState(state)) throw new Error('Dữ liệu lịch trình không hợp lệ; chưa lưu thay đổi.');
  const current = loadVisitor();
  if (current.revision !== revision) throw new Error('Lịch trình đã được sửa trong cửa sổ khác. Hãy tải lại trước khi tiếp tục.');
  const next = { revision: revision + 1, state };
  try { localStorage.setItem(storageKey, JSON.stringify(next)); }
  catch { throw new Error('Không lưu được trên thiết bị. Bộ nhớ trình duyệt có thể đã đầy hoặc bị chặn.'); }
  return next;
}
