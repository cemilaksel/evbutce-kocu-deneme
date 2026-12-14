import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { t } from '../../i18n/t';
import { ToastMessage } from '../../state/BudgetProvider';

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) {
    return null;
  }

  const toneClasses =
    toast.tone === 'error'
      ? 'bg-red-700 text-white border-red-800'
      : toast.tone === 'info'
      ? 'bg-slate-900 text-white border-slate-800'
      : 'bg-teal-800 text-white border-teal-900';

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 no-print"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg ${toneClasses}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-5 h-5 shrink-0" />
          <p className="text-base font-medium leading-snug">{toast.text}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('app.close')}
          className="min-h-[44px] min-w-[44px] -my-2 -mr-2 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
