// core/engine/leaks.ts — SAF TypeScript, React importu yok
import { addDays } from '../dates';
import { BudgetData, Transaction } from '../types';

export type LeakKind = 'small_frequent' | 'subscription';

export interface LeakItem {
  key: string;
  categoryId: string;
  categoryName: string;
  categoryEmoji: string;
  label: string;
  kind: LeakKind;
  count: number;
  total30DaysMinor: number;
  yearlyMinor: number;
}

const MAX_SMALL_EXPENSE_MINOR = 50_000; // 500 TL
const MIN_SMALL_REPEAT_COUNT = 3;

export function normalizeLeakDescription(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/\d+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectLeaks(data: BudgetData, today: string): LeakItem[] {
  const windowStart = addDays(today, -29);
  const variableCategories = new Map(
    data.categories
      .filter((c) => c.direction === 'expense' && c.kind === 'variable')
      .map((c) => [c.id, c])
  );

  const windowTxs = data.transactions.filter(
    (t) =>
      t.direction === 'expense' &&
      variableCategories.has(t.categoryId) &&
      t.date >= windowStart &&
      t.date <= today
  );

  const smallGroups = new Map<string, { txs: Transaction[]; label: string; categoryId: string }>();
  const subGroups = new Map<string, { txs: Transaction[]; label: string; categoryId: string }>();

  for (const tx of windowTxs) {
    const category = variableCategories.get(tx.categoryId);
    if (!category) {
      continue;
    }
    const rawLabel = tx.description.trim() || category.name;
    const normalized = normalizeLeakDescription(rawLabel);
    if (!normalized) {
      continue;
    }
    const groupKey = `${tx.categoryId}::${normalized}`;

    if (tx.isRecurring) {
      const existing = subGroups.get(groupKey);
      if (existing) {
        existing.txs.push(tx);
      } else {
        subGroups.set(groupKey, { txs: [tx], label: rawLabel, categoryId: tx.categoryId });
      }
    } else {
      const existing = smallGroups.get(groupKey);
      if (existing) {
        existing.txs.push(tx);
      } else {
        smallGroups.set(groupKey, { txs: [tx], label: rawLabel, categoryId: tx.categoryId });
      }
    }
  }

  const leaks: LeakItem[] = [];

  for (const [key, group] of smallGroups.entries()) {
    const count = group.txs.length;
    const allSmall = group.txs.every((t) => t.amountMinor <= MAX_SMALL_EXPENSE_MINOR);
    if (count >= MIN_SMALL_REPEAT_COUNT && allSmall) {
      const category = variableCategories.get(group.categoryId)!;
      const total30DaysMinor = group.txs.reduce((s, t) => s + t.amountMinor, 0);
      leaks.push({
        key: `small::${key}`,
        categoryId: category.id,
        categoryName: category.name,
        categoryEmoji: category.emoji,
        label: group.label,
        kind: 'small_frequent',
        count,
        total30DaysMinor,
        yearlyMinor: total30DaysMinor * 12,
      });
    }
  }

  for (const [key, group] of subGroups.entries()) {
    const category = variableCategories.get(group.categoryId)!;
    const total30DaysMinor = group.txs.reduce((s, t) => s + t.amountMinor, 0);
    leaks.push({
      key: `sub::${key}`,
      categoryId: category.id,
      categoryName: category.name,
      categoryEmoji: category.emoji,
      label: group.label,
      kind: 'subscription',
      count: group.txs.length,
      total30DaysMinor,
      yearlyMinor: total30DaysMinor * 12,
    });
  }

  return leaks.sort((a, b) => b.yearlyMinor - a.yearlyMinor);
}
