import { useEffect, useMemo, useState } from 'react';
import { getMonthEndDate } from '../../core/dates';
import { requiredCutPct, simulateCut } from '../../core/engine/simulate';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';

export function useDashboardController() {
  const {
    data,
    selectedMonth,
    effectiveToday,
    summary,
    lastMemberId,
    upsertMeasure,
    showToast,
  } = useBudget();

  const variableExpenseCategories = useMemo(
    () =>
      data.categories.filter(
        (c) => c.direction === 'expense' && c.kind === 'variable'
      ),
    [data.categories]
  );

  const defaultSimCategoryId = useMemo(() => {
    const topVar = summary.topDeviatingCategories.find(
      (c) => c.category.kind === 'variable'
    );
    return topVar?.category.id ?? variableExpenseCategories[0]?.id ?? '';
  }, [summary.topDeviatingCategories, variableExpenseCategories]);

  const [simCategoryId, setSimCategoryId] = useState<string>(defaultSimCategoryId);
  const [simCutPct, setSimCutPct] = useState<number>(30);

  useEffect(() => {
    if (
      !simCategoryId ||
      !variableExpenseCategories.some((c) => c.id === simCategoryId)
    ) {
      setSimCategoryId(defaultSimCategoryId);
    }
  }, [simCategoryId, variableExpenseCategories, defaultSimCategoryId]);

  const simResult = useMemo(
    () =>
      simCategoryId
        ? simulateCut(data, effectiveToday, simCategoryId, simCutPct)
        : null,
    [data, effectiveToday, simCategoryId, simCutPct]
  );

  const reqCut = useMemo(
    () =>
      simCategoryId
        ? requiredCutPct(data, effectiveToday, simCategoryId)
        : null,
    [data, effectiveToday, simCategoryId]
  );

  const weeklySentence = useMemo(() => {
    const wt = summary.weeklyTop;
    if (!wt) {
      return t('insights.weeklyTopEmpty');
    }
    const changeText =
      wt.changePct === null
        ? t('insights.weeklyTopNew')
        : `${wt.changePct >= 0 ? '+' : ''}%${wt.changePct}`;
    return t('insights.weeklyTopLine', {
      emoji: wt.categoryEmoji,
      category: wt.categoryName,
      amount: formatMoney(wt.amountMinor),
      change: changeText,
    });
  }, [summary.weeklyTop]);

  const forecastSentence = useMemo(() => {
    if (summary.expenseMinor === 0) {
      return t('insights.forecastNoData');
    }
    if (summary.forecast.overrunMinor > 0) {
      return t('insights.forecastOverrunLine', {
        overrun: formatMoney(summary.forecast.overrunMinor),
        goal: formatMoney(summary.savingsGoalMinor),
        projectedSavings: formatMoney(summary.projectedSavingsMinor),
      });
    }
    return t('insights.forecastSafeLine', {
      remaining: formatMoney(Math.abs(summary.forecast.overrunMinor)),
      goal: formatMoney(summary.savingsGoalMinor),
    });
  }, [summary]);

  const trendBars = useMemo(
    () =>
      summary.weeklyTrend.map((pt, i, arr) => ({
        label: pt.label,
        valueMinor: pt.amountMinor,
        highlight: i === arr.length - 1,
      })),
    [summary.weeklyTrend]
  );

  const selectedSimCategory = useMemo(
    () => variableExpenseCategories.find((c) => c.id === simCategoryId) ?? null,
    [variableExpenseCategories, simCategoryId]
  );

  const addSimulationToA3 = () => {
    if (!selectedSimCategory || !simResult || simCutPct <= 0) {
      return;
    }
    upsertMeasure({
      month: selectedMonth,
      what: t('dashboard.simulatorMeasureWhat', {
        category: selectedSimCategory.name,
        pct: simCutPct,
      }),
      ownerMemberId: lastMemberId ?? data.members[0]?.id ?? null,
      dueDate: getMonthEndDate(selectedMonth),
      where: t('dashboard.simulatorMeasureWhere', {
        category: selectedSimCategory.name,
      }),
      costMinor: 0,
      expectedSavingMinor: simResult.savingMinor,
      actualSavingMinor: null,
      status: 'planned',
    });
    showToast(t('dashboard.simulatorAddedToast'));
  };

  const hasAnyTransactions = data.transactions.length > 0;

  return {
    summary,
    hasAnyTransactions,
    weeklySentence,
    forecastSentence,
    trendBars,
    variableExpenseCategories,
    simCategoryId,
    setSimCategoryId,
    simCutPct,
    setSimCutPct,
    simResult,
    reqCut,
    selectedSimCategory,
    addSimulationToA3,
  };
}
