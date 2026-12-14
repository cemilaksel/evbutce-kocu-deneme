import React from 'react';
import { Plus, Pencil, Trash2, Search, Repeat } from 'lucide-react';
import { formatDateTr } from '../../core/dates';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Modal } from '../../shared/ui/Modal';
import { QuickAddModal } from '../../shared/ui/QuickAddModal';
import { useTransactionsController } from './useTransactionsController';

export const TransactionsView: React.FC = () => {
  const ctrl = useTransactionsController();

  const pendingCat = ctrl.pendingDeleteTx
    ? ctrl.categoryMap.get(ctrl.pendingDeleteTx.categoryId)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t('transactions.title')}
          </h1>
          <p className="text-base text-slate-600">{t('transactions.subtitle')}</p>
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

      {/* Filters */}
      <Card padding="md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Month Scope */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => ctrl.setMonthScope('current')}
              className={`min-h-[44px] px-2 text-sm font-semibold rounded-lg truncate cursor-pointer ${
                ctrl.monthScope === 'current'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('transactions.filterMonthCurrent', {
                month: ctrl.selectedMonthLabel,
              })}
            </button>
            <button
              type="button"
              onClick={() => ctrl.setMonthScope('all')}
              className={`min-h-[44px] px-2 text-sm font-semibold rounded-lg truncate cursor-pointer ${
                ctrl.monthScope === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
            className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
          >
            <option value="all">{t('transactions.filterCategoryAll')}</option>
            {ctrl.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.emoji} {cat.name}
              </option>
            ))}
          </select>

          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={ctrl.searchQuery}
              onChange={(e) => ctrl.setSearchQuery(e.target.value)}
              placeholder={t('transactions.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-3">
          {t('transactions.summaryCount', {
            count: ctrl.filteredTransactions.length,
          })}
        </p>
      </Card>

      {/* List */}
      {ctrl.filteredTransactions.length === 0 ? (
        <Card padding="lg" className="text-center text-slate-600 text-base">
          {t('transactions.empty')}
        </Card>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <Card padding="none" className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">
                    <th className="py-3.5 px-4">{t('transactions.colDate')}</th>
                    <th className="py-3.5 px-4">{t('transactions.colCategory')}</th>
                    <th className="py-3.5 px-4">{t('transactions.colDescription')}</th>
                    <th className="py-3.5 px-4">{t('transactions.colMember')}</th>
                    <th className="py-3.5 px-4 text-right">{t('transactions.colAmount')}</th>
                    <th className="py-3.5 px-4 text-right">{t('transactions.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-base">
                  {ctrl.filteredTransactions.map((tx) => {
                    const cat = ctrl.categoryMap.get(tx.categoryId);
                    const member = tx.memberId ? ctrl.memberMap.get(tx.memberId) : null;
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 whitespace-nowrap font-mono-nums text-slate-700">
                          {formatDateTr(tx.date)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold text-slate-900">
                          <span className="mr-1.5" aria-hidden="true">
                            {cat?.emoji ?? '📦'}
                          </span>
                          {cat?.name ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <span>{tx.description || '—'}</span>
                          {tx.isRecurring ? (
                            <span className="ml-2 inline-flex items-center gap-1 text-sm text-teal-800 font-medium">
                              <Repeat className="w-3.5 h-3.5" />
                              {t('transactions.recurringTag')}
                            </span>
                          ) : null}
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {member?.name ?? '—'}
                        </td>
                        <td
                          className={`py-3 px-4 text-right whitespace-nowrap font-bold font-mono-nums ${
                            tx.direction === 'income' ? 'text-emerald-800' : 'text-slate-900'
                          }`}
                        >
                          {tx.direction === 'income' ? '+' : '−'}
                          {formatMoney(tx.amountMinor)}
                        </td>
                        <td className="py-2 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={t('app.edit')}
                              onClick={() => {
                                ctrl.setEditingTx(tx);
                                ctrl.setIsAddOpen(true);
                              }}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={t('app.delete')}
                              onClick={() => ctrl.setPendingDeleteTx(tx)}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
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
                      <p className="text-base font-bold text-slate-900 truncate">
                        <span className="mr-1.5" aria-hidden="true">
                          {cat?.emoji ?? '📦'}
                        </span>
                        {cat?.name ?? '—'}
                      </p>
                      {tx.description ? (
                        <p className="text-base text-slate-700 mt-0.5 break-words">
                          {tx.description}
                        </p>
                      ) : null}
                      <p className="text-sm text-slate-600 mt-1">
                        {formatDateTr(tx.date)}
                        {member ? ` · ${member.name}` : ''}
                        {tx.isRecurring ? ` · ${t('transactions.recurringTag')}` : ''}
                      </p>
                    </div>
                    <p
                      className={`text-lg font-bold font-mono-nums shrink-0 ${
                        tx.direction === 'income' ? 'text-emerald-800' : 'text-slate-900'
                      }`}
                    >
                      {tx.direction === 'income' ? '+' : '−'}
                      {formatMoney(tx.amountMinor)}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-100">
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
          <p className="text-base text-slate-700 leading-relaxed">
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
