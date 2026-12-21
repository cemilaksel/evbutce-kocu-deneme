// core/repository/budgetJson.ts — SAF TypeScript, React importu yok
// JSON yedek dosyasının doğrulanması ve üretilmesi (depodan bağımsız).
import { BudgetData } from '../types';

export function isValidBudgetData(raw: unknown): raw is BudgetData {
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
  return (
    Array.isArray(obj.members) &&
    Array.isArray(obj.categories) &&
    Array.isArray(obj.transactions) &&
    Array.isArray(obj.countermeasures) &&
    Array.isArray(obj.a3Notes)
  );
}

/** Metni doğrular; geçersizse 'INVALID_BUDGET_JSON' hatası fırlatır. */
export function parseBudgetJson(text: string): BudgetData {
  const parsed: unknown = JSON.parse(text);
  if (!isValidBudgetData(parsed)) {
    throw new Error('INVALID_BUDGET_JSON');
  }
  return parsed;
}

export function toBudgetJson(data: BudgetData): string {
  return JSON.stringify(data, null, 2);
}

/** Tüm kayıtlardaki tenant kimliğini verilen hane kimliğiyle değiştirir (≈ client kopyasında MANDT). */
export function withHouseholdId(data: BudgetData, householdId: string): BudgetData {
  return {
    ...data,
    household: { ...data.household, id: householdId },
    members: data.members.map((m) => ({ ...m, householdId })),
    categories: data.categories.map((c) => ({ ...c, householdId })),
    transactions: data.transactions.map((t) => ({ ...t, householdId })),
    countermeasures: data.countermeasures.map((x) => ({ ...x, householdId })),
    a3Notes: data.a3Notes.map((n) => ({ ...n, householdId })),
  };
}
