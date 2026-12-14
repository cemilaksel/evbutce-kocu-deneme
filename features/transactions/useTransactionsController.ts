import { useMemo, useState } from 'react';
import { formatMonthTr } from '../../core/dates';
import { Transaction } from '../../core/types';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';

export function useTransactionsController() {
  const { data, selectedMonth, deleteTransaction, showToast } = useBudget();

  const [monthScope, setMonthScope] = useState<'current' | 'all'>('current');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);

  const categoryMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c])),
    [data.categories]
  );

  const memberMap = useMemo(
    () => new Map(data.members.map((m) => [m.id, m])),
    [data.members]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.toLocaleLowerCase('tr-TR').trim();
    return data.transactions
      .filter((tx) => {
        if (monthScope === 'current' && !tx.date.startsWith(selectedMonth)) {
          return false;
        }
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) {
          return false;
        }
        if (q) {
          const catName = (categoryMap.get(tx.categoryId)?.name ?? '').toLocaleLowerCase('tr-TR');
          const desc = tx.description.toLocaleLowerCase('tr-TR');
          const memberName = tx.memberId
            ? (memberMap.get(tx.memberId)?.name ?? '').toLocaleLowerCase('tr-TR')
            : '';
          if (!desc.includes(q) && !catName.includes(q) && !memberName.includes(q)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (b.date !== a.date) {
          return b.date.localeCompare(a.date);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [data.transactions, monthScope, selectedMonth, categoryFilter, searchQuery, categoryMap, memberMap]);

  const confirmDelete = () => {
    if (!pendingDeleteTx) {
      return;
    }
    deleteTransaction(pendingDeleteTx.id);
    setPendingDeleteTx(null);
    showToast(t('transactions.deletedToast'));
  };

  return {
    selectedMonthLabel: formatMonthTr(selectedMonth),
    categories: data.categories,
    categoryMap,
    memberMap,
    monthScope,
    setMonthScope,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    filteredTransactions,
    editingTx,
    setEditingTx,
    isAddOpen,
    setIsAddOpen,
    pendingDeleteTx,
    setPendingDeleteTx,
    confirmDelete,
  };
}
