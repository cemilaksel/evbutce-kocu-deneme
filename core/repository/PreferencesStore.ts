// core/repository/PreferencesStore.ts — SAF TypeScript, React importu yok
// CİHAZA ÖZGÜ tercihler: bulutta DEĞİL, her cihazda ayrı (ör. projektörde Sunum modu açık,
// telefonda kapalı olabilir). Eskiden BudgetRepository içindeydi; SRP gereği ayrıldı.
const LAST_WEEK_KEY = 'evb_v1_last_week';
const LAST_MEMBER_KEY = 'evb_v1_last_member';
const PRESENTATION_KEY = 'evb_v1_presentation';

function read(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) {
      globalThis.localStorage?.removeItem(key);
    } else {
      globalThis.localStorage?.setItem(key, value);
    }
  } catch {
    // yoksay
  }
}

export const PreferencesStore = {
  getLastSeenWeek: (): string | null => read(LAST_WEEK_KEY),
  setLastSeenWeek: (weekKey: string): void => write(LAST_WEEK_KEY, weekKey),
  getLastMemberId: (): string | null => read(LAST_MEMBER_KEY),
  setLastMemberId: (memberId: string | null): void => write(LAST_MEMBER_KEY, memberId),
  getPresentationMode: (): boolean => read(PRESENTATION_KEY) === '1',
  setPresentationMode: (enabled: boolean): void => write(PRESENTATION_KEY, enabled ? '1' : '0'),
};
