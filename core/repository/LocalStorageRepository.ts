// core/repository/LocalStorageRepository.ts — SAF TypeScript, React importu yok
import { createEmptyBudgetData } from '../seed/goldenSeed';
import { BudgetData } from '../types';
import { BudgetRepository } from './BudgetRepository';

const STORAGE_KEY = 'evb_v1';
const LAST_WEEK_KEY = 'evb_v1_last_week';
const LAST_MEMBER_KEY = 'evb_v1_last_member';
const PRESENTATION_KEY = 'evb_v1_presentation';

function isValidBudgetData(raw: unknown): raw is BudgetData {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    return false;
  }
  if (!obj.household || typeof obj.household !== 'object') {
    return false;
  }
  const household = obj.household as Record<string, unknown>;
  if (
    typeof household.id !== 'string' ||
    typeof household.name !== 'string' ||
    typeof household.monthlySavingsGoalMinor !== 'number'
  ) {
    return false;
  }
  if (
    !Array.isArray(obj.members) ||
    !Array.isArray(obj.categories) ||
    !Array.isArray(obj.transactions) ||
    !Array.isArray(obj.countermeasures) ||
    !Array.isArray(obj.a3Notes)
  ) {
    return false;
  }
  return true;
}

export class LocalStorageRepository implements BudgetRepository {
  load(): BudgetData {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) {
        const empty = createEmptyBudgetData();
        this.save(empty);
        return empty;
      }
      const parsed: unknown = JSON.parse(raw);
      if (!isValidBudgetData(parsed)) {
        const empty = createEmptyBudgetData();
        this.save(empty);
        return empty;
      }
      return parsed;
    } catch {
      const empty = createEmptyBudgetData();
      this.save(empty);
      return empty;
    }
  }

  save(data: BudgetData): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Depolama kotası aşımı durumunda sessizce yoksayılır
    }
  }

  exportJson(): string {
    const data = this.load();
    return JSON.stringify(data, null, 2);
  }

  importJson(text: string): BudgetData {
    const parsed: unknown = JSON.parse(text);
    if (!isValidBudgetData(parsed)) {
      throw new Error('INVALID_BUDGET_JSON');
    }
    this.save(parsed);
    return parsed;
  }

  getLastSeenWeek(): string | null {
    try {
      return globalThis.localStorage?.getItem(LAST_WEEK_KEY) ?? null;
    } catch {
      return null;
    }
  }

  setLastSeenWeek(weekKey: string): void {
    try {
      globalThis.localStorage?.setItem(LAST_WEEK_KEY, weekKey);
    } catch {
      // yoksay
    }
  }

  getLastMemberId(): string | null {
    try {
      return globalThis.localStorage?.getItem(LAST_MEMBER_KEY) ?? null;
    } catch {
      return null;
    }
  }

  setLastMemberId(memberId: string | null): void {
    try {
      if (memberId) {
        globalThis.localStorage?.setItem(LAST_MEMBER_KEY, memberId);
      } else {
        globalThis.localStorage?.removeItem(LAST_MEMBER_KEY);
      }
    } catch {
      // yoksay
    }
  }

  getPresentationMode(): boolean {
    try {
      return globalThis.localStorage?.getItem(PRESENTATION_KEY) === '1';
    } catch {
      return false;
    }
  }

  setPresentationMode(enabled: boolean): void {
    try {
      globalThis.localStorage?.setItem(PRESENTATION_KEY, enabled ? '1' : '0');
    } catch {
      // yoksay
    }
  }
}
