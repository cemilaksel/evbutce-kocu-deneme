import React from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { formatMonthTr, shiftMonth } from '../../core/dates';
import { t } from '../../i18n/t';

export interface TopBarProps {
  householdName: string;
  selectedMonth: string;
  isSeedMode: boolean;
  onChangeMonth: (month: string) => void;
  onOpenTabletCoach: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  householdName,
  selectedMonth,
  isSeedMode,
  onChangeMonth,
  onOpenTabletCoach,
}) => {
  return (
    <div className="sticky top-0 z-30 no-print">
      <header className="h-14 md:h-16 bg-white border-b border-slate-200 px-3 md:px-6 flex items-center justify-between gap-2 md:gap-8">
        {/* Zone 1: Brand + Tablet Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onOpenTabletCoach}
            className="hidden md:inline-flex lg:hidden items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm font-semibold hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('app.coachButton')}
          </button>
          <span className="text-lg md:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {t('app.name')}
          </span>
        </div>

        {/* Zone 2: Month Selector */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, -1))}
            aria-label={t('app.prevMonth')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm md:text-base font-bold text-slate-900 min-w-[118px] md:min-w-[144px] text-center whitespace-nowrap">
            {formatMonthTr(selectedMonth)}
          </span>
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, 1))}
            aria-label={t('app.nextMonth')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Zone 3: Household Name */}
        <div className="hidden sm:flex items-center justify-end min-w-0 shrink-0 max-w-[180px]">
          <span className="text-sm md:text-base font-semibold text-slate-700 truncate">
            {householdName}
          </span>
        </div>
      </header>

      {isSeedMode ? (
        <div
          role="note"
          className="bg-amber-100 border-b border-amber-300 text-amber-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-800" />
          <span className="leading-snug">{t('app.seedBanner')}</span>
        </div>
      ) : null}
    </div>
  );
};
