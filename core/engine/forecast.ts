// core/engine/forecast.ts — SAF TypeScript, React importu yok
import { BudgetData, CategoryForecast, Forecast } from '../types';

export function forecastMonthEnd(data: BudgetData, today: string): Forecast {
  const month = today.slice(0, 7);
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7));
  const dayOfMonth = Number(today.slice(8, 10));
  const daysInMonth = new Date(year, monthIndex, 0).getDate();

  const expenses = data.transactions.filter(
    (t) => t.direction === 'expense' && t.date.startsWith(month) && t.date <= today
  );
  const expenseCategories = data.categories.filter((c) => c.direction === 'expense');

  const byCategory: CategoryForecast[] = expenseCategories.map((c) => {
    const spentMinor = expenses
      .filter((t) => t.categoryId === c.id)
      .reduce((sum, t) => sum + t.amountMinor, 0);
    // Sabit gider: ayın tamamı planlanan limit kadar (ödendiyse gerçekleşen) sayılır.
    // Değişken gider: bugüne kadarki günlük hız ay sonuna taşınır (run-rate).
    const projectedMinor =
      c.kind === 'fixed'
        ? Math.max(c.monthlyLimitMinor, spentMinor)
        : Math.round((spentMinor * daysInMonth) / dayOfMonth);
    return {
      categoryId: c.id,
      spentMinor,
      projectedMinor,
      limitMinor: c.monthlyLimitMinor,
      overrunMinor: projectedMinor - c.monthlyLimitMinor,
    };
  });

  const spentMinor = byCategory.reduce((s, c) => s + c.spentMinor, 0);
  const projectedMinor = byCategory.reduce((s, c) => s + c.projectedMinor, 0);
  const budgetMinor = expenseCategories.reduce((s, c) => s + c.monthlyLimitMinor, 0);

  return {
    month,
    dayOfMonth,
    daysInMonth,
    spentMinor,
    projectedMinor,
    budgetMinor,
    overrunMinor: projectedMinor - budgetMinor,
    confidence: dayOfMonth < 7 ? 'low' : 'normal',
    byCategory,
  };
}
