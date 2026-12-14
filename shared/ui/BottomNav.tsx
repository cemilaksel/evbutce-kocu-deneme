import React from 'react';
import {
  LayoutDashboard,
  ListOrdered,
  PiggyBank,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';
import { t } from '../../i18n/t';

export type AppTab = 'dashboard' | 'transactions' | 'budget' | 'a3' | 'settings';

export interface BottomNavProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
}

const TAB_ITEMS: Array<{
  id: AppTab;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', labelKey: 'tabs.dashboard', icon: LayoutDashboard },
  { id: 'transactions', labelKey: 'tabs.transactions', icon: ListOrdered },
  { id: 'budget', labelKey: 'tabs.budget', icon: PiggyBank },
  { id: 'a3', labelKey: 'tabs.a3Short', icon: FileSpreadsheet },
  { id: 'settings', labelKey: 'tabs.settings', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => {
  return (
    <nav
      aria-label={t('app.mainNav')}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 no-print"
    >
      <div className="grid grid-cols-5 h-16">
        {TAB_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                active
                  ? 'text-teal-800 font-bold'
                  : 'text-slate-700 hover:text-slate-900 font-medium'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[13px] leading-tight truncate max-w-full">
                {t(item.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
