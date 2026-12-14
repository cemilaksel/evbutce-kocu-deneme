import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { getCategoryUsageCountsLast30Days } from '../../core/engine/summary';
import { minorToMajorInt, parseTryToMinor } from '../../core/money';
import { Category, Direction, Transaction } from '../../core/types';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';
import { Button } from './Button';
import { Modal } from './Modal';

export interface QuickAddModalProps {
  open: boolean;
  editingTx?: Transaction | null;
  onClose: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  open,
  editingTx = null,
  onClose,
}) => {
  const {
    data,
    effectiveToday,
    lastMemberId,
    addTransaction,
    updateTransaction,
    showToast,
  } = useBudget();

  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const [direction, setDirection] = useState<Direction>('expense');
  const [amountText, setAmountText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(effectiveToday);
  const [memberId, setMemberId] = useState<string>(lastMemberId ?? '');
  const [isRecurring, setIsRecurring] = useState(false);
  const [fixedExpanded, setFixedExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usageCounts = useMemo(
    () => getCategoryUsageCountsLast30Days(data, effectiveToday),
    [data, effectiveToday]
  );

  const variableExpenseCategories = useMemo(() => {
    return data.categories
      .filter((c) => c.direction === 'expense' && c.kind === 'variable')
      .map((c, index) => ({ cat: c, index, count: usageCounts.get(c.id) ?? 0 }))
      .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.index - b.index))
      .map((item) => item.cat);
  }, [data.categories, usageCounts]);

  const fixedExpenseCategories = useMemo(
    () =>
      data.categories.filter(
        (c) => c.direction === 'expense' && c.kind === 'fixed'
      ),
    [data.categories]
  );

  const incomeCategories = useMemo(
    () => data.categories.filter((c) => c.direction === 'income'),
    [data.categories]
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    if (editingTx) {
      setDirection(editingTx.direction);
      setAmountText(String(minorToMajorInt(editingTx.amountMinor)));
      setCategoryId(editingTx.categoryId);
      setDescription(editingTx.description);
      setDate(editingTx.date);
      setMemberId(editingTx.memberId ?? '');
      setIsRecurring(editingTx.isRecurring);
      const editedCat = data.categories.find((c) => c.id === editingTx.categoryId);
      setFixedExpanded(editedCat?.direction === 'expense' && editedCat?.kind === 'fixed');
      setError(null);
    } else {
      setDirection('expense');
      setAmountText('');
      setCategoryId(
        variableExpenseCategories[0]?.id ?? fixedExpenseCategories[0]?.id ?? ''
      );
      setDescription('');
      setDate(effectiveToday);
      setMemberId(lastMemberId ?? data.members[0]?.id ?? '');
      setIsRecurring(false);
      setFixedExpanded(false);
      setError(null);
    }
    window.setTimeout(() => {
      amountInputRef.current?.focus();
    }, 30);
  }, [
    open,
    editingTx,
    data.categories,
    data.members,
    variableExpenseCategories,
    fixedExpenseCategories,
    effectiveToday,
    lastMemberId,
  ]);

  const handleDirectionChange = (nextDir: Direction) => {
    setDirection(nextDir);
    if (nextDir === 'income') {
      if (!incomeCategories.some((c) => c.id === categoryId)) {
        setCategoryId(incomeCategories[0]?.id ?? '');
      }
    } else {
      const expenseIds = new Set([
        ...variableExpenseCategories.map((c) => c.id),
        ...fixedExpenseCategories.map((c) => c.id),
      ]);
      if (!expenseIds.has(categoryId)) {
        setCategoryId(
          variableExpenseCategories[0]?.id ?? fixedExpenseCategories[0]?.id ?? ''
        );
      }
    }
  };

  const commitRecord = (keepOpenForNew: boolean) => {
    const amountMinor = parseTryToMinor(amountText);
    if (amountMinor === null || amountMinor <= 0) {
      setError(t('quickAdd.validationAmount'));
      amountInputRef.current?.focus();
      return;
    }
    if (!categoryId) {
      setError(t('quickAdd.validationCategory'));
      return;
    }

    if (editingTx) {
      updateTransaction({
        ...editingTx,
        date,
        amountMinor,
        direction,
        categoryId,
        memberId: memberId || null,
        description: description.trim(),
        isRecurring,
      });
      showToast(t('quickAdd.updatedToast'));
      onClose();
      return;
    }

    addTransaction({
      date,
      amountMinor,
      direction,
      categoryId,
      memberId: memberId || null,
      description: description.trim(),
      isRecurring,
    });
    showToast(t('quickAdd.savedToast'));

    if (keepOpenForNew) {
      // Preserve date & member; clear amount, description, recurring; refocus amount
      setAmountText('');
      setDescription('');
      setIsRecurring(false);
      setError(null);
      window.setTimeout(() => {
        amountInputRef.current?.focus();
      }, 20);
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitRecord(false);
  };

  const renderCategoryChip = (cat: Category) => {
    const selected = cat.id === categoryId;
    return (
      <button
        key={cat.id}
        type="button"
        onClick={() => {
          setCategoryId(cat.id);
          setError(null);
        }}
        className={`min-h-[52px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
          selected
            ? 'bg-teal-50 border-teal-700 text-teal-950 font-bold'
            : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50 font-medium'
        }`}
      >
        <span className="text-lg shrink-0" aria-hidden="true">
          {cat.emoji}
        </span>
        <span className="text-sm sm:text-base leading-snug break-words">
          {cat.name}
        </span>
      </button>
    );
  };

  return (
    <Modal
      open={open}
      title={editingTx ? t('quickAdd.editTitle') : t('quickAdd.title')}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            {t('app.cancel')}
          </Button>
          {!editingTx ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => commitRecord(true)}
            >
              {t('quickAdd.saveAndNew')}
            </Button>
          ) : null}
          <Button type="submit" form="quick-add-form" variant="primary">
            {editingTx ? t('quickAdd.updateAction') : t('quickAdd.saveAction')}
          </Button>
        </div>
      }
    >
      <form
        id="quick-add-form"
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !editingTx) {
            e.preventDefault();
            commitRecord(true);
          }
        }}
        className="space-y-5"
      >
        {/* Direction Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => handleDirectionChange('expense')}
            className={`min-h-[44px] rounded-lg text-base font-semibold transition-colors cursor-pointer ${
              direction === 'expense'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {t('quickAdd.directionExpense')}
          </button>
          <button
            type="button"
            onClick={() => handleDirectionChange('income')}
            className={`min-h-[44px] rounded-lg text-base font-semibold transition-colors cursor-pointer ${
              direction === 'income'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {t('quickAdd.directionIncome')}
          </button>
        </div>

        {/* Step 1: Amount (no spin arrows, auto-focused) */}
        <div>
          <label
            htmlFor="quick-amount"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            {t('quickAdd.amountLabel')}
          </label>
          <input
            ref={amountInputRef}
            id="quick-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amountText}
            onChange={(e) => {
              const filtered = e.target.value.replace(/[^0-9.,]/g, '');
              setAmountText(filtered);
              setError(null);
            }}
            placeholder={t('quickAdd.amountPlaceholder')}
            className="no-spinner w-full min-h-[54px] px-4 text-2xl font-bold tabular-nums text-slate-900 bg-white border border-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
          />
        </div>

        {/* Step 2: Categories */}
        <div className="space-y-3">
          <span className="block text-base font-semibold text-slate-900">
            {t('quickAdd.categoryLabel')}
          </span>

          {direction === 'expense' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {variableExpenseCategories.map(renderCategoryChip)}
              </div>

              {fixedExpenseCategories.length > 0 ? (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setFixedExpanded((v) => !v)}
                    aria-expanded={fixedExpanded}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-base font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>
                      {t('quickAdd.fixedPaymentsGroup')} ({fixedExpenseCategories.length})
                    </span>
                    {fixedExpanded ? (
                      <ChevronDown className="w-5 h-5 text-slate-700 shrink-0" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-700 shrink-0" />
                    )}
                  </button>
                  {fixedExpanded ? (
                    <div className="p-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2 bg-white border-t border-slate-200">
                      {fixedExpenseCategories.map(renderCategoryChip)}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {incomeCategories.map(renderCategoryChip)}
            </div>
          )}
        </div>

        {/* Optional Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          <div>
            <label
              htmlFor="quick-desc"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('quickAdd.descriptionLabel')}
            </label>
            <input
              id="quick-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('quickAdd.descriptionPlaceholder')}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="quick-date"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('quickAdd.dateLabel')}
            </label>
            <input
              id="quick-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="quick-member"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('quickAdd.memberLabel')}
            </label>
            <select
              id="quick-member"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="">{t('quickAdd.memberNone')}</option>
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-3 min-h-[44px] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-5 h-5 rounded accent-teal-700"
              />
              <span className="text-base text-slate-900 font-medium">
                {t('quickAdd.recurringLabel')}
              </span>
            </label>
          </div>
        </div>

        {error ? (
          <p role="alert" className="text-base font-semibold text-red-700">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
};
