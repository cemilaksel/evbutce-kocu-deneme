import React from 'react';
import { Printer, Plus, Pencil, Trash2, Save } from 'lucide-react';
import { formatDateTr } from '../../core/dates';
import { formatMoney, minorToMajorInt } from '../../core/money';
import { MeasureStatus } from '../../core/types';
import { t } from '../../i18n/t';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Modal } from '../../shared/ui/Modal';
import { useA3Controller } from './useA3Controller';

export const A3View: React.FC = () => {
  const ctrl = useA3Controller();
  const topRoot = ctrl.summary.topDeviatingCategories[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('a3.title')}</h1>
          <p className="text-base text-slate-600">
            {ctrl.householdName} · {ctrl.monthLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={ctrl.handleSaveNotesClick}>
            <Save className="w-4 h-4" />
            {t('app.save')}
          </Button>
          <Button variant="primary" onClick={ctrl.handlePrint}>
            <Printer className="w-4 h-4" />
            {t('a3.printButton')}
          </Button>
        </div>
      </div>

      {/* Box 1: KONU (Full Width) */}
      <Card padding="md" className="a3-box">
        <label
          htmlFor="a3-topic"
          className="block text-sm font-bold tracking-wide text-teal-800 mb-1.5"
        >
          {t('a3.box1Title')}
        </label>
        <input
          id="a3-topic"
          type="text"
          value={ctrl.topic}
          onChange={(e) => ctrl.setTopic(e.target.value)}
          onBlur={() =>
            ctrl.persistNotes(ctrl.topic, ctrl.background, ctrl.whys, ctrl.followUpNote)
          }
          placeholder={t('a3.topicPlaceholder')}
          className="w-full min-h-[44px] px-3 text-lg font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
        />
      </Card>

      {/* Two-Column Classic A3 Layout (Left: Plan/Analyze, Right: Target/Do/Check/Act) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 a3-print-grid">
        {/* LEFT COLUMN */}
        <div className="space-y-5">
          {/* Box 2: ARKA PLAN */}
          <Card padding="md" className="a3-box space-y-4">
            <h2 className="text-sm font-bold tracking-wide text-teal-800">
              {t('a3.box2Title')}
            </h2>
            <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>
                <p className="text-xs font-medium text-slate-600">{t('a3.bgIncome')}</p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  {formatMoney(ctrl.summary.incomeMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">{t('a3.bgBudget')}</p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  {formatMoney(ctrl.summary.budgetMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">{t('a3.bgGoal')}</p>
                <p className="text-base font-bold font-mono-nums text-teal-800">
                  {formatMoney(ctrl.summary.savingsGoalMinor)}
                </p>
              </div>
            </div>
            <div>
              <label
                htmlFor="a3-bg"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                {t('a3.bgNoteLabel')}
              </label>
              <textarea
                id="a3-bg"
                rows={3}
                value={ctrl.background}
                onChange={(e) => ctrl.setBackground(e.target.value)}
                onBlur={() =>
                  ctrl.persistNotes(
                    ctrl.topic,
                    ctrl.background,
                    ctrl.whys,
                    ctrl.followUpNote
                  )
                }
                placeholder={t('a3.bgNotePlaceholder')}
                className="w-full p-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </Card>

          {/* Box 3: MEVCUT DURUM */}
          <Card padding="md" className="a3-box space-y-4">
            <h2 className="text-sm font-bold tracking-wide text-teal-800">
              {t('a3.box3Title')}
            </h2>
            <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.currentSpent')}
                </p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  {formatMoney(ctrl.summary.forecast.spentMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.currentProjected')}
                </p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  {formatMoney(ctrl.summary.forecast.projectedMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.currentOverrun')}
                </p>
                <p
                  className={`text-base font-bold font-mono-nums ${
                    ctrl.summary.forecast.overrunMinor > 0
                      ? 'text-red-700'
                      : 'text-emerald-800'
                  }`}
                >
                  {ctrl.summary.forecast.overrunMinor > 0 ? '+' : ''}
                  {formatMoney(ctrl.summary.forecast.overrunMinor)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">
                {t('a3.topDeviationsTitle')}
              </h3>
              {ctrl.summary.topDeviatingCategories.length === 0 ? (
                <p className="text-sm text-slate-600">{t('a3.noDeviations')}</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {ctrl.summary.topDeviatingCategories.map((row) => (
                    <li
                      key={row.category.id}
                      className="py-2 flex items-center justify-between gap-2 text-base"
                    >
                      <span className="font-semibold text-slate-900">
                        {row.category.emoji} {row.category.name}
                      </span>
                      <span className="font-mono-nums text-red-700 font-bold">
                        +{formatMoney(row.overrunMinor)}{' '}
                        <span className="text-slate-500 font-normal text-sm">
                          ({formatMoney(row.projectedMinor)} / {formatMoney(row.limitMinor)})
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">
                {t('a3.leaksSummaryTitle')}
              </h3>
              {ctrl.summary.leaks.length === 0 ? (
                <p className="text-sm text-slate-600">{t('a3.noLeaks')}</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {ctrl.summary.leaks.slice(0, 4).map((leak) => (
                    <li
                      key={leak.key}
                      className="py-1.5 flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="text-slate-800 font-medium">
                        {leak.categoryEmoji} {leak.label} ({leak.count}x)
                      </span>
                      <span className="font-mono-nums text-slate-700">
                        {formatMoney(leak.total30DaysMinor)} / ay ·{' '}
                        <strong className="text-red-700">
                          {formatMoney(leak.yearlyMinor)} / yıl
                        </strong>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {/* Box 4: SEBEP ANALİZİ (5 NEDEN) */}
          <Card padding="md" className="a3-box space-y-3">
            <h2 className="text-sm font-bold tracking-wide text-teal-800">
              {t('a3.box4Title')}
            </h2>
            <p className="text-base text-slate-800">
              <span className="text-slate-600">{t('a3.rootCategoryLabel')} </span>
              <strong>
                {topRoot
                  ? `${topRoot.category.emoji} ${topRoot.category.name} (+${formatMoney(topRoot.overrunMinor)})`
                  : t('a3.rootCategoryNone')}
              </strong>
            </p>
            <div className="space-y-2.5">
              {ctrl.whys.map((val, idx) => (
                <div key={idx}>
                  <label
                    htmlFor={`a3-why-${idx}`}
                    className="block text-sm font-semibold text-slate-700 mb-1"
                  >
                    {t('a3.whyLabel', { index: idx + 1 })}
                  </label>
                  <input
                    id={`a3-why-${idx}`}
                    type="text"
                    value={val}
                    onChange={(e) => ctrl.updateWhy(idx, e.target.value)}
                    onBlur={() =>
                      ctrl.persistNotes(
                        ctrl.topic,
                        ctrl.background,
                        ctrl.whys,
                        ctrl.followUpNote
                      )
                    }
                    placeholder={t('a3.whyPlaceholder', { index: idx + 1 })}
                    className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">
          {/* Box 5: HEDEF KOŞUL */}
          <Card padding="md" className="a3-box space-y-3">
            <h2 className="text-sm font-bold tracking-wide text-teal-800">
              {t('a3.box5Title')}
            </h2>
            <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.targetBudgetLabel')}
                </p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  ≤ {formatMoney(ctrl.summary.budgetMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.targetSavingsLabel')}
                </p>
                <p className="text-base font-bold font-mono-nums text-emerald-800">
                  ≥ {formatMoney(ctrl.summary.savingsGoalMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.targetDateLabel')}
                </p>
                <p className="text-base font-bold font-mono-nums text-slate-900">
                  {ctrl.monthEndDateFormatted}
                </p>
              </div>
            </div>
            {ctrl.summary.topDeviatingCategories.length > 0 ? (
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-1.5">
                  {t('a3.targetCategoriesTitle')}
                </h3>
                <ul className="space-y-1 text-sm text-slate-700">
                  {ctrl.summary.topDeviatingCategories.map((c) => (
                    <li
                      key={c.category.id}
                      className="flex items-center justify-between"
                    >
                      <span>
                        {c.category.emoji} {c.category.name}
                      </span>
                      <span className="font-mono-nums font-semibold">
                        ≤ {formatMoney(c.limitMinor)} ({ctrl.monthEndDateFormatted})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>

          {/* Box 6: UYGULAMA PLANI */}
          <Card padding="md" className="a3-box space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold tracking-wide text-teal-800">
                {t('a3.box6Title')}
              </h2>
              <Button variant="secondary" onClick={ctrl.openNewMeasure} className="no-print">
                <Plus className="w-4 h-4" />
                {t('a3.addMeasure')}
              </Button>
            </div>

            {ctrl.monthMeasures.length === 0 ? (
              <p className="text-base text-slate-600">{t('a3.measuresEmpty')}</p>
            ) : (
              <>
                {/* Table on md+ and print */}
                <div className="hidden md:block print:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600">
                        <th className="py-2 pr-2 font-semibold">{t('a3.colWhat')}</th>
                        <th className="py-2 px-2 font-semibold">{t('a3.colWho')}</th>
                        <th className="py-2 px-2 font-semibold">{t('a3.colWhen')}</th>
                        <th className="py-2 px-2 font-semibold">{t('a3.colWhere')}</th>
                        <th className="py-2 px-2 text-right font-semibold">{t('a3.colCost')}</th>
                        <th className="py-2 px-2 text-right font-semibold">{t('a3.colExpected')}</th>
                        <th className="py-2 px-2 font-semibold">{t('a3.colStatus')}</th>
                        <th className="py-2 pl-2 text-right no-print" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ctrl.monthMeasures.map((cm) => {
                        const owner = cm.ownerMemberId
                          ? ctrl.memberMap.get(cm.ownerMemberId)?.name
                          : '—';
                        return (
                          <tr key={cm.id}>
                            <td className="py-2.5 pr-2 font-medium text-slate-900">
                              {cm.what}
                            </td>
                            <td className="py-2.5 px-2 text-slate-700 whitespace-nowrap">
                              {owner ?? '—'}
                            </td>
                            <td className="py-2.5 px-2 font-mono-nums text-slate-700 whitespace-nowrap">
                              {formatDateTr(cm.dueDate)}
                            </td>
                            <td className="py-2.5 px-2 text-slate-700">
                              {cm.where || '—'}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono-nums whitespace-nowrap">
                              {formatMoney(cm.costMinor)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono-nums font-semibold text-emerald-800 whitespace-nowrap">
                              {formatMoney(cm.expectedSavingMinor)}
                            </td>
                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <select
                                aria-label={t('a3.colStatus')}
                                value={cm.status}
                                onChange={(e) =>
                                  ctrl.updateMeasureStatus(
                                    cm,
                                    e.target.value as MeasureStatus
                                  )
                                }
                                className="min-h-[38px] px-2 text-sm bg-white border border-slate-300 rounded-lg no-print"
                              >
                                <option value="planned">{t('a3.statusPlanned')}</option>
                                <option value="doing">{t('a3.statusDoing')}</option>
                                <option value="done">{t('a3.statusDone')}</option>
                              </select>
                              <span className="hidden print:inline">
                                {cm.status === 'done'
                                  ? t('a3.statusDone')
                                  : cm.status === 'doing'
                                  ? t('a3.statusDoing')
                                  : t('a3.statusPlanned')}
                              </span>
                            </td>
                            <td className="py-2 pl-2 text-right whitespace-nowrap no-print">
                              <button
                                type="button"
                                aria-label={t('app.edit')}
                                onClick={() => ctrl.openEditMeasure(cm)}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                aria-label={t('app.delete')}
                                onClick={() => ctrl.setPendingDeleteMeasure(cm)}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3 no-print">
                  {ctrl.monthMeasures.map((cm) => {
                    const owner = cm.ownerMemberId
                      ? ctrl.memberMap.get(cm.ownerMemberId)?.name
                      : '—';
                    return (
                      <div
                        key={cm.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                      >
                        <p className="text-base font-bold text-slate-900">{cm.what}</p>
                        <p className="text-sm text-slate-700">
                          {owner ?? '—'} · {formatDateTr(cm.dueDate)}
                          {cm.where ? ` · ${cm.where}` : ''}
                        </p>
                        <div className="flex items-center justify-between text-sm font-mono-nums">
                          <span>
                            {t('a3.colCost')}: {formatMoney(cm.costMinor)}
                          </span>
                          <span className="font-bold text-emerald-800">
                            {t('a3.colExpected')}: {formatMoney(cm.expectedSavingMinor)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                          <select
                            aria-label={t('a3.colStatus')}
                            value={cm.status}
                            onChange={(e) =>
                              ctrl.updateMeasureStatus(
                                cm,
                                e.target.value as MeasureStatus
                              )
                            }
                            className="min-h-[44px] px-2.5 text-sm bg-white border border-slate-300 rounded-xl"
                          >
                            <option value="planned">{t('a3.statusPlanned')}</option>
                            <option value="doing">{t('a3.statusDoing')}</option>
                            <option value="done">{t('a3.statusDone')}</option>
                          </select>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={t('app.edit')}
                              onClick={() => ctrl.openEditMeasure(cm)}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={t('app.delete')}
                              onClick={() => ctrl.setPendingDeleteMeasure(cm)}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Card>

          {/* Box 7: TAKİP (Actuals in RED per A3 convention) */}
          <Card padding="md" className="a3-box space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold tracking-wide text-teal-800">
                {t('a3.box7Title')}
              </h2>
              <span className="text-sm font-medium text-slate-600 font-mono-nums">
                {t('a3.checkDateLabel')}: {ctrl.checkDateFormatted}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div>
                <p className="text-xs font-medium text-slate-600">
                  {t('a3.plannedSavingsLabel')}
                </p>
                <p className="text-xl font-bold font-mono-nums text-slate-900">
                  {formatMoney(ctrl.plannedTotalSavingMinor)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-red-800">
                  {t('a3.actualSavingsLabel')}
                </p>
                <p className="text-xl font-bold font-mono-nums text-red-700">
                  {formatMoney(ctrl.actualTotalSavingMinor)}
                </p>
              </div>
            </div>

            <p className="text-xs font-semibold text-red-700">
              {t('a3.redConventionHint')}
            </p>

            {/* Per-measure actual saving entry (red text!) */}
            {ctrl.monthMeasures.length > 0 ? (
              <div className="space-y-2">
                {ctrl.monthMeasures.map((cm) => (
                  <div
                    key={cm.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0"
                  >
                    <span className="text-sm font-medium text-slate-800">
                      {cm.what}{' '}
                      <span className="text-slate-500 font-mono-nums">
                        ({formatMoney(cm.expectedSavingMinor)})
                      </span>
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        htmlFor={`actual-${cm.id}`}
                        className="text-xs font-semibold text-red-700 whitespace-nowrap"
                      >
                        {t('a3.actualSavingInputLabel')}:
                      </label>
                      <input
                        id={`actual-${cm.id}`}
                        type="number"
                        min="0"
                        step="50"
                        defaultValue={
                          cm.actualSavingMinor !== null
                            ? String(minorToMajorInt(cm.actualSavingMinor))
                            : ''
                        }
                        onBlur={(e) => ctrl.updateMeasureActual(cm, e.target.value)}
                        placeholder="0"
                        className="w-28 min-h-[44px] px-2.5 text-base font-bold font-mono-nums text-red-700 bg-white border border-red-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              <label
                htmlFor="a3-followup"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                {t('a3.followUpNoteLabel')}
              </label>
              <textarea
                id="a3-followup"
                rows={3}
                value={ctrl.followUpNote}
                onChange={(e) => ctrl.setFollowUpNote(e.target.value)}
                onBlur={() =>
                  ctrl.persistNotes(
                    ctrl.topic,
                    ctrl.background,
                    ctrl.whys,
                    ctrl.followUpNote
                  )
                }
                placeholder={t('a3.followUpNotePlaceholder')}
                className="w-full p-3 text-base text-red-800 font-medium bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </Card>
        </div>
      </div>

      {/* Add / Edit Measure Modal */}
      <Modal
        open={ctrl.measureModalOpen}
        title={ctrl.editingMeasureId ? t('a3.editMeasure') : t('a3.addMeasure')}
        onClose={() => ctrl.setMeasureModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => ctrl.setMeasureModalOpen(false)}
            >
              {t('app.cancel')}
            </Button>
            <Button variant="primary" onClick={ctrl.saveMeasureForm}>
              {t('app.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="m-what"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('a3.colWhat')}
            </label>
            <input
              id="m-what"
              type="text"
              value={ctrl.mWhat}
              onChange={(e) => ctrl.setMWhat(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="m-owner"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('a3.colWho')}
              </label>
              <select
                id="m-owner"
                value={ctrl.mOwnerId}
                onChange={(e) => ctrl.setMOwnerId(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
              >
                <option value="">{t('quickAdd.memberNone')}</option>
                {ctrl.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="m-due"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('a3.colWhen')}
              </label>
              <input
                id="m-due"
                type="date"
                value={ctrl.mDueDate}
                onChange={(e) => ctrl.setMDueDate(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="m-where"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('a3.colWhere')}
            </label>
            <input
              id="m-where"
              type="text"
              value={ctrl.mWhere}
              onChange={(e) => ctrl.setMWhere(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="m-cost"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('a3.colCost')} (TL)
              </label>
              <input
                id="m-cost"
                type="number"
                min="0"
                value={ctrl.mCostInput}
                onChange={(e) => ctrl.setMCostInput(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label
                htmlFor="m-expected"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('a3.colExpected')} (TL)
              </label>
              <input
                id="m-expected"
                type="number"
                min="0"
                value={ctrl.mExpectedInput}
                onChange={(e) => ctrl.setMExpectedInput(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label
                htmlFor="m-actual"
                className="block text-sm font-semibold text-red-700 mb-1"
              >
                {t('a3.actualSavingInputLabel')}
              </label>
              <input
                id="m-actual"
                type="number"
                min="0"
                value={ctrl.mActualInput}
                onChange={(e) => ctrl.setMActualInput(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base font-mono-nums text-red-700 font-bold bg-white border border-red-300 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="m-status"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('a3.colStatus')}
            </label>
            <select
              id="m-status"
              value={ctrl.mStatus}
              onChange={(e) => ctrl.setMStatus(e.target.value as MeasureStatus)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
            >
              <option value="planned">{t('a3.statusPlanned')}</option>
              <option value="doing">{t('a3.statusDoing')}</option>
              <option value="done">{t('a3.statusDone')}</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Delete Measure Confirmation Modal */}
      <Modal
        open={Boolean(ctrl.pendingDeleteMeasure)}
        title={t('a3.deleteMeasureTitle')}
        onClose={() => ctrl.setPendingDeleteMeasure(null)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => ctrl.setPendingDeleteMeasure(null)}
            >
              {t('app.cancel')}
            </Button>
            <Button variant="danger" onClick={ctrl.confirmDeleteMeasure}>
              {t('app.delete')}
            </Button>
          </>
        }
      >
        {ctrl.pendingDeleteMeasure ? (
          <p className="text-base text-slate-700">
            {t('a3.deleteMeasureBody', { what: ctrl.pendingDeleteMeasure.what })}
          </p>
        ) : null}
      </Modal>
    </div>
  );
};
