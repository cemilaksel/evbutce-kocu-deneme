// core/engine/summary.ts — SAF TypeScript, React importu yok
import { addDays, formatShortDateTr } from '../dates';
import { BudgetData, Category, CategoryKind, Forecast } from '../types';
import { forecastMonthEnd } from './forecast';
import { detectLeaks, LeakItem } from './leaks';
import { weeklyTop, WeeklyTopResult } from './weekly';

export type StatusLevel = 'red' | 'amber' | 'green' | 'gray';

export type StatusLabelKey =
  | 'status.overrun'
  | 'status.borderline'
  | 'status.warning'
  | 'status.good'
  | 'status.fixedOverrun'
  | 'status.fixedPaid'
  | 'status.fixedPending';

export interface WeeklyTrendPoint {
  label: string;
  startDate: string;
  endDate: string;
  amountMinor: number;
}

export interface CategorySummaryRow {
  category: Category;
  spentMinor: number;
  projectedMinor: number;
  limitMinor: number;
  overrunMinor: number;
  spentPctOfLimit: number;
  status: StatusLevel;
  statusLabelKey: StatusLabelKey;
}

export interface MonthSummary {
  month: string;
  today: string;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
  budgetMinor: number;
  savingsGoalMinor: number;
  projectedSavingsMinor: number;
  savingsGoalProgressPct: number;
  overallStatus: StatusLevel;
  forecast: Forecast;
  weeklyTop: WeeklyTopResult | null;
  leaks: LeakItem[];
  categories: CategorySummaryRow[];
  topDeviatingCategories: CategorySummaryRow[];
  weeklyTrend: WeeklyTrendPoint[];
}

const MIN_OVERRUN_RED_THRESHOLD_MINOR = 25_000; // 250 TL

export function getStatusLevel(
  overrunMinor: number,
  spentMinor: number,
  limitMinor: number
): StatusLevel {
  if (overrunMinor > 0) {
    return 'red';
  }
  if (limitMinor > 0 && spentMinor >= limitMinor * 0.8) {
    return 'amber';
  }
  return 'green';
}

export function getCategoryStatus(
  kind: CategoryKind,
  spentMinor: number,
  projectedMinor: number,
  limitMinor: number
): { level: StatusLevel; labelKey: StatusLabelKey } {
  if (kind === 'fixed') {
    if (spentMinor > limitMinor) {
      return { level: 'red', labelKey: 'status.fixedOverrun' };
    }
    if (spentMinor === limitMinor) {
      return { level: 'green', labelKey: 'status.fixedPaid' };
    }
    return { level: 'gray', labelKey: 'status.fixedPending' };
  }

  const overrunMinor = projectedMinor - limitMinor;
  const redThresholdMinor = Math.max(
    Math.round(limitMinor * 0.1),
    MIN_OVERRUN_RED_THRESHOLD_MINOR
  );

  if (overrunMinor > redThresholdMinor) {
    return { level: 'red', labelKey: 'status.overrun' };
  }
  if (overrunMinor > 0) {
    return { level: 'amber', labelKey: 'status.borderline' };
  }
  if (limitMinor > 0 && spentMinor >= limitMinor * 0.8) {
    return { level: 'amber', labelKey: 'status.warning' };
  }
  return { level: 'green', labelKey: 'status.good' };
}

export function getCategoryUsageCountsLast30Days(
  data: BudgetData,
  today: string
): Map<string, number> {
  const windowStart = addDays(today, -29);
  const counts = new Map<string, number>();
  for (const tx of data.transactions) {
    if (tx.date >= windowStart && tx.date <= today) {
      counts.set(tx.categoryId, (counts.get(tx.categoryId) ?? 0) + 1);
    }
  }
  return counts;
}

export function computeProjectedSavingsMinor(
  savingsGoalMinor: number,
  overrunMinor: number
): number {
  return Math.max(0, savingsGoalMinor - overrunMinor);
}

export function computeWeeklyTrend(
  data: BudgetData,
  today: string,
  weeks = 8
): WeeklyTrendPoint[] {
  const variableExpenseCategoryIds = new Set(
    data.categories
      .filter((c) => c.direction === 'expense' && c.kind === 'variable')
      .map((c) => c.id)
  );

  const points: WeeklyTrendPoint[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const endDate = addDays(today, -i * 7);
    const startDate = addDays(endDate, -6);
    const amountMinor = data.transactions
      .filter(
        (t) =>
          t.direction === 'expense' &&
          variableExpenseCategoryIds.has(t.categoryId) &&
          t.date >= startDate &&
          t.date <= endDate
      )
      .reduce((sum, t) => sum + t.amountMinor, 0);
    points.push({
      label: formatShortDateTr(endDate),
      startDate,
      endDate,
      amountMinor,
    });
  }
  return points;
}

export function computeMonthSummary(data: BudgetData, today: string): MonthSummary {
  const month = today.slice(0, 7);
  const forecast = forecastMonthEnd(data, today);
  const topWeekly = weeklyTop(data, today);
  const leaks = detectLeaks(data, today);
  const weeklyTrend = computeWeeklyTrend(data, today, 8);

  const monthTxs = data.transactions.filter(
    (t) => t.date.startsWith(month) && t.date <= today
  );

  const incomeMinor = monthTxs
    .filter((t) => t.direction === 'income')
    .reduce((sum, t) => sum + t.amountMinor, 0);

  const expenseMinor = forecast.spentMinor;
  const netMinor = incomeMinor - expenseMinor;

  const savingsGoalMinor = data.household.monthlySavingsGoalMinor;
  const projectedSavingsMinor = computeProjectedSavingsMinor(
    savingsGoalMinor,
    forecast.overrunMinor
  );

  const savingsGoalProgressPct =
    savingsGoalMinor > 0
      ? Math.max(0, Math.round((projectedSavingsMinor / savingsGoalMinor) * 100))
      : 0;

  const categoryMap = new Map(data.categories.map((c) => [c.id, c]));

  const categories: CategorySummaryRow[] = forecast.byCategory
    .map((cf) => {
      const category = categoryMap.get(cf.categoryId)!;
      const spentPctOfLimit =
        cf.limitMinor > 0 ? Math.round((cf.spentMinor / cf.limitMinor) * 100) : 0;
      const catStatus = getCategoryStatus(
        category.kind,
        cf.spentMinor,
        cf.projectedMinor,
        cf.limitMinor
      );
      return {
        category,
        spentMinor: cf.spentMinor,
        projectedMinor: cf.projectedMinor,
        limitMinor: cf.limitMinor,
        overrunMinor: cf.overrunMinor,
        spentPctOfLimit,
        status: catStatus.level,
        statusLabelKey: catStatus.labelKey,
      };
    })
    .sort((a, b) => {
      if (b.overrunMinor !== a.overrunMinor) {
        return b.overrunMinor - a.overrunMinor;
      }
      return b.spentMinor - a.spentMinor;
    });

  const topDeviatingCategories = categories
    .filter((c) => c.overrunMinor > 0)
    .slice(0, 3);

  const overallStatus = getStatusLevel(
    forecast.overrunMinor,
    forecast.spentMinor,
    forecast.budgetMinor
  );

  return {
    month,
    today,
    incomeMinor,
    expenseMinor,
    netMinor,
    budgetMinor: forecast.budgetMinor,
    savingsGoalMinor,
    projectedSavingsMinor,
    savingsGoalProgressPct,
    overallStatus,
    forecast,
    weeklyTop: topWeekly,
    leaks,
    categories,
    topDeviatingCategories,
    weeklyTrend,
  };
}
