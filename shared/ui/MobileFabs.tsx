import React from 'react';
import { MessageCircle, Plus } from 'lucide-react';
import { t } from '../../i18n/t';

export interface MobileFabsProps {
  onOpenAssistant: () => void;
  onOpenQuickAdd: () => void;
}

export const MobileFabs: React.FC<MobileFabsProps> = ({
  onOpenAssistant,
  onOpenQuickAdd,
}) => {
  return (
    <div className="md:hidden fixed right-4 bottom-20 z-30 flex flex-col items-center gap-3 no-print">
      <button
        type="button"
        onClick={onOpenAssistant}
        aria-label={t('assistant.title')}
        className="w-12 h-12 rounded-full bg-white text-teal-800 border border-teal-700 shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={onOpenQuickAdd}
        aria-label={t('app.quickAdd')}
        className="w-14 h-14 rounded-full bg-teal-700 text-white shadow-xl flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
      >
        <Plus className="w-7 h-7" />
      </button>
    </div>
  );
};
