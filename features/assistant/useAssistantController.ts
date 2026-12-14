import { useMemo, useState } from 'react';
import { t } from '../../i18n/t';
import { BUILD_INFO, formatBuildTime } from '../../shared/buildInfo';
import { useBudget } from '../../state/BudgetProvider';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  showQuickChips?: boolean;
}

export function useAssistantController() {
  const {
    data,
    effectiveToday,
    assistantService,
    showWeeklySummaryCard,
    dismissWeeklySummary,
  } = useBudget();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatTurn[]>([]);

  const ctx = useMemo(
    () => ({ data, today: effectiveToday }),
    [data, effectiveToday]
  );

  const greeting = useMemo(() => assistantService.greet(ctx), [assistantService, ctx]);
  const alerts = useMemo(() => assistantService.alerts(ctx), [assistantService, ctx]);

  const quickQuestions = useMemo(
    () => [
      t('assistant.qWeeklyTop'),
      t('assistant.qForecast'),
      t('assistant.qLeaks'),
      t('assistant.qSavings'),
      t('assistant.qSimulate'),
    ],
    []
  );

  const ask = (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) {
      return;
    }
    const response = assistantService.answer(trimmed, ctx);
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', text: trimmed },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: response.text,
        showQuickChips: response.showQuickChips,
      },
    ]);
    setInput('');
  };

  const clearChat = () => setMessages([]);

  const buildFooterLine = useMemo(
    () =>
      t('buildInfo.footerLine', {
        version: BUILD_INFO.version,
        time: formatBuildTime(BUILD_INFO.buildTimeIso),
        commit: BUILD_INFO.commitSha,
      }),
    []
  );

  return {
    greeting,
    alerts,
    quickQuestions,
    showWeeklySummaryCard,
    dismissWeeklySummary,
    messages,
    input,
    setInput,
    ask,
    clearChat,
    buildFooterLine,
  };
}
