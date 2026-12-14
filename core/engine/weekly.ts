// core/engine/weekly.ts — SAF TypeScript, React importu yok
import { addDays } from '../dates';
import { BudgetData } from '../types';

export interface WeeklyTopResult {
  categoryId: string;
  categoryName: string;
  categoryEmoji: string;
  amountMinor: number;
  prevAmountMinor: number;
  changePct: number | null; // null => önceki hafta 0 ("yeni")
  isNew: boolean;
  weekStart: string;
  weekEnd: string;
}

export function weeklyTop(data: BudgetData, today: string): WeeklyTopResult | null {
  const weekStart = addDays(today, -7);
  const weekEnd = addDays(today, -1);
  const prevStart = addDays(today, -14);
  const prevEnd = addDays(today, -8);

  const variableExpenseCategories = new Map(
    data.categories
      .filter((c) => c.direction === 'expense' && c.kind === 'variable')
      .map((c) => [c.id, c])
  );

  const lastWeekTotals = new Map<string, number>();
  const prevWeekTotals = new Map<string, number>();

  for (const tx of data.transactions) {
    if (tx.direction !== 'expense') {
      continue;
    }
    if (!variableExpenseCategories.has(tx.categoryId)) {
      continue;
    }
    if (tx.date >= weekStart && tx.date <= weekEnd) {
      lastWeekTotals.set(tx.categoryId, (lastWeekTotals.get(tx.categoryId) ?? 0) + tx.amountMinor);
    } else if (tx.date >= prevStart && tx.date <= prevEnd) {
      prevWeekTotals.set(tx.categoryId, (prevWeekTotals.get(tx.categoryId) ?? 0) + tx.amountMinor);
    }
  }

  let topCategoryId: string | null = null;
  let topAmount = 0;

  for (const [catId, amount] of lastWeekTotals.entries()) {
    if (amount > topAmount) {
      topAmount = amount;
      topCategoryId = catId;
    }
  }

  if (!topCategoryId || topAmount <= 0) {
    return null;
  }

  const category = variableExpenseCategories.get(topCategoryId);
  if (!category) {
    return null;
  }

  const prevAmountMinor = prevWeekTotals.get(topCategoryId) ?? 0;
  const isNew = prevAmountMinor === 0;
  const changePct = isNew
    ? null
    : Math.round(((topAmount - prevAmountMinor) / prevAmountMinor) * 100);

  return {
    categoryId: category.id,
    categoryName: category.name,
    categoryEmoji: category.emoji,
    amountMinor: topAmount,
    prevAmountMinor,
    changePct,
    isNew,
    weekStart,
    weekEnd,
  };
}
