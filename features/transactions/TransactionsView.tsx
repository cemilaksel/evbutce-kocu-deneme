import React from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Repeat,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { formatDateTr } from '../../core/dates';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Modal } from '../../shared/ui/Modal';
import { QuickAddModal } from '../../shared/ui/QuickAddModal';
import {
  TransactionSortKey,
  useTransactionsController,
} from './useTransactionsController';

export const TransactionsView: React.FC = () => {
  const ctrl = useTransactionsController();

  const pendingCat = ctrl.pendingDeleteTx
    ? ctrl.categoryMap.get(ctrl.pendingDeleteTx.categoryId)
    : null;

  const renderSortHeader = (
    key: TransactionSortKey,
    label: string,
    alignRight = false
  ) => {
    const active = ctrl.sortKey === key;
    const SortIcon = !active
      ? ArrowUpDown
      : ctrl.sortDir === 'asc'
      ? ArrowUp
      : ArrowDown;
    return (
      <th
        aria-sort={
          active
            ? ctrl.sortDir === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none'
        }
        className={`py-2 px-4 ${alignRight ? 'text-right' : 'text-left'}`}
      >
        <button
          type="button"
          onClick={() => ctrl.toggleSort(key)}
          className={`inline-flex items-center gap-1.5 min-h-[44px] font-bold text-sm cursor-pointer whitespace-nowrap ${
            active ? 'text-teal-800' : 'text-slate-800 hover:text-slate-950'
          }`}
        >
          <span>{label}</span>
          <SortIcon className="w-4 h-4 shrink-0" />
        </button>
      </th>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t('transactions.title')}
          </h1>
          <p className="text-base text-slate-700">{t('transactions.subtitle')}</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            ctrl.setEditingTx(null);
            ctrl.setIsAddOpen(true);
          }}
        >
          <Plus className="w-5 h-5" />
          {t('transactions.addButton')}
        </Button>
      </div>

      {/* Single-Row Desktop Filter Bar */}
      <Card padding="sm">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Month Scope */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl lg:shrink-0">
            <button
              type="button"
              onClick={() => ctrl.setMonthScope('current')}
              className={`min-h-[44px] px-3 text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                ctrl.monthScope === 'current'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t('transactions.filterMonthCurrent', {
                month: ctrl.selectedMonthLabel,
              })}
            </button>
            <button
              type="button"
              onClick={() => ctrl.setMonthScope('all')}
              className={`min-h-[44px] px-3 text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                ctrl.monthScope === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t('transactions.filterMonthAll')}
            </button>
          </div>

          {/* Category Filter */}
          <select
            aria-label={t('transactions.colCategory')}
            value={ctrl.categoryFilter}
            onChange={(e) => ctrl.setCategoryFilter(e.target.value)}
            className="w-full lg:w-56 min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
          >
            <option value="all">{t('transactions.filterCategoryAll')}</option>
            {ctrl.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.emoji} {cat.name}
              </option>
            ))}
          </select>

          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-5 h-5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={ctrl.searchQuery}
              onChange={(e) => ctrl.setSearchQuery(e.target.value)}
              placeholder={t('transactions.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <span className="text-sm font-semibold text-slate-700 whitespace-nowrap lg:shrink-0">
            {t('transactions.summaryCount', {
              count: ctrl.filteredTransactions.length,
            })}
          </span>
        </div>
      </Card>

      {/* List */}
      {ctrl.filteredTransactions.length === 0 ? (
        <Card padding="lg" className="text-center text-slate-700 text-base">
          {t('transactions.empty')}
        </Card>
      ) : (
        <>
          {/* Desktop / Tablet Real Sortable Table with Sticky Header & Total Footer */}
          <Card padding="none" className="hidden md:block overflow-hidden">
            <div className="max-h-[64vh] overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-[inset_0_-1px_0_#cbd5e1]">
                  <tr>
                    {renderSortHeader('date', t('transactions.colDate'))}
                    {renderSortHeader('category', t('transactions.colCategory'))}
                    <th className="py-3 px-4 text-sm font-bold text-slate-800">
                      {t('transactions.colDescription')}
                    </th>
                    {renderSortHeader('member', t('transactions.colMember'))}
                    {renderSortHeader('amount', t('transactions.colAmount'), true)}
                    <th className="py-3 px-4 text-right text-sm font-bold text-slate-800 w-28">
                      {t('transactions.colActions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-base">
                  {ctrl.filteredTransactions.map((tx) => {
                    const cat = ctrl.categoryMap.get(tx.categoryId);
                    const member = tx.memberId ? ctrl.memberMap.get(tx.memberId) : null;
                    return (
                      <tr key={tx.id} className="group hover:bg-slate-50">
                        <td className="py-3 px-4 whitespace-nowrap tabular-nums text-slate-800">
                          {formatDateTr(tx.date)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold text-slate-900">
                          <span className="mr-1.5" aria-hidden="true">
                            {cat?.emoji ?? '📦'}
                          </span>
                          {cat?.name ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-800">
                          <span>{tx.description || '—'}</span>
                          {tx.isRecurring ? (
                            <span className="ml-2 inline-flex items-center gap-1 text-sm text-teal-800 font-semibold">
                              <Repeat className="w-3.5 h-3.5" />
                              {t('transactions.recurringTag')}
                            </span>
                          ) : null}
                        </td>
                        <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                          {member?.name ?? '—'}
                        </td>
                        <td
                          className={`py-3 px-4 text-right whitespace-nowrap font-bold tabular-nums ${
                            tx.direction === 'income' ? 'text-emerald-800' : 'text-slate-900'
                          }`}
                        >
                          {tx.direction === 'income' ? '+' : '−'}
                          {formatMoney(tx.amountMinor)}
                        </td>
                        <td className="py-1.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              aria-label={t('app.edit')}
                              onClick={() => {
                                ctrl.setEditingTx(tx);
                                ctrl.setIsAddOpen(true);
                              }}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200 hover:text-slate-950 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={t('app.delete')}
                              onClick={() => ctrl.setPendingDeleteTx(tx)}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="sticky bottom-0 z-10 bg-slate-100 border-t-2 border-slate-300">
                  <tr>
                    <td colSpan={4} className="py-3.5 px-4 text-base font-bold text-slate-900">
                      {t('transactions.totalRowLabel')} ·{' '}
                      <span className="font-semibold text-emerald-800 tabular-nums">
                        {t('transactions.totalIncomeLabel')}: +{formatMoney(ctrl.totals.totalIncomeMinor)}
                      </span>{' '}
                      ·{' '}
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {t('transactions.totalExpenseLabel')}: −{formatMoney(ctrl.totals.totalExpenseMinor)}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right whitespace-nowrap text-base font-bold tabular-nums ${
                        ctrl.totals.netMinor >= 0 ? 'text-emerald-800' : 'text-red-700'
                      }`}
                    >
                      {ctrl.totals.netMinor >= 0 ? '+' : ''}
                      {formatMoney(ctrl.totals.netMinor)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {ctrl.filteredTransactions.map((tx) => {
              const cat = ctrl.categoryMap.get(tx.categoryId);
              const member = tx.memberId ? ctrl.memberMap.get(tx.memberId) : null;
              return (
                <Card key={tx.id} padding="sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-base font-bold text-slate-900">
                        <span className="mr-1.5" aria-hidden="true">
                          {cat?.emoji ?? '📦'}
                        </span>
                        {cat?.name ?? '—'}
                      </p>
                      {tx.description ? (
                        <p className="text-base text-slate-800 mt-0.5 break-words">
                          {tx.description}
                        </p>
                      ) : null}
                      <p className="text-sm text-slate-700 mt-1">
                        {formatDateTr(tx.date)}
                        {member ? ` · ${member.name}` : ''}
                        {tx.isRecurring ? ` · ${t('transactions.recurringTag')}` : ''}
                      </p>
                    </div>
                    <p
                      className={`text-lg font-bold tabular-nums shrink-0 ${
                        tx.direction === 'income' ? 'text-emerald-800' : 'text-slate-900'
                      }`}
                    >
                      {tx.direction === 'income' ? '+' : '−'}
                      {formatMoney(tx.amountMinor)}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-200">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        ctrl.setEditingTx(tx);
                        ctrl.setIsAddOpen(true);
                      }}
                    >
                      <Pencil className="w-4 h-4" />
                      {t('app.edit')}
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() => ctrl.setPendingDeleteTx(tx)}
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('app.delete')}
                    </Button>
                  </div>
                </Card>
              );
            })}

            {/* Mobile Filtered Totals Summary */}
            <Card padding="sm" className="bg-slate-100 border-slate-300">
              <div className="flex items-center justify-between text-base font-bold text-slate-900 tabular-nums">
                <span>{t('transactions.totalRowLabel')}</span>
                <span className={ctrl.totals.netMinor >= 0 ? 'text-emerald-800' : 'text-red-700'}>
                  {ctrl.totals.netMinor >= 0 ? '+' : ''}
                  {formatMoney(ctrl.totals.netMinor)}
                </span>
              </div>
              <p className="text-sm text-slate-700 mt-1 tabular-nums">
                {t('transactions.totalIncomeLabel')}: +{formatMoney(ctrl.totals.totalIncomeMinor)} ·{' '}
                {t('transactions.totalExpenseLabel')}: −{formatMoney(ctrl.totals.totalExpenseMinor)}
              </p>
            </Card>
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      <QuickAddModal
        open={ctrl.isAddOpen}
        editingTx={ctrl.editingTx}
        onClose={() => {
          ctrl.setIsAddOpen(false);
          ctrl.setEditingTx(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(ctrl.pendingDeleteTx)}
        title={t('transactions.deleteModalTitle')}
        onClose={() => ctrl.setPendingDeleteTx(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => ctrl.setPendingDeleteTx(null)}>
              {t('app.cancel')}
            </Button>
            <Button variant="danger" onClick={ctrl.confirmDelete}>
              {t('app.delete')}
            </Button>
          </>
        }
      >
        {ctrl.pendingDeleteTx ? (
          <p className="text-base text-slate-800 leading-relaxed">
            {t('transactions.deleteModalBody', {
              date: formatDateTr(ctrl.pendingDeleteTx.date),
              category: pendingCat?.name ?? '',
              amount: formatMoney(ctrl.pendingDeleteTx.amountMinor),
            })}
          </p>
        ) : null}
      </Modal>
    </div>
  );
};
