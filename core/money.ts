// core/money.ts — SAF TypeScript, React importu yok
const tryFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
});

export function formatMoney(amountMinor: number): string {
  const major = Math.round(amountMinor / 100);
  return tryFormatter.format(major);
}

export function formatSignedMoney(amountMinor: number): string {
  const major = Math.round(amountMinor / 100);
  if (major > 0) {
    return `+${tryFormatter.format(major)}`;
  }
  return tryFormatter.format(major);
}

export function minorToMajorInt(amountMinor: number): number {
  return Math.round(amountMinor / 100);
}

export function majorToMinor(amountTry: number): number {
  return Math.round(amountTry * 100);
}

export function parseTryToMinor(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/₺|TL/gi, '')
    .replace(/\./g, '')
    .replace(',', '.');
  if (!cleaned) {
    return null;
  }
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return Math.round(parsed * 100);
}
