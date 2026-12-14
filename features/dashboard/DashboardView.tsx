import React, { useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Plus,
  Settings,
  Repeat,
  Coffee,
  Clock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  CategorySummaryRow,
  StatusLabelKey,
  StatusLevel,
} from '../../core/engine/summary';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';
import { BarChart } from '../../shared/ui/BarChart';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { ProgressBar } from '../../shared/ui/ProgressBar';
import { useDashboardController } from './useDashboardController';

export interface DashboardViewProps {
  onOpenQuickAdd: () => void;
  onGoToSettings: () => void;
}

function StatusLabel({
  level,
  labelKey,
}: {
  level: StatusLevel;
  labelKey?: StatusLabelKey;
}) {
  if (level === 'red') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-red-700">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{t(labelKey ?? 'status.overrun')}</span>
      </span>
    );
  }
  if (level === 'amber') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-900">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{t(labelKey ?? 'status.warning')}</span>
      </span>
    );
  }
  if (level === 'gray') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700">
        <Clock className="w-4 h-4 shrink-0" />
        <span>{t(labelKey ?? 'status.fixedPending')}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800">
      <CheckCircle2 className="w-4 h-4 shrink-0" />
      <span>{t(labelKey ?? 'status.good')}</span>
    </span>
  );
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenQuickAdd,
  onGoToSettings,
}) => {
  const ctrl = useDashboardController();
  const simulatorRef = useRef<HTMLDivElement | null>(null);

  const handleJumpToSimulator = (categoryId: string) => {
    ctrl.setSimCategoryId(categoryId);
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderCategoryRow = (row: CategorySummaryRow) => {
    const hasOverrun = row.overrunMinor > 0;
    return (
      <div key={row.category.id} className="py-4 first:pt-0 last:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-xl shrink-0" aria-hidden="true">
              {row.category.emoji}
            </span>
            <span className="text-base font-bold text-slate-900">
              {row.category.name}
            </span>
            <StatusLabel level={row.status} labelKey={row.statusLabelKey} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasOverrun ? (
              <span className="text-lg font-bold tabular-nums text-red-700">
                {row.category.kind === 'fixed'
                  ? t('dashboard.categoryFixedOverrun', {
                      amount: formatMoney(row.overrunMinor),
                    })
                  : t('dashboard.categoryWillOverrun', {
                      amount: formatMoney(row.overrunMinor),
                    })}
              </span>
            ) : null}
            {row.category.kind === 'variable' ? (
              <button
                type="button"
                onClick={() => handleJumpToSimulator(row.category.id)}
                className="text-sm font-semibold text-teal-800 hover:text-teal-950 underline underline-offset-4 min-h-[44px] px-1 cursor-pointer"
              >
                {t('dashboard.categoriesSimulateAction')}
              </button>
            ) : null}
          </div>
        </div>

        <ProgressBar
          spentMinor={row.spentMinor}
          projectedMinor={row.projectedMinor}
          limitMinor={row.limitMinor}
          status={row.status}
          ariaLabel={row.category.name}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-sm text-slate-700 tabular-nums">
          <span>
            {t('dashboard.spentLabel')}:{' '}
            <strong className="text-slate-900">
              {formatMoney(row.spentMinor)}
            </strong>
          </span>
          <span>
            {t('dashboard.categoriesProjectedText', {
              projected: formatMoney(row.projectedMinor),
            })}{' '}
            ·{' '}
            {t('dashboard.categoriesLimitText', {
              limit: formatMoney(row.limitMinor),
            })}
          </span>
        </div>
      </div>
    );
  };

  if (!ctrl.hasAnyTransactions) {
    return (
      <div className="space-y-6">
        <Card padding="lg" className="text-center max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-900 mb-3">
            {t('dashboard.emptyTitle')}
          </h1>
          <p className="text-base text-slate-700 mb-6 leading-relaxed">
            {t('dashboard.emptyDescription')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="primary" onClick={onOpenQuickAdd}>
              <Plus className="w-5 h-5" />
              {t('dashboard.emptyPrimaryCta')}
            </Button>
            <Button variant="secondary" onClick={onGoToSettings}>
              <Settings className="w-5 h-5" />
              {t('dashboard.emptySecondaryCta')}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const { summary } = ctrl;
  const isOverrun = summary.forecast.overrunMinor > 0;
  const savingsStatus: StatusLevel =
    summary.savingsGoalProgressPct >= 100
      ? 'green'
      : summary.savingsGoalProgressPct >= 70
      ? 'amber'
      : 'red';

  return (
    <div className="space-y-6 xl:space-y-0 xl:grid xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start xl:gap-6">
      {/* LEFT COLUMN: Ana kart + KPI + Dikkat isteyenler + Sabit/Bütçe içinde */}
      <div className="min-w-0 space-y-6">
        {/* 1. Ana Kart */}
      <Card
        padding="lg"
        className={
          summary.overallStatus === 'red'
            ? 'border-red-300 bg-white'
            : summary.overallStatus === 'amber'
            ? 'border-amber-300 bg-white'
            : 'border-slate-200 bg-white'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">
              {t('dashboard.statusCardTitle')}
            </h1>
            <StatusLabel level={summary.overallStatus} />
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700 font-semibold">
            {summary.forecast.confidence === 'low' ? (
              <span className="inline-flex items-center gap-1 text-amber-900 font-bold">
                <Clock className="w-4 h-4 shrink-0" />
                {t('status.earlyEstimate')}
              </span>
            ) : null}
            <span>
              {t('dashboard.dayProgress', {
                day: summary.forecast.dayOfMonth,
                total: summary.forecast.daysInMonth,
              })}
            </span>
          </div>
        </div>

        {/* Immediate 5-second key sentences (ONLY here, no duplication in Coach) */}
        <div className="space-y-2 pb-5 mb-5 border-b border-slate-200">
          <p className="text-base md:text-lg font-semibold text-slate-900 leading-snug">
            {ctrl.weeklySentence}
          </p>
          <p
            className={`text-base md:text-lg font-semibold leading-snug ${
              isOverrun ? 'text-red-800' : 'text-emerald-800'
            }`}
          >
            {ctrl.forecastSentence}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
          <div>
            <p className="text-sm text-slate-700 font-medium">
              {t('dashboard.spentLabel')} / {t('dashboard.budgetLabel')}
            </p>
            <p className="text-xl font-bold tabular-nums text-slate-900 mt-0.5">
              {formatMoney(summary.forecast.spentMinor)}{' '}
              <span className="text-base font-medium text-slate-700">
                / {formatMoney(summary.forecast.budgetMinor)}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-700 font-medium">
              {t('dashboard.projectedLabel')}
            </p>
            <p className="text-2xl font-bold tabular-nums text-slate-900 mt-0.5">
              {formatMoney(summary.forecast.projectedMinor)}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-700 font-medium">
              {isOverrun ? t('dashboard.overrunLabel') : t('dashboard.underBudgetLabel')}
            </p>
            <p
              className={`text-2xl font-bold tabular-nums mt-0.5 ${
                isOverrun ? 'text-red-700' : 'text-emerald-800'
              }`}
            >
              {formatMoney(Math.abs(summary.forecast.overrunMinor))}
            </p>
          </div>
        </div>

        <ProgressBar
          spentMinor={summary.forecast.spentMinor}
          projectedMinor={summary.forecast.projectedMinor}
          limitMinor={summary.forecast.budgetMinor}
          status={summary.overallStatus}
          ariaLabel={t('dashboard.statusCardTitle')}
        />
      </Card>

      {/* 2. Four KPI Cards: Gelir · Harcanan · Ay sonu tahmini · Ay sonu tahmini birikim */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card padding="md">
          <p className="text-sm font-semibold text-slate-700">
            {t('dashboard.kpiIncome')}
          </p>
          <p className="text-2xl font-bold tabular-nums text-emerald-800 mt-1">
            {formatMoney(summary.incomeMinor)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm font-semibold text-slate-700">
            {t('dashboard.kpiExpense')}
          </p>
          <p className="text-2xl font-bold tabular-nums text-slate-900 mt-1">
            {formatMoney(summary.expenseMinor)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm font-semibold text-slate-700">
            {t('dashboard.kpiProjected')}
          </p>
          <p
            className={`text-2xl font-bold tabular-nums mt-1 ${
              isOverrun ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {formatMoney(summary.forecast.projectedMinor)}
          </p>
        </Card>
        <Card padding="md" className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {t('dashboard.kpiProjectedSavings')}
          </p>
          <p className="text-xl font-bold tabular-nums text-slate-900">
            <span
              className={
                savingsStatus === 'green'
                  ? 'text-emerald-800'
                  : savingsStatus === 'amber'
                  ? 'text-amber-900'
                  : 'text-red-700'
              }
            >
              {formatMoney(summary.projectedSavingsMinor)}
            </span>{' '}
            <span className="text-base font-medium text-slate-700">
              / {formatMoney(summary.savingsGoalMinor)}
            </span>
          </p>
          <ProgressBar
            spentMinor={summary.projectedSavingsMinor}
            limitMinor={summary.savingsGoalMinor}
            status={savingsStatus}
            ariaLabel={t('dashboard.kpiProjectedSavings')}
            showLimitLabel={false}
          />
        </Card>
      </div>

      {/* 3. Dikkat isteyenler (red & amber, sorted by overrun desc) */}
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t('dashboard.attentionTitle')} ({ctrl.attentionCategories.length})
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-xs bg-red-700 inline-block" />
              {t('dashboard.categoriesLegendSpent')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-xs bar-hatched-red inline-block border border-red-700/40" />
              {t('dashboard.categoriesLegendProjected')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-[3px] h-4 bg-slate-900 inline-block" />
              {t('dashboard.categoriesLegendLimit')}
            </span>
          </div>
        </div>

        {ctrl.attentionCategories.length === 0 ? (
          <p className="text-base text-emerald-800 font-medium">
            {t('dashboard.attentionEmpty')}
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {ctrl.attentionCategories.map(renderCategoryRow)}
          </div>
        )}
      </Card>

      {/* 4. Katlanır tek satır: Sabit ödemeler X/Y ödendi */}
      {ctrl.fixedCategories.length > 0 ? (
        <Card padding="none" className="overflow-hidden">
          <button
            type="button"
            onClick={ctrl.toggleFixedExpanded}
            aria-expanded={ctrl.fixedExpanded}
            className="w-full min-h-[56px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700"
          >
            <span className="text-base font-bold text-slate-900 tabular-nums">
              {t('dashboard.fixedGroupHeader', {
                paid: ctrl.paidFixedCount,
                total: ctrl.fixedCategories.length,
              })}
            </span>
            {ctrl.fixedExpanded ? (
              <ChevronDown className="w-5 h-5 text-slate-700 shrink-0" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-700 shrink-0" />
            )}
          </button>
          {ctrl.fixedExpanded ? (
            <div className="px-5 pb-5 pt-2 border-t border-slate-200 divide-y divide-slate-200">
              {ctrl.fixedCategories.map(renderCategoryRow)}
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* 5. Katlanır tek satır: Bütçe içinde (N) */}
      {ctrl.withinBudgetCategories.length > 0 ? (
        <Card padding="none" className="overflow-hidden">
          <button
            type="button"
            onClick={ctrl.toggleWithinBudgetExpanded}
            aria-expanded={ctrl.withinBudgetExpanded}
            className="w-full min-h-[56px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700"
          >
            <span className="text-base font-bold text-slate-900 tabular-nums">
              {t('dashboard.withinBudgetGroupHeader', {
                count: ctrl.withinBudgetCategories.length,
              })}
            </span>
            {ctrl.withinBudgetExpanded ? (
              <ChevronDown className="w-5 h-5 text-slate-700 shrink-0" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-700 shrink-0" />
            )}
          </button>
          {ctrl.withinBudgetExpanded ? (
            <div className="px-5 pb-5 pt-2 border-t border-slate-200 divide-y divide-slate-200">
              {ctrl.withinBudgetCategories.map(renderCategoryRow)}
            </div>
          ) : null}
        </Card>
      ) : null}
      </div>

      {/* RIGHT COLUMN (sticky 380px on >=1280px): Gizli kayıplar + Simülatör + Trend */}
      <div className="w-full xl:w-[380px] xl:sticky xl:top-20 space-y-6">
        {/* 6. Gizli Kayıplar */}
      <Card padding="lg">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t('dashboard.leaksTitle')}
          </h2>
          <p className="text-sm text-slate-700">{t('dashboard.leaksSubtitle')}</p>
        </div>

        {summary.leaks.length === 0 ? (
          <p className="text-base text-slate-700">{t('dashboard.leaksEmpty')}</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {summary.leaks.map((leak) => (
              <div
                key={leak.key}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg" aria-hidden="true">
                      {leak.categoryEmoji}
                    </span>
                    <p className="text-base font-bold text-slate-900">
                      {leak.label}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 mt-0.5">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                      {leak.kind === 'subscription' ? (
                        <Repeat className="w-4 h-4 shrink-0" />
                      ) : (
                        <Coffee className="w-4 h-4 shrink-0" />
                      )}
                      {leak.kind === 'subscription'
                        ? t('dashboard.leakTypeSubscription')
                        : t('dashboard.leakTypeSmall')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{leak.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t('dashboard.leakCount', { count: leak.count })}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right tabular-nums shrink-0">
                  <p className="text-base font-semibold text-slate-800">
                    {t('dashboard.leakMonthly', {
                      amount: formatMoney(leak.total30DaysMinor),
                    })}
                  </p>
                  <p className="text-base font-bold text-red-700">
                    {t('dashboard.leakYearly', {
                      amount: formatMoney(leak.yearlyMinor),
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 7. Simülatör */}
      <div ref={simulatorRef}>
        <Card padding="lg">
          <div className="flex items-center gap-2 mb-1">
            <SlidersHorizontal className="w-5 h-5 text-teal-800 shrink-0" />
            <h2 className="text-lg font-bold text-slate-900">
              {t('dashboard.simulatorTitle')}
            </h2>
          </div>
          <p className="text-sm text-slate-700 mb-5">
            {t('dashboard.simulatorSubtitle')}
          </p>

          <div className="space-y-4 mb-5">
            <div>
              <label
                htmlFor="sim-category"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                {t('dashboard.simulatorCategoryLabel')}
              </label>
              <select
                id="sim-category"
                value={ctrl.simCategoryId}
                onChange={(e) => ctrl.setSimCategoryId(e.target.value)}
                className="w-full min-h-[48px] px-3 text-base font-medium text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {ctrl.variableExpenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {ctrl.simRemainingNote ? (
              <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed tabular-nums">
                {ctrl.simRemainingNote}
              </p>
            ) : null}

            <div>
              <label
                htmlFor="sim-slider"
                className="block text-sm font-semibold text-slate-900 mb-2"
              >
                {t('dashboard.simulatorCutLabel', { pct: ctrl.simCutPct })}
              </label>
              <div className="flex items-center gap-3 min-h-[48px]">
                <span className="text-sm font-semibold tabular-nums text-slate-700">
                  %0
                </span>
                <input
                  id="sim-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={ctrl.simCutPct}
                  onChange={(e) => ctrl.setSimCutPct(Number(e.target.value))}
                  className="flex-1 cursor-pointer"
                />
                <span className="text-sm font-semibold tabular-nums text-slate-700">
                  %100
                </span>
              </div>
            </div>
          </div>

          {ctrl.simResult ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              {ctrl.simFormulaLine ? (
                <p className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-200 leading-snug tabular-nums">
                  {ctrl.simFormulaLine}
                </p>
              ) : null}
              <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-3.5">
                <div className="xl:flex xl:items-baseline xl:justify-between xl:gap-2">
                  <p className="text-sm font-medium text-slate-700">
                    {t('dashboard.simulatorSaving')}
                  </p>
                  <p className="text-xl font-bold tabular-nums text-teal-800">
                    {formatMoney(ctrl.simResult.savingMinor)}
                  </p>
                </div>
                <div className="xl:flex xl:items-baseline xl:justify-between xl:gap-2">
                  <p className="text-sm font-medium text-slate-700">
                    {t('dashboard.simulatorNewProjected')}
                  </p>
                  <p className="text-xl font-bold tabular-nums text-slate-900">
                    {formatMoney(ctrl.simResult.newTotalProjectedMinor)}
                  </p>
                </div>
                <div className="xl:flex xl:items-baseline xl:justify-between xl:gap-2">
                  <p className="text-sm font-medium text-slate-700">
                    {t('dashboard.simulatorNewOverrun')}
                  </p>
                  <p
                    className={`text-xl font-bold tabular-nums ${
                      ctrl.simResult.newOverrunMinor > 0
                        ? 'text-red-700'
                        : 'text-emerald-800'
                    }`}
                  >
                    {ctrl.simResult.newOverrunMinor > 0
                      ? t('dashboard.simulatorNewOverrunVal', {
                          amount: formatMoney(ctrl.simResult.newOverrunMinor),
                        })
                      : t('dashboard.simulatorNewSafeVal', {
                          amount: formatMoney(Math.abs(ctrl.simResult.newOverrunMinor)),
                        })}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center xl:flex-col xl:items-stretch justify-between gap-3">
                <p className="text-base font-medium text-slate-900">
                  {ctrl.reqCut?.status === 'already_safe'
                    ? t('dashboard.simulatorAlreadySafe')
                    : ctrl.reqCut?.status === 'achievable' && ctrl.reqCut.pct !== null
                    ? t('dashboard.simulatorRequired', { pct: ctrl.reqCut.pct })
                    : t('dashboard.simulatorImpossible')}
                </p>
                <Button
                  variant="primary"
                  disabled={ctrl.simCutPct <= 0 || !ctrl.selectedSimCategory}
                  onClick={ctrl.addSimulationToA3}
                >
                  {t('dashboard.simulatorAddToA3')}
                </Button>
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      {/* 8. Trend (Son 8 Hafta Harcama Trendi) */}
      <Card padding="lg">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t('dashboard.trendTitle')}
          </h2>
          <p className="text-sm text-slate-700">{t('dashboard.trendSubtitle')}</p>
        </div>
        <BarChart
          data={ctrl.trendBars}
          ariaLabel={t('dashboard.trendTitle')}
          emptyText={t('dashboard.trendEmpty')}
        />
      </Card>
      </div>
    </div>
  );
};
