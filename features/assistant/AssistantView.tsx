import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Send,
  Calendar,
  X,
} from 'lucide-react';
import { StatusLevel } from '../../core/engine/summary';
import { t } from '../../i18n/t';
import { useAssistantController } from './useAssistantController';

function AlertStyle(level: StatusLevel) {
  if (level === 'red') {
    return {
      box: 'bg-red-50 border-red-200 text-red-950',
      icon: <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />,
    };
  }
  if (level === 'amber') {
    return {
      box: 'bg-amber-50 border-amber-200 text-amber-950',
      icon: <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />,
    };
  }
  if (level === 'gray') {
    return {
      box: 'bg-slate-50 border-slate-200 text-slate-900',
      icon: <Calendar className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />,
    };
  }
  return {
    box: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />,
  };
}

export const AssistantView: React.FC = () => {
  const ctrl = useAssistantController();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ctrl.messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ctrl.messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ctrl.ask(ctrl.input);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Scrollable Coach Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Panel Title */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('assistant.title')}
            </h2>
            <p className="text-sm text-slate-600">{t('assistant.subtitle')}</p>
          </div>
          {ctrl.messages.length > 0 ? (
            <button
              type="button"
              onClick={ctrl.clearChat}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 min-h-[44px] px-2 cursor-pointer"
            >
              {t('assistant.clearChat')}
            </button>
          ) : null}
        </div>

        {/* 1. Greeting Card (with 2 immediate 5-second sentences) */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <p className="text-sm font-semibold text-teal-800">
            {ctrl.greeting.headline}
          </p>
          <p className="text-base font-medium text-slate-900 leading-snug">
            {ctrl.greeting.weeklyLine}
          </p>
          <p className="text-base font-medium text-slate-800 leading-snug">
            {ctrl.greeting.forecastLine}
          </p>
        </div>

        {/* Weekly Summary Card (first open of the week) */}
        {ctrl.showWeeklySummaryCard ? (
          <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{t('assistant.weeklySummaryTitle')}</span>
              </div>
              <button
                type="button"
                aria-label={t('app.close')}
                onClick={ctrl.dismissWeeklySummary}
                className="min-h-[36px] min-w-[36px] -mt-1.5 -mr-1.5 flex items-center justify-center rounded-lg text-teal-800 hover:bg-teal-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-teal-950 mt-1 leading-snug">
              {ctrl.greeting.weeklyLine}
            </p>
          </div>
        ) : null}

        {/* 2. Up to 3 Color + Icon Coded Alert Cards */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-700">
            {t('assistant.alertsTitle')}
          </p>
          {ctrl.alerts.map((al) => {
            const style = AlertStyle(al.level);
            return (
              <div
                key={al.id}
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${style.box}`}
              >
                {style.icon}
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug">{al.title}</p>
                  <p className="text-sm leading-snug mt-0.5">{al.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Quick Question Chips (>= 44px height card buttons) */}
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-700">
            {t('assistant.quickQuestionsTitle')}
          </p>
          <div className="flex flex-col gap-2">
            {ctrl.quickQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ctrl.ask(q)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-left text-base font-medium text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-teal-50 hover:border-teal-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Chat History */}
        {ctrl.messages.length > 0 ? (
          <div className="space-y-3 pt-2 border-t border-slate-200">
            {ctrl.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] px-3.5 py-2.5 rounded-2xl text-base leading-snug ${
                    msg.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-900 border border-slate-200'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.showQuickChips ? (
                  <div className="flex flex-col gap-1.5 mt-2 w-full">
                    {ctrl.quickQuestions.map((q) => (
                      <button
                        key={`${msg.id}-${q}`}
                        type="button"
                        onClick={() => ctrl.ask(q)}
                        className="w-full min-h-[44px] px-3 py-2 text-left text-sm font-semibold text-teal-900 bg-teal-50 border border-teal-200 rounded-xl hover:bg-teal-100 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        ) : null}
      </div>

      {/* 5. Fixed Bottom Question Input */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={ctrl.input}
          onChange={(e) => ctrl.setInput(e.target.value)}
          placeholder={t('assistant.inputPlaceholder')}
          aria-label={t('assistant.inputPlaceholder')}
          className="flex-1 min-w-0 min-h-[44px] px-3.5 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
        />
        <button
          type="submit"
          aria-label={t('assistant.sendButton')}
          className="min-h-[44px] min-w-[44px] px-3.5 flex items-center justify-center rounded-xl bg-teal-700 text-white hover:bg-teal-800 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
      <div className="hidden lg:block px-3 py-1.5 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 font-mono-nums text-center truncate shrink-0">
        {ctrl.buildFooterLine}
      </div>
    </div>
  );
};
