import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { formatMoney } from '../../core/money';
import { Category } from '../../core/types';
import { t } from '../../i18n/t';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Modal } from '../../shared/ui/Modal';
import { EMOJI_PRESETS, useBudgetController } from './useBudgetController';

export const BudgetView: React.FC = () => {
  const ctrl = useBudgetController();

  const renderSection = (title: string, items: Category[], showLimit: boolean) => (
    <Card padding="lg">
      <h2 className="text-lg font-bold text-slate-900 mb-4">{title}</h2>
      <div className="divide-y divide-slate-100">
        {items.map((cat) => (
          <div
            key={cat.id}
            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl shrink-0" aria-hidden="true">
                {cat.emoji}
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-900 truncate">
                  {cat.name}
                </p>
                <p className="text-sm text-slate-600">
                  {showLimit
                    ? `${cat.kind === 'fixed' ? t('budget.kindFixed') : t('budget.kindVariable')} · ${formatMoney(cat.monthlyLimitMinor)}`
                    : t('budget.noLimit')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label={t('app.edit')}
                onClick={() => ctrl.openEditCategory(cat)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={t('app.delete')}
                onClick={() => ctrl.setPendingDeleteCat(cat)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('budget.title')}</h1>
          <p className="text-base text-slate-600">{t('budget.subtitle')}</p>
        </div>
        <Button variant="primary" onClick={ctrl.openNewCategory}>
          <Plus className="w-5 h-5" />
          {t('budget.addCategory')}
        </Button>
      </div>

      {/* Total Budget & Monthly Savings Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="lg">
          <p className="text-sm font-medium text-slate-600">
            {t('budget.totalBudgetLabel')}
          </p>
          <p className="text-3xl font-bold font-mono-nums text-slate-900 mt-1">
            {formatMoney(ctrl.totalBudgetMinor)}
          </p>
          <p className="text-sm text-slate-600 mt-1">{t('budget.totalBudgetHint')}</p>
        </Card>

        <Card padding="lg">
          <label
            htmlFor="budget-savings-goal"
            className="block text-sm font-semibold text-slate-700 mb-2"
          >
            {t('budget.savingsGoalLabel')}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="budget-savings-goal"
              type="number"
              min="0"
              step="100"
              value={ctrl.savingsGoalInput}
              onChange={(e) => ctrl.setSavingsGoalInput(e.target.value)}
              className="flex-1 min-h-[44px] px-3 text-lg font-bold font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            <Button variant="primary" onClick={ctrl.saveSavingsGoal}>
              {t('app.save')}
            </Button>
          </div>
        </Card>
      </div>

      {/* Category Groups */}
      {renderSection(t('budget.variableSection'), ctrl.variableExpenses, true)}
      {renderSection(t('budget.fixedSection'), ctrl.fixedExpenses, true)}
      {renderSection(t('budget.incomeSection'), ctrl.incomeCategories, false)}

      {/* Add / Edit Category Modal */}
      <Modal
        open={ctrl.modalOpen}
        title={ctrl.editingId ? t('budget.editCategory') : t('budget.addCategory')}
        onClose={() => ctrl.setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => ctrl.setModalOpen(false)}>
              {t('app.cancel')}
            </Button>
            <Button variant="primary" onClick={ctrl.saveCategory}>
              {t('app.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="cat-name"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('budget.categoryName')}
            </label>
            <input
              id="cat-name"
              type="text"
              value={ctrl.name}
              onChange={(e) => ctrl.setName(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              {t('budget.categoryEmoji')}
            </span>
            <div className="grid grid-cols-8 gap-1.5">
              {EMOJI_PRESETS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => ctrl.setEmoji(em)}
                  className={`min-h-[44px] rounded-xl text-xl flex items-center justify-center border cursor-pointer ${
                    ctrl.emoji === em
                      ? 'bg-teal-50 border-teal-700'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cat-dir"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('budget.categoryDirection')}
              </label>
              <select
                id="cat-dir"
                value={ctrl.direction}
                onChange={(e) =>
                  ctrl.setDirection(e.target.value as 'expense' | 'income')
                }
                className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
              >
                <option value="expense">{t('quickAdd.directionExpense')}</option>
                <option value="income">{t('quickAdd.directionIncome')}</option>
              </select>
            </div>

            {ctrl.direction === 'expense' ? (
              <div>
                <label
                  htmlFor="cat-kind"
                  className="block text-sm font-semibold text-slate-800 mb-1"
                >
                  {t('budget.categoryKind')}
                </label>
                <select
                  id="cat-kind"
                  value={ctrl.kind}
                  onChange={(e) =>
                    ctrl.setKind(e.target.value as 'fixed' | 'variable')
                  }
                  className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
                >
                  <option value="variable">{t('budget.kindVariable')}</option>
                  <option value="fixed">{t('budget.kindFixed')}</option>
                </select>
              </div>
            ) : null}
          </div>

          {ctrl.direction === 'expense' ? (
            <div>
              <label
                htmlFor="cat-limit"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {t('budget.categoryLimit')}
              </label>
              <input
                id="cat-limit"
                type="number"
                min="0"
                step="50"
                value={ctrl.limitInput}
                onChange={(e) => ctrl.setLimitInput(e.target.value)}
                className="w-full min-h-[44px] px-3 text-base font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl"
              />
            </div>
          ) : null}

          {ctrl.formError ? (
            <p role="alert" className="text-base font-semibold text-red-700">
              {ctrl.formError}
            </p>
          ) : null}
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(ctrl.pendingDeleteCat)}
        title={t('budget.deleteCategoryTitle')}
        onClose={() => ctrl.setPendingDeleteCat(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => ctrl.setPendingDeleteCat(null)}>
              {t('app.cancel')}
            </Button>
            {ctrl.txCountForPendingDelete === 0 ? (
              <Button variant="danger" onClick={ctrl.confirmDeleteCategory}>
                {t('app.delete')}
              </Button>
            ) : null}
          </>
        }
      >
        {ctrl.pendingDeleteCat ? (
          <p className="text-base text-slate-700 leading-relaxed">
            {ctrl.txCountForPendingDelete > 0
              ? t('budget.deleteCategoryBlocked', {
                  count: ctrl.txCountForPendingDelete,
                })
              : t('budget.deleteCategoryBody', {
                  name: ctrl.pendingDeleteCat.name,
                })}
          </p>
        ) : null}
      </Modal>
    </div>
  );
};
