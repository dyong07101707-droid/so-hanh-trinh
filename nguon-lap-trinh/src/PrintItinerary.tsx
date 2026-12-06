import { useEffect, useRef, useState } from 'react';
import type { Trip } from './Workspace';
import { bookingKinds, dateLabel, datesFor, money } from './print-data';
import { downloadItineraryPdf } from './export-itinerary-pdf';
import './print-itinerary.css';

export function PrintItinerary({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const [includeBookings, setIncludeBookings] = useState(false);
  const [includeExpenses, setIncludeExpenses] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [working, setWorking] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeButton.current?.focus(); }, []);
  return <div className="print-preview-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="print-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="print-title" onKeyDown={event => { if (event.key === 'Escape') onClose(); }}>
      <div className="print-preview-controls">
        <div className="print-preview-heading"><div><h2 id="print-title">Bản in lịch trình</h2><p>Xem trước, sau đó tải PDF hoặc mở hộp thoại in.</p></div><button ref={closeButton} className="print-close" onClick={onClose} aria-label="Đóng bản in">×</button></div>
        <div className="print-options"><label><input type="checkbox" checked={includeBookings} onChange={event => setIncludeBookings(event.target.checked)} /> Thêm thông tin đặt chỗ và mã đặt chỗ</label><label><input type="checkbox" checked={includeExpenses} onChange={event => setIncludeExpenses(event.target.checked)} /> Thêm chi phí</label></div>
        <p className="print-privacy">Lịch trình và ghi chú sẽ xuất hiện trong bản in. Kiểm tra thông tin trước khi chia sẻ.</p>
        <div className="print-buttons"><button className="print-action" type="button" disabled={working} onClick={async () => { setWorking(true); setPdfError(''); try { await downloadItineraryPdf(trip, { includeBookings, includeExpenses }); } catch { setPdfError('Không thể tạo PDF. Hãy thử lại hoặc dùng chức năng In.'); } finally { setWorking(false); } }}>{working ? 'Đang tạo PDF…' : 'Tải PDF'}</button><button className="print-secondary" type="button" onClick={() => window.print()}>In</button></div>{pdfError && <p className="print-error" role="alert">{pdfError}</p>}
      </div>
      <article className="print-document" aria-label="Nội dung lịch trình">
        <header className="print-document-header"><span>HÀNH TRÌNH CÁ NHÂN</span><h1>{trip.name}</h1><p>{trip.destination || 'Chuyến đi của bạn'} · {dateLabel(trip.start)} – {dateLabel(trip.end)}</p></header>
        <h2 className="print-section-title">Lịch trình theo ngày</h2>
        {datesFor(trip).map((date, index) => {
          const activities = trip.activities.filter(item => item.date === date);
          return <section className="print-day" key={date}><h3>Ngày {index + 1} <span>{dateLabel(date)}</span></h3>{activities.length ? <ol>{activities.map(item => <li key={item.id}><div><strong>{item.title}</strong>{item.time && <span className="print-time">{item.time}</span>}</div>{item.address && <p>{item.address}</p>}{item.note && <p className="print-note">{item.note}</p>}</li>)}</ol> : <p className="print-empty">Chưa có hoạt động.</p>}</section>;
        })}
        {includeBookings && <section className="print-extra"><h2 className="print-section-title">Thông tin đặt chỗ</h2>{trip.bookings?.length ? trip.bookings.map(booking => <div className="print-item" key={booking.id}><strong>{booking.title}</strong><p>{bookingKinds[booking.kind]}{booking.provider && ' · ' + booking.provider}</p>{(booking.start || booking.end) && <p>{booking.start.replace('T', ' ') || '—'} → {booking.end.replace('T', ' ') || '—'}</p>}{booking.code && <p>Mã đặt chỗ: {booking.code}</p>}{booking.note && <p className="print-note">{booking.note}</p>}</div>) : <p className="print-empty">Chưa có thông tin đặt chỗ.</p>}</section>}
        {includeExpenses && <section className="print-extra"><h2 className="print-section-title">Chi phí</h2>{trip.expenses.length ? <><table><thead><tr><th>Ngày</th><th>Nội dung</th><th>Số tiền</th></tr></thead><tbody>{trip.expenses.map(expense => <tr key={expense.id}><td>{dateLabel(expense.date)}</td><td>{expense.title}{expense.note && <div className="print-note">{expense.note}</div>}</td><td>{money(expense.amount)}</td></tr>)}</tbody></table><p className="print-total">Tổng chi phí: {money(trip.expenses.reduce((total, expense) => total + expense.amount, 0))}</p></> : <p className="print-empty">Chưa có chi phí.</p>}</section>}
        <footer>Hành trình cá nhân · Dữ liệu do bạn lưu</footer>
      </article>
    </section>
  </div>;
}
