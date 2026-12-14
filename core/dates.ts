// core/dates.ts — SAF TypeScript, React importu yok

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function parseIsoDate(isoDate: string): { year: number; month: number; day: number } {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const day = Number(isoDate.slice(8, 10));
  return { year, month, day };
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function getLocalToday(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(isoDate: string, deltaDays: number): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const d = new Date(year, month - 1, day + deltaDays);
  return toIsoDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function diffDays(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / 86_400_000);
}

export function getDaysInMonth(yyyyMm: string): number {
  const year = Number(yyyyMm.slice(0, 4));
  const month = Number(yyyyMm.slice(5, 7));
  return new Date(year, month, 0).getDate();
}

export function getMonthEndDate(yyyyMm: string): string {
  return `${yyyyMm}-${pad2(getDaysInMonth(yyyyMm))}`;
}

export function shiftMonth(yyyyMm: string, deltaMonths: number): string {
  const year = Number(yyyyMm.slice(0, 4));
  const month = Number(yyyyMm.slice(5, 7));
  const d = new Date(year, month - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

export function formatMonthTr(yyyyMm: string): string {
  const year = Number(yyyyMm.slice(0, 4));
  const month = Number(yyyyMm.slice(5, 7));
  const d = new Date(year, month - 1, 1);
  const formatted = new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
  }).format(d);
  return formatted.charAt(0).toLocaleUpperCase('tr-TR') + formatted.slice(1);
}

export function formatDateTr(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) {
    return isoDate;
  }
  const { year, month, day } = parseIsoDate(isoDate);
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatShortDateTr(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) {
    return isoDate;
  }
  const { year, month, day } = parseIsoDate(isoDate);
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

export function getIsoWeekKey(isoDate: string): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${pad2(weekNo)}`;
}

export function getEffectiveTodayForMonth(selectedMonth: string, baseToday: string): string {
  const baseMonth = baseToday.slice(0, 7);
  if (selectedMonth === baseMonth) {
    return baseToday;
  }
  if (selectedMonth < baseMonth) {
    return getMonthEndDate(selectedMonth);
  }
  return `${selectedMonth}-01`;
}
