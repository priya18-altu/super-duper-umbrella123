import { FestivalEvent } from '../types';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Format local Date as YYYY-MM-DD */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Add days to today and return YYYY-MM-DD */
export function addDaysISO(days: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Parse YYYY-MM-DD safely as local midnight */
export function parseISODate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

/** Format YYYY-MM-DD as "Fri, Jan 2" */
export function formatShortDate(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return iso;
  return `${DAYS_SHORT[date.getDay()]}, ${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

/** Format YYYY-MM-DD as "Jan 2" */
export function formatDayMonth(iso: string): { dayLabel: string; numLabel: string; monthLabel: string } {
  const date = parseISODate(iso);
  if (!date) {
    return { dayLabel: '', numLabel: iso, monthLabel: '' };
  }
  return {
    dayLabel: DAYS_SHORT[date.getDay()],
    numLabel: String(date.getDate()),
    monthLabel: MONTHS_SHORT[date.getMonth()],
  };
}

/** Whole days from today until target YYYY-MM-DD */
export function getDaysUntil(iso: string): number {
  const target = parseISODate(iso);
  if (!target) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatCountdownLabel(iso: string): string {
  const days = getDaysUntil(iso);
  if (days > 1) return `${days} days to go`;
  if (days === 1) return 'Tomorrow!';
  if (days === 0) return 'Happening today!';
  return `${Math.abs(days)}d ago`;
}

/** Convert HH:mm (24h) to minutes since midnight */
export function timeToMinutes(time: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return 0;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return Math.min(23, Math.max(0, h)) * 60 + Math.min(59, Math.max(0, m));
}

export function isValidTime24(time: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) return false;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/** Convert HH:mm (24h) to "6:30 PM" */
export function formatTime12(time: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return time;
  const h24 = Number(match[1]);
  const m = match[2];
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${suffix}`;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${formatTime12(startTime)} – ${formatTime12(endTime)}`;
}

/** True if two events occur on the same day and their time windows overlap */
export function eventsOverlap(a: FestivalEvent, b: FestivalEvent): boolean {
  if (a.id === b.id || a.date !== b.date) return false;
  const aStart = timeToMinutes(a.startTime);
  const aEnd = Math.max(aStart + 30, timeToMinutes(a.endTime));
  const bStart = timeToMinutes(b.startTime);
  const bEnd = Math.max(bStart + 30, timeToMinutes(b.endTime));
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Returns a map from event.id to array of overlapping event titles
 * among saved ('going' or 'interested') events.
 */
export function detectClashes(events: FestivalEvent[]): Record<string, string[]> {
  const active = events.filter((e) => e.rsvp !== 'none');
  const map: Record<string, string[]> = {};
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      if (eventsOverlap(active[i], active[j])) {
        map[active[i].id] = [...(map[active[i].id] ?? []), active[j].title];
        map[active[j].id] = [...(map[active[j].id] ?? []), active[i].title];
      }
    }
  }
  return map;
}

export function formatCurrency(amount: number, symbol: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = Number.isInteger(safe) ? String(safe) : safe.toFixed(2);
  return `${symbol}${formatted}`;
}
