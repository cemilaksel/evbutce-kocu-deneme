// core/assistant/RuleBasedAssistant.ts — SAF TypeScript, React importu yok
import { t } from '../../i18n/t';
import { formatDateTr } from '../dates';
import { requiredCutPct, simulateCut } from '../engine/simulate';
import { computeMonthSummary } from '../engine/summary';
import { formatMoney } from '../money';
import { withDativeSuffix } from '../turkish';
import {
  AssistantAlert,
  AssistantAnswer,
  AssistantContext,
  AssistantGreeting,
  AssistantService,
} from './AssistantService';
import { detectIntent, extractSimulateParams } from './intents';

function formatChangeText(changePct: number | null): string {
  if (changePct === null) {
    return t('insights.weeklyTopNew');
  }
  if (changePct > 0) {
    return t('insights.weeklyChangeUp', { pct: changePct });
  }
  if (changePct < 0) {
    return t('insights.weeklyChangeDown', { pct: Math.abs(changePct) });
  }
  return t('insights.weeklyChangeFlat');
}

export class RuleBasedAssistant implements AssistantService {
  greet(ctx: AssistantContext): AssistantGreeting {
    const summary = computeMonthSummary(ctx.data, ctx.today);

    const headline = t('assistant.greetingHello', {
      household: ctx.data.household.name,
      date: formatDateTr(ctx.today),
    });

    const weeklyLine = summary.weeklyTop
      ? t('insights.weeklyTopLine', {
          emoji: summary.weeklyTop.categoryEmoji,
          categoryWithSuffix: withDativeSuffix(summary.weeklyTop.categoryName),
          amount: formatMoney(summary.weeklyTop.amountMinor),
          change: formatChangeText(summary.weeklyTop.changePct),
        })
      : t('insights.weeklyTopEmpty');

    let forecastLine: string;
    if (summary.expenseMinor === 0) {
      forecastLine = t('insights.forecastNoData');
    } else if (summary.forecast.overrunMinor > 0) {
      forecastLine = t('insights.forecastOverrunLine', {
        overrun: formatMoney(summary.forecast.overrunMinor),
        goal: formatMoney(summary.savingsGoalMinor),
        projectedSavings: formatMoney(summary.projectedSavingsMinor),
      });
    } else {
      forecastLine = t('insights.forecastSafeLine', {
        remaining: formatMoney(Math.abs(summary.forecast.overrunMinor)),
        goal: formatMoney(summary.savingsGoalMinor),
      });
    }

    return {
      headline,
      weeklyLine,
      forecastLine,
    };
  }

  alerts(ctx: AssistantContext): AssistantAlert[] {
    const summary = computeMonthSummary(ctx.data, ctx.today);
    const list: AssistantAlert[] = [];

    // 1. Aşım tahmini uyarısı
    if (summary.forecast.overrunMinor > 0) {
      list.push({
        id: 'alert-overrun',
        level: 'red',
        title: t('assistant.alertOverrunTitle'),
        body: t('assistant.alertOverrunBody', {
          overrun: formatMoney(summary.forecast.overrunMinor),
        }),
      });
    }

    // 2. Limitin %80'ini geçen değişken kategori veya limiti aşan (kırmızı) kategori
    // Sabit giderler hiçbir zaman sarı uyarı olarak eklenmez.
    const alertCategory =
      summary.categories.find(
        (c) =>
          c.category.kind === 'variable' &&
          (c.status === 'red' || c.status === 'amber')
      ) ??
      summary.categories.find(
        (c) => c.category.kind === 'fixed' && c.status === 'red'
      );

    if (alertCategory && list.length < 3) {
      const alertLevel =
        alertCategory.category.kind === 'fixed' ? 'red' : alertCategory.status;
      if (alertLevel === 'red') {
        list.push({
          id: `alert-cat-${alertCategory.category.id}`,
          level: 'red',
          title: t('assistant.alertCategoryOverrunTitle'),
          body: t('assistant.alertCategoryOverrunBody', {
            emoji: alertCategory.category.emoji,
            category: alertCategory.category.name,
            projected: formatMoney(alertCategory.projectedMinor),
            limit: formatMoney(alertCategory.limitMinor),
            overrun: formatMoney(alertCategory.overrunMinor),
          }),
        });
      } else {
        list.push({
          id: `alert-cat-${alertCategory.category.id}`,
          level: alertLevel,
          title: t('assistant.alertNearLimitTitle'),
          body: t('assistant.alertNearLimitBody', {
            emoji: alertCategory.category.emoji,
            category: alertCategory.category.name,
            pct: alertCategory.spentPctOfLimit,
            spent: formatMoney(alertCategory.spentMinor),
            limit: formatMoney(alertCategory.limitMinor),
          }),
        });
      }
    }

    // 3. En yüksek yıllık gizli kayıp
    if (summary.leaks.length > 0 && list.length < 3) {
      const topLeak = summary.leaks[0];
      list.push({
        id: `alert-leak-${topLeak.key}`,
        level: 'amber',
        title: t('assistant.alertLeakTitle'),
        body: t('assistant.alertLeakBody', {
          label: topLeak.label,
          monthly: formatMoney(topLeak.total30DaysMinor),
          yearly: formatMoney(topLeak.yearlyMinor),
        }),
      });
    }

    if (list.length === 0) {
      list.push({
        id: 'alert-all-good',
        level: 'green',
        title: t('assistant.alertAllGoodTitle'),
        body: t('assistant.alertAllGoodBody'),
      });
    }

    return list.slice(0, 3);
  }

  answer(question: string, ctx: AssistantContext): AssistantAnswer {
    const intent = detectIntent(question);
    const summary = computeMonthSummary(ctx.data, ctx.today);

    if (intent === 'weeklyTop') {
      if (!summary.weeklyTop) {
        return {
          intent,
          text: t('assistant.answers.weeklyTopEmpty'),
          showQuickChips: false,
        };
      }
      return {
        intent,
        text: t('assistant.answers.weeklyTopFound', {
          emoji: summary.weeklyTop.categoryEmoji,
          categoryWithSuffix: withDativeSuffix(summary.weeklyTop.categoryName),
          amount: formatMoney(summary.weeklyTop.amountMinor),
          change: formatChangeText(summary.weeklyTop.changePct),
        }),
        showQuickChips: false,
      };
    }

    if (intent === 'forecast') {
      if (summary.forecast.overrunMinor > 0) {
        return {
          intent,
          text: t('assistant.answers.forecastOverrun', {
            spent: formatMoney(summary.forecast.spentMinor),
            projected: formatMoney(summary.forecast.projectedMinor),
            overrun: formatMoney(summary.forecast.overrunMinor),
            goal: formatMoney(summary.savingsGoalMinor),
            projectedSavings: formatMoney(summary.projectedSavingsMinor),
          }),
          showQuickChips: false,
        };
      }
      return {
        intent,
        text: t('assistant.answers.forecastSafe', {
          spent: formatMoney(summary.forecast.spentMinor),
          projected: formatMoney(summary.forecast.projectedMinor),
          remaining: formatMoney(Math.abs(summary.forecast.overrunMinor)),
        }),
        showQuickChips: false,
      };
    }

    if (intent === 'leaks') {
      if (summary.leaks.length === 0) {
        return {
          intent,
          text: t('assistant.answers.leaksEmpty'),
          showQuickChips: false,
        };
      }
      const totalYearly = summary.leaks.reduce((s, l) => s + l.yearlyMinor, 0);
      const listText = summary.leaks
        .slice(0, 4)
        .map((l) =>
          t('assistant.answers.leaksItem', {
            label: l.label,
            type:
              l.kind === 'subscription'
                ? t('dashboard.leakTypeSubscription')
                : t('dashboard.leakTypeSmall'),
            monthly: formatMoney(l.total30DaysMinor),
            yearly: formatMoney(l.yearlyMinor),
          })
        )
        .join('; ');
      return {
        intent,
        text: t('assistant.answers.leaksFound', {
          count: summary.leaks.length,
          totalYearly: formatMoney(totalYearly),
          list: listText,
        }),
        showQuickChips: false,
      };
    }

    if (intent === 'savings') {
      if (summary.forecast.overrunMinor > 0) {
        return {
          intent,
          text: t('assistant.answers.savingsOverrun', {
            goal: formatMoney(summary.savingsGoalMinor),
            overrun: formatMoney(summary.forecast.overrunMinor),
            projectedSavings: formatMoney(summary.projectedSavingsMinor),
          }),
          showQuickChips: false,
        };
      }
      return {
        intent,
        text: t('assistant.answers.savingsSafe', {
          goal: formatMoney(summary.savingsGoalMinor),
          projectedSavings: formatMoney(summary.projectedSavingsMinor),
        }),
        showQuickChips: false,
      };
    }

    if (intent === 'simulate') {
      const { category, pct } = extractSimulateParams(question, ctx.data.categories);
      const fallbackCat =
        category ??
        summary.topDeviatingCategories.find((c) => c.category.kind === 'variable')?.category ??
        null;

      if (!fallbackCat) {
        return {
          intent,
          text: t('assistant.answers.simulateNoCategory'),
          showQuickChips: true,
        };
      }

      const sim = simulateCut(ctx.data, ctx.today, fallbackCat.id, pct);
      const req = requiredCutPct(ctx.data, ctx.today, fallbackCat.id);

      if (sim.newOverrunMinor > 0) {
        const requiredText =
          req.status === 'achievable' && req.pct !== null
            ? t('dashboard.simulatorRequired', { pct: req.pct })
            : req.status === 'impossible'
            ? t('dashboard.simulatorImpossible')
            : '';
        return {
          intent,
          text: t('assistant.answers.simulateOverrun', {
            emoji: fallbackCat.emoji,
            category: fallbackCat.name,
            pct: sim.cutPct,
            saving: formatMoney(sim.savingMinor),
            newOverrun: formatMoney(sim.newOverrunMinor),
            requiredText,
          }),
          showQuickChips: false,
        };
      }

      return {
        intent,
        text: t('assistant.answers.simulateSafe', {
          emoji: fallbackCat.emoji,
          category: fallbackCat.name,
          pct: sim.cutPct,
          saving: formatMoney(sim.savingMinor),
          remaining: formatMoney(Math.abs(sim.newOverrunMinor)),
        }),
        showQuickChips: false,
      };
    }

    return {
      intent: 'help',
      text: t('assistant.answers.help'),
      showQuickChips: true,
    };
  }
}
