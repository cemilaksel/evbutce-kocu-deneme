import React from 'react';
import { Plus } from 'lucide-react';
import { t } from '../../i18n/t';
import { AppTab } from './BottomNav';
import { Button } from './Button';

export interface TabBarProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  onOpenQuickAdd: () => void;
}

const TABS: Array<{ id: AppTab; labelKey: string }> = [
  { id: 'dashboard', labelKey: 'tabs.dashboard' },
  { id: 'transactions', labelKey: 'tabs.transactions' },
  { id: 'budget', labelKey: 'tabs.budget' },
  { id: 'a3', labelKey: 'tabs.a3' },
  { id: 'settings', labelKey: 'tabs.settings' },
];

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onSelect,
  onOpenQuickAdd,
}) => {
  return (
    <div className="hidden md:flex items-center justify-between gap-4 border-b border-slate-200 pb-3 mb-6 no-print">
      <nav aria-label={t('app.sectionsNav')} className="flex items-center gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] px-4 text-base font-semibold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                active
                  ? 'bg-teal-50 text-teal-800 border border-teal-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          );
        })}
      </nav>
      <Button variant="primary" onClick={onOpenQuickAdd}>
        <Plus className="w-5 h-5" />
        {t('app.quickAdd')}
      </Button>
    </div>
  );
};
