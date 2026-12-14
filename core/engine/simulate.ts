// core/engine/simulate.ts — SAF TypeScript, React importu yok
import { BudgetData } from '../types';
import { forecastMonthEnd } from './forecast';

export interface CutSimulationResult {
  categoryId: string;
  cutPct: number;
  remainingForecastMinor: number;
  savingMinor: number;
  newCategoryProjectedMinor: number;
  newTotalProjectedMinor: number;
  newOverrunMinor: number;
}

export interface RequiredCutResult {
  status: 'already_safe' | 'achievable' | 'impossible';
  pct: number | null;
}

export function simulateCut(
  data: BudgetData,
  today: string,
  categoryId: string,
  pct: number
): CutSimulationResult {
  const clampedPct = Math.max(0, Math.min(100, Math.round(pct)));
  const forecast = forecastMonthEnd(data, today);
  const catForecast = forecast.byCategory.find((c) => c.categoryId === categoryId);

  if (!catForecast) {
    return {
      categoryId,
      cutPct: clampedPct,
      remainingForecastMinor: 0,
      savingMinor: 0,
      newCategoryProjectedMinor: 0,
      newTotalProjectedMinor: forecast.projectedMinor,
      newOverrunMinor: forecast.overrunMinor,
    };
  }

  const remainingForecastMinor = Math.max(0, catForecast.projectedMinor - catForecast.spentMinor);
  const newRemainingMinor = Math.round(remainingForecastMinor * (1 - clampedPct / 100));
  const savingMinor = remainingForecastMinor - newRemainingMinor;
  const newCategoryProjectedMinor = catForecast.spentMinor + newRemainingMinor;
  const newTotalProjectedMinor = forecast.projectedMinor - savingMinor;
  const newOverrunMinor = newTotalProjectedMinor - forecast.budgetMinor;

  return {
    categoryId,
    cutPct: clampedPct,
    remainingForecastMinor,
    savingMinor,
    newCategoryProjectedMinor,
    newTotalProjectedMinor,
    newOverrunMinor,
  };
}

export function requiredCutPct(
  data: BudgetData,
  today: string,
  categoryId: string
): RequiredCutResult {
  const forecast = forecastMonthEnd(data, today);
  if (forecast.overrunMinor <= 0) {
    return { status: 'already_safe', pct: 0 };
  }

  const catForecast = forecast.byCategory.find((c) => c.categoryId === categoryId);
  if (!catForecast) {
    return { status: 'impossible', pct: null };
  }

  const remainingForecastMinor = Math.max(0, catForecast.projectedMinor - catForecast.spentMinor);
  if (remainingForecastMinor <= 0) {
    return { status: 'impossible', pct: null };
  }

  const required = Math.ceil((forecast.overrunMinor / remainingForecastMinor) * 100);
  if (required > 100) {
    return { status: 'impossible', pct: required };
  }

  return { status: 'achievable', pct: required };
}
