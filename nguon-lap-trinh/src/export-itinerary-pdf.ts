import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Trip } from './Workspace';
import { bookingKinds, dateLabel, datesFor, money } from './print-data';

export async function downloadItineraryPdf(trip: Trip, options: { includeBookings: boolean; includeExpenses: boolean }) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts')]);
  pdfMake.addVirtualFileSystem(fonts);
  const content: Content[] = [
    { text: 'HÀNH TRÌNH CÁ NHÂN', style: 'eyebrow' },
    { text: trip.name, style: 'title' },
    { text: `${trip.destination || 'Chuyến đi của bạn'} · ${dateLabel(trip.start)} – ${dateLabel(trip.end)}`, style: 'subtitle' },
    { text: 'Lịch trình theo ngày', style: 'section' },
  ];
  for (const [index, date] of datesFor(trip).entries()) {
    const activities = trip.activities.filter(item => item.date === date);
    const rows: Content[] = [{ text: `Ngày ${index + 1}  ·  ${dateLabel(date)}`, style: 'day' }];
    if (!activities.length) rows.push({ text: 'Chưa có hoạt động.', style: 'muted' });
    for (const [rank, item] of activities.entries()) {
      const details: Content[] = [{ text: `${rank + 1}. ${item.title}${item.time ? '  ·  ' + item.time : ''}`, bold: true, margin: [0, 0, 0, 2] }];
      if (item.address) details.push({ text: item.address, color: '#526177' });
      if (item.note) details.push({ text: item.note, color: '#526177' });
      rows.push({ stack: details, margin: [12, 2, 0, 6] });
    }
    content.push(...rows);
  }
  if (options.includeBookings) {
    content.push({ text: 'Thông tin đặt chỗ', style: 'section' });
    if (!trip.bookings?.length) content.push({ text: 'Chưa có thông tin đặt chỗ.', style: 'muted' });
    for (const booking of trip.bookings || []) {
      const details: Content[] = [{ text: booking.title, bold: true }, { text: `${bookingKinds[booking.kind]}${booking.provider ? ' · ' + booking.provider : ''}` }];
      if (booking.start || booking.end) details.push({ text: `${booking.start.replace('T', ' ') || '—'} → ${booking.end.replace('T', ' ') || '—'}` });
      if (booking.code) details.push({ text: `Mã đặt chỗ: ${booking.code}` });
      if (booking.note) details.push({ text: booking.note });
      content.push({ stack: details, margin: [0, 3, 0, 8] });
    }
  }
  if (options.includeExpenses) {
    content.push({ text: 'Chi phí', style: 'section' });
    if (!trip.expenses.length) content.push({ text: 'Chưa có chi phí.', style: 'muted' });
    for (const expense of trip.expenses) content.push({ columns: [{ text: `${dateLabel(expense.date)}  ·  ${expense.title}${expense.note ? '\n' + expense.note : ''}`, width: '*' }, { text: money(expense.amount), width: 'auto', alignment: 'right' }], columnGap: 10, margin: [0, 2, 0, 5] });
    if (trip.expenses.length) content.push({ text: `Tổng chi phí: ${money(trip.expenses.reduce((sum, expense) => sum + expense.amount, 0))}`, bold: true, alignment: 'right', margin: [0, 6, 0, 0] });
  }
  content.push({ text: 'Hành trình cá nhân · Dữ liệu do bạn lưu', style: 'footer' });
  const document: TDocumentDefinitions = { pageSize: 'A4', pageMargins: [45, 45, 45, 45], content, defaultStyle: { font: 'Roboto', fontSize: 10, color: '#182536' }, styles: { eyebrow: { fontSize: 9, bold: true, color: '#738197' }, title: { fontSize: 23, bold: true, margin: [0, 7, 0, 4] }, subtitle: { fontSize: 10, color: '#526177', margin: [0, 0, 0, 12] }, section: { fontSize: 14, bold: true, margin: [0, 14, 0, 8] }, day: { fontSize: 11, bold: true, margin: [0, 5, 0, 4] }, muted: { fontSize: 10, color: '#7c899a', margin: [0, 0, 0, 6] }, footer: { fontSize: 9, color: '#8490a0', margin: [0, 20, 0, 0] } } };
  pdfMake.createPdf(document).download(`hanh-trinh-${trip.start}.pdf`);
}
