import { useEffect, useMemo, useState } from 'react';
import { formatShortDateTr, getMonthEndDate } from '../../core/dates';
import { requiredCutPct, simulateCut } from '../../core/engine/simulate';
import { formatMoney } from '../../core/money';
import { withDativeSuffix } from '../../core/turkish';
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

  const [fixedExpanded, setFixedExpanded] = useState(false);
  const [withinBudgetExpanded, setWithinBudgetExpanded] = useState(false);

  const variableExpenseCategories = useMemo(
    () =>
      data.categories.filter(
        (c) => c.direction === 'expense' && c.kind === 'variable'
      ),
    [data.categories]
  );

  const attentionCategories = useMemo(
    () =>
      summary.categories
        .filter((row) => row.status === 'red' || row.status === 'amber')
        .sort((a, b) => {
          if (b.overrunMinor !== a.overrunMinor) {
            return b.overrunMinor - a.overrunMinor;
          }
          return b.spentPctOfLimit - a.spentPctOfLimit;
        }),
    [summary.categories]
  );

  const fixedCategories = useMemo(
    () => summary.categories.filter((row) => row.category.kind === 'fixed'),
    [summary.categories]
  );

  const paidFixedCount = useMemo(
    () =>
      fixedCategories.filter(
        (row) => row.limitMinor > 0 && row.spentMinor >= row.limitMinor
      ).length,
    [fixedCategories]
  );

  const withinBudgetCategories = useMemo(
    () =>
      summary.categories.filter(
        (row) => row.category.kind === 'variable' && row.status === 'green'
      ),
    [summary.categories]
  );

  const defaultSimCategoryId = useMemo(() => {
    const topVar = attentionCategories.find(
      (c) => c.category.kind === 'variable'
    );
    return topVar?.category.id ?? variableExpenseCategories[0]?.id ?? '';
  }, [attentionCategories, variableExpenseCategories]);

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
    let changeText: string;
    if (wt.changePct === null) {
      changeText = t('insights.weeklyTopNew');
    } else if (wt.changePct > 0) {
      changeText = t('insights.weeklyChangeUp', { pct: wt.changePct });
    } else if (wt.changePct < 0) {
      changeText = t('insights.weeklyChangeDown', { pct: Math.abs(wt.changePct) });
    } else {
      changeText = t('insights.weeklyChangeFlat');
    }
    return t('insights.weeklyTopLine', {
      emoji: wt.categoryEmoji,
      categoryWithSuffix: withDativeSuffix(wt.categoryName),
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
        detail: `${formatShortDateTr(pt.startDate)} – ${formatShortDateTr(pt.endDate)}`,
        valueMinor: pt.amountMinor,
        highlight: i === arr.length - 1,
      })),
    [summary.weeklyTrend]
  );

  const selectedSimCategory = useMemo(
    () => variableExpenseCategories.find((c) => c.id === simCategoryId) ?? null,
    [variableExpenseCategories, simCategoryId]
  );

  const simRemainingNote = useMemo(() => {
    if (!selectedSimCategory || !simResult) {
      return null;
    }
    const remainingDays = Math.max(
      0,
      summary.forecast.daysInMonth - summary.forecast.dayOfMonth
    );
    return t('dashboard.simulatorRemainingNote', {
      days: remainingDays,
      categoryWithSuffix: withDativeSuffix(selectedSimCategory.name),
      remaining: formatMoney(simResult.remainingForecastMinor),
    });
  }, [selectedSimCategory, simResult, summary.forecast]);

  const simFormulaLine = useMemo(() => {
    if (!simResult) {
      return null;
    }
    return t('dashboard.simulatorFormulaLine', {
      remaining: formatMoney(simResult.remainingForecastMinor),
      pct: simResult.cutPct,
      saving: formatMoney(simResult.savingMinor),
      newProjected: formatMoney(simResult.newTotalProjectedMinor),
      budget: formatMoney(summary.forecast.budgetMinor),
    });
  }, [simResult, summary.forecast.budgetMinor]);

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
    attentionCategories,
    fixedCategories,
    paidFixedCount,
    withinBudgetCategories,
    fixedExpanded,
    toggleFixedExpanded: () => setFixedExpanded((v) => !v),
    withinBudgetExpanded,
    toggleWithinBudgetExpanded: () => setWithinBudgetExpanded((v) => !v),
    trendBars,
    variableExpenseCategories,
    simCategoryId,
    setSimCategoryId,
    simCutPct,
    setSimCutPct,
    simResult,
    simRemainingNote,
    simFormulaLine,
    reqCut,
    selectedSimCategory,
    addSimulationToA3,
  };
}
