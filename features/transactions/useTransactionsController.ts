import { useMemo, useState } from 'react';
import { formatMonthTr } from '../../core/dates';
import { Transaction } from '../../core/types';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';

export type TransactionSortKey = 'date' | 'category' | 'member' | 'amount';
export type SortDirection = 'asc' | 'desc';

export function useTransactionsController() {
  const { data, selectedMonth, deleteTransaction, showToast } = useBudget();

  const [monthScope, setMonthScope] = useState<'current' | 'all'>('current');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortKey, setSortKey] = useState<TransactionSortKey>('date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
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

  const toggleSort = (key: TransactionSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'date' || key === 'amount' ? 'desc' : 'asc');
    }
  };

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.toLocaleLowerCase('tr-TR').trim();
    const list = data.transactions.filter((tx) => {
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
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') {
        cmp = a.date.localeCompare(b.date);
        if (cmp === 0) {
          cmp = a.createdAt.localeCompare(b.createdAt);
        }
      } else if (sortKey === 'category') {
        const catA = categoryMap.get(a.categoryId)?.name ?? '';
        const catB = categoryMap.get(b.categoryId)?.name ?? '';
        cmp = catA.localeCompare(catB, 'tr-TR');
      } else if (sortKey === 'member') {
        const memA = a.memberId ? memberMap.get(a.memberId)?.name ?? '' : '';
        const memB = b.memberId ? memberMap.get(b.memberId)?.name ?? '' : '';
        cmp = memA.localeCompare(memB, 'tr-TR');
      } else if (sortKey === 'amount') {
        const signedA = a.direction === 'income' ? a.amountMinor : -a.amountMinor;
        const signedB = b.direction === 'income' ? b.amountMinor : -b.amountMinor;
        cmp = signedA - signedB;
      }
      return cmp * dir;
    });
  }, [
    data.transactions,
    monthScope,
    selectedMonth,
    categoryFilter,
    searchQuery,
    categoryMap,
    memberMap,
    sortKey,
    sortDir,
  ]);

  const totals = useMemo(() => {
    let totalIncomeMinor = 0;
    let totalExpenseMinor = 0;
    for (const tx of filteredTransactions) {
      if (tx.direction === 'income') {
        totalIncomeMinor += tx.amountMinor;
      } else {
        totalExpenseMinor += tx.amountMinor;
      }
    }
    return {
      totalIncomeMinor,
      totalExpenseMinor,
      netMinor: totalIncomeMinor - totalExpenseMinor,
    };
  }, [filteredTransactions]);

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
    sortKey,
    sortDir,
    toggleSort,
    filteredTransactions,
    totals,
    editingTx,
    setEditingTx,
    isAddOpen,
    setIsAddOpen,
    pendingDeleteTx,
    setPendingDeleteTx,
    confirmDelete,
  };
}
