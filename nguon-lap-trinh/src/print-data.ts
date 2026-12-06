import type { Trip } from './Workspace';

export const bookingKinds = { hotel: 'Khách sạn', flight: 'Chuyến bay', transport: 'Xe / phương tiện', other: 'Khác' } as const;
export const dateLabel = (value: string) => new Date(value + 'T12:00:00Z').toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
export const money = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + ' ₫';
export function datesFor(trip: Trip) {
  const result: string[] = [];
  const date = new Date(trip.start + 'T12:00:00Z');
  const end = new Date(trip.end + 'T12:00:00Z');
  while (date <= end && result.length < 90) { result.push(date.toISOString().slice(0, 10)); date.setUTCDate(date.getUTCDate() + 1); }
  return result;
}
