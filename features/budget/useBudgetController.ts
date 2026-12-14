import { useEffect, useMemo, useState } from 'react';
import { minorToMajorInt, parseTryToMinor } from '../../core/money';
import { Category, CategoryKind, Direction } from '../../core/types';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';

export const EMOJI_PRESETS = [
  '🛒', '🏠', '💡', '🏦', '🚗', '🍽️', '☕', '📺', '👕', '💊', '📚', '📦', '💼', '🎁', '🐾', '✈️',
];

export function useBudgetController() {
  const {
    data,
    summary,
    upsertCategory,
    deleteCategory,
    updateHousehold,
    showToast,
  } = useBudget();

  const [savingsGoalInput, setSavingsGoalInput] = useState(
    String(minorToMajorInt(data.household.monthlySavingsGoalMinor))
  );

  useEffect(() => {
    setSavingsGoalInput(String(minorToMajorInt(data.household.monthlySavingsGoalMinor)));
  }, [data.household.monthlySavingsGoalMinor]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🛒');
  const [direction, setDirection] = useState<Direction>('expense');
  const [kind, setKind] = useState<CategoryKind>('variable');
  const [limitInput, setLimitInput] = useState('2000');
  const [formError, setFormError] = useState<string | null>(null);

  const [pendingDeleteCat, setPendingDeleteCat] = useState<Category | null>(null);

  const fixedExpenses = useMemo(
    () =>
      data.categories.filter(
        (c) => c.direction === 'expense' && c.kind === 'fixed'
      ),
    [data.categories]
  );

  const variableExpenses = useMemo(
    () =>
      data.categories.filter(
        (c) => c.direction === 'expense' && c.kind === 'variable'
      ),
    [data.categories]
  );

  const incomeCategories = useMemo(
    () => data.categories.filter((c) => c.direction === 'income'),
    [data.categories]
  );

  const txCountForPendingDelete = useMemo(() => {
    if (!pendingDeleteCat) {
      return 0;
    }
    return data.transactions.filter((tx) => tx.categoryId === pendingDeleteCat.id).length;
  }, [pendingDeleteCat, data.transactions]);

  const saveSavingsGoal = () => {
    const minor = parseTryToMinor(savingsGoalInput);
    if (minor === null) {
      return;
    }
    updateHousehold(data.household.name, minor);
    showToast(t('budget.savingsGoalSaved'));
  };

  const openNewCategory = () => {
    setEditingId(null);
    setName('');
    setEmoji('🛒');
    setDirection('expense');
    setKind('variable');
    setLimitInput('2000');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setEmoji(cat.emoji);
    setDirection(cat.direction);
    setKind(cat.kind);
    setLimitInput(String(minorToMajorInt(cat.monthlyLimitMinor)));
    setFormError(null);
    setModalOpen(true);
  };

  const saveCategory = () => {
    if (!name.trim()) {
      setFormError(t('budget.validationName'));
      return;
    }
    const limitMinor =
      direction === 'income' ? 0 : parseTryToMinor(limitInput) ?? 0;

    upsertCategory({
      id: editingId ?? undefined,
      name: name.trim(),
      emoji: emoji.trim() || '📦',
      direction,
      kind: direction === 'income' ? 'fixed' : kind,
      monthlyLimitMinor: limitMinor,
    });
    setModalOpen(false);
    showToast(t('budget.categorySavedToast'));
  };

  const confirmDeleteCategory = () => {
    if (!pendingDeleteCat) {
      return;
    }
    const ok = deleteCategory(pendingDeleteCat.id);
    if (ok) {
      showToast(t('budget.categoryDeletedToast'));
      setPendingDeleteCat(null);
    }
  };

  return {
    totalBudgetMinor: summary.budgetMinor,
    savingsGoalInput,
    setSavingsGoalInput,
    saveSavingsGoal,
    fixedExpenses,
    variableExpenses,
    incomeCategories,
    modalOpen,
    setModalOpen,
    editingId,
    name,
    setName,
    emoji,
    setEmoji,
    direction,
    setDirection,
    kind,
    setKind,
    limitInput,
    setLimitInput,
    formError,
    openNewCategory,
    openEditCategory,
    saveCategory,
    pendingDeleteCat,
    setPendingDeleteCat,
    txCountForPendingDelete,
    confirmDeleteCategory,
  };
}
