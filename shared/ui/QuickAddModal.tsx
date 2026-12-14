import React, { useEffect, useState } from 'react';
import { minorToMajorInt, parseTryToMinor } from '../../core/money';
import { Direction, Transaction } from '../../core/types';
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

  const [direction, setDirection] = useState<Direction>('expense');
  const [amountText, setAmountText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(effectiveToday);
  const [memberId, setMemberId] = useState<string>(lastMemberId ?? '');
  const [isRecurring, setIsRecurring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCategories = data.categories.filter((c) => c.direction === direction);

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
      setError(null);
    } else {
      setDirection('expense');
      setAmountText('');
      const firstVar = data.categories.find(
        (c) => c.direction === 'expense' && c.kind === 'variable'
      );
      const firstExp = data.categories.find((c) => c.direction === 'expense');
      setCategoryId(firstVar?.id ?? firstExp?.id ?? '');
      setDescription('');
      setDate(effectiveToday);
      setMemberId(lastMemberId ?? data.members[0]?.id ?? '');
      setIsRecurring(false);
      setError(null);
    }
  }, [open, editingTx, data.categories, data.members, effectiveToday, lastMemberId]);

  const handleDirectionChange = (nextDir: Direction) => {
    setDirection(nextDir);
    const matching = data.categories.filter((c) => c.direction === nextDir);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id ?? '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountMinor = parseTryToMinor(amountText);
    if (amountMinor === null || amountMinor <= 0) {
      setError(t('quickAdd.validationAmount'));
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
    } else {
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
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editingTx ? t('quickAdd.editTitle') : t('quickAdd.title')}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Direction Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => handleDirectionChange('expense')}
            className={`min-h-[44px] rounded-lg text-base font-semibold transition-colors cursor-pointer ${
              direction === 'expense'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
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
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('quickAdd.directionIncome')}
          </button>
        </div>

        {/* Step 1: Amount */}
        <div>
          <label
            htmlFor="quick-amount"
            className="block text-base font-semibold text-slate-800 mb-1.5"
          >
            {t('quickAdd.amountLabel')}
          </label>
          <input
            id="quick-amount"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            autoFocus
            value={amountText}
            onChange={(e) => {
              setAmountText(e.target.value);
              setError(null);
            }}
            placeholder={t('quickAdd.amountPlaceholder')}
            className="w-full min-h-[52px] px-4 text-2xl font-bold font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
          />
        </div>

        {/* Step 2: Category Chips */}
        <div>
          <span className="block text-base font-semibold text-slate-800 mb-2">
            {t('quickAdd.categoryLabel')}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {filteredCategories.map((cat) => {
              const selected = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryId(cat.id);
                    setError(null);
                  }}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                    selected
                      ? 'bg-teal-50 border-teal-700 text-teal-950 font-bold'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span className="text-lg shrink-0" aria-hidden="true">
                    {cat.emoji}
                  </span>
                  <span className="text-sm sm:text-base truncate">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          <div>
            <label
              htmlFor="quick-desc"
              className="block text-sm font-semibold text-slate-700 mb-1"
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
              className="block text-sm font-semibold text-slate-700 mb-1"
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
              className="block text-sm font-semibold text-slate-700 mb-1"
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
              <span className="text-base text-slate-800 font-medium">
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

        {/* Step 3: Save */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            {t('app.cancel')}
          </Button>
          <Button type="submit" variant="primary">
            {editingTx
              ? t('quickAdd.updateAction')
              : direction === 'income'
              ? t('quickAdd.saveIncome')
              : t('quickAdd.saveExpense')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
