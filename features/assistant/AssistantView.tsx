import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Send,
  Clock,
  PanelLeftClose,
  PanelLeftOpen,
  MessageCircle,
} from 'lucide-react';
import { StatusLevel } from '../../core/engine/summary';
import { t } from '../../i18n/t';
import { useAssistantController } from './useAssistantController';

export interface AssistantViewProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  focusSignal?: number;
}

function AlertStyle(level: StatusLevel) {
  if (level === 'red') {
    return {
      box: 'bg-red-50 border-red-300 text-red-950',
      icon: <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />,
    };
  }
  if (level === 'amber') {
    return {
      box: 'bg-amber-50 border-amber-300 text-amber-950',
      icon: <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />,
    };
  }
  if (level === 'gray') {
    return {
      box: 'bg-slate-50 border-slate-300 text-slate-900',
      icon: <Clock className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />,
    };
  }
  return {
    box: 'bg-emerald-50 border-emerald-300 text-emerald-950',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />,
  };
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  collapsed = false,
  onToggleCollapse,
  focusSignal = 0,
}) => {
  const ctrl = useAssistantController();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (ctrl.messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ctrl.messages]);

  useEffect(() => {
    if (focusSignal > 0 && !collapsed) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
    }
  }, [focusSignal, collapsed]);

  if (collapsed && onToggleCollapse) {
    const hasRed = ctrl.alerts.some((a) => a.level === 'red');
    const hasAmber = ctrl.alerts.some((a) => a.level === 'amber');
    return (
      <div className="h-full w-16 bg-white flex flex-col items-center py-3 gap-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={t('assistant.expandPanel')}
          title={t('assistant.expandPanel')}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 cursor-pointer"
        >
          <PanelLeftOpen className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={t('assistant.alertsTitle')}
          title={t('assistant.alertsTitle')}
          className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center rounded-xl border cursor-pointer ${
            hasRed
              ? 'bg-red-50 border-red-300 text-red-700'
              : hasAmber
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          {hasRed ? (
            <AlertCircle className="w-5 h-5" />
          ) : hasAmber ? (
            <AlertTriangle className="w-5 h-5" />
          ) : (
            <CheckCircle2 className="w-5 h-5" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={t('assistant.title')}
          title={t('assistant.title')}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-teal-800 hover:bg-teal-50 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ctrl.ask(ctrl.input);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Scrollable Coach Feed: Uyarılar + Hazır Sorular + Sohbet */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900">
              {t('assistant.title')}
            </h2>
            <p className="text-sm text-slate-700">{t('assistant.subtitle')}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {ctrl.messages.length > 0 ? (
              <button
                type="button"
                onClick={ctrl.clearChat}
                className="text-sm font-semibold text-slate-700 hover:text-slate-950 min-h-[44px] px-2 cursor-pointer"
              >
                {t('assistant.clearChat')}
              </button>
            ) : null}
            {onToggleCollapse ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={t('assistant.collapsePanel')}
                title={t('assistant.collapsePanel')}
                className="hidden lg:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-950 cursor-pointer"
              >
                <PanelLeftClose className="w-5 h-5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* 1. Uyarılar (never clipped, full wrapping) */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-800">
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
                <div className="min-w-0 flex-1 break-words">
                  <p className="text-sm font-bold leading-snug">{al.title}</p>
                  <p className="text-sm leading-snug mt-0.5 tabular-nums break-words">
                    {al.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2. Hazır Sorular (>= 44px height card buttons) */}
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-800">
            {t('assistant.quickQuestionsTitle')}
          </p>
          <div className="flex flex-col gap-2">
            {ctrl.quickQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ctrl.ask(q)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-left text-base font-medium text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-teal-50 hover:border-teal-700 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Sohbet Geçmişi */}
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
                  className={`max-w-[92%] px-3.5 py-2.5 rounded-2xl text-base leading-snug tabular-nums break-words ${
                    msg.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-900 border border-slate-300'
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
                        className="w-full min-h-[44px] px-3 py-2 text-left text-sm font-semibold text-teal-900 bg-teal-50 border border-teal-300 rounded-xl hover:bg-teal-100 cursor-pointer"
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

      {/* Sabit Soru Giriş Kutusu */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={ctrl.input}
          onChange={(e) => ctrl.setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              inputRef.current?.blur();
            }
          }}
          placeholder={t('assistant.inputPlaceholder')}
          aria-label={t('assistant.inputPlaceholder')}
          className="flex-1 min-w-0 min-h-[44px] px-3.5 text-base text-slate-900 bg-white border border-slate-300 rounded-xl"
        />
        <button
          type="submit"
          aria-label={t('assistant.sendButton')}
          className="min-h-[44px] min-w-[44px] px-3.5 flex items-center justify-center rounded-xl bg-teal-700 text-white hover:bg-teal-800 cursor-pointer shrink-0"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
      <div className="presentation-hide hidden lg:block px-3 py-1.5 border-t border-slate-200 bg-slate-50 text-[13px] text-slate-700 tabular-nums text-center truncate shrink-0">
        {ctrl.buildFooterLine}
      </div>
    </div>
  );
};
