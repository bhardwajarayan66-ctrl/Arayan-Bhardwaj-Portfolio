export const BOOKING_TIME_SLOTS = [
  '10:00 AM – 10:30 AM',
  '11:00 AM – 11:30 AM',
  '12:00 PM – 12:30 PM',
  '2:00 PM – 2:30 PM',
  '3:00 PM – 3:30 PM',
  '4:00 PM – 4:30 PM',
  '5:00 PM – 5:30 PM',
];

export const BOOKING_TIMEZONE = 'Asia/Kolkata';

export function getTodayIST(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BOOKING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

export function getCurrentMinutesIST(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: BOOKING_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return hour * 60 + minute;
}

export function parseSlotStartMinutes(slotLabel) {
  const startPart = String(slotLabel || '').split(/\s*[–-]\s*/)[0]?.trim();
  if (!startPart) return null;
  const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function isSlotPassedTodayIST(slotLabel, bookingDate, now = new Date()) {
  if (!bookingDate || bookingDate !== getTodayIST(now)) return false;
  const startMinutes = parseSlotStartMinutes(slotLabel);
  if (startMinutes === null) return false;
  return getCurrentMinutesIST(now) >= startMinutes;
}

export function isValidDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatReadableDate(dateStr) {
  if (!isValidDateString(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
