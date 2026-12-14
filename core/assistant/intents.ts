// core/assistant/intents.ts — SAF TypeScript, React importu yok
import { Category } from '../types';
import { AssistantIntent } from './AssistantService';

export const INTENT_KEYWORDS: Record<Exclude<AssistantIntent, 'help'>, string[]> = {
  simulate: [
    'azaltırsam',
    'azaltirsam',
    'kısarsam',
    'kisarsam',
    'simüle',
    'simule',
    'ya şöyle',
    'ya soyle',
    'düşürürsem',
    'dusurursem',
    '%',
    'yüzde',
    'yuzde',
  ],
  weeklyTop: [
    'geçen hafta',
    'gecen hafta',
    'hafta',
    'en çok',
    'en cok',
    'neye harcadım',
    'neye harcadim',
  ],
  leaks: [
    'gizli',
    'kayıp',
    'kayip',
    'abonelik',
    'sık',
    'sik',
    'kahve',
    'küçük harcama',
    'kucuk harcama',
    'sızıntı',
    'sizinti',
  ],
  savings: [
    'birikim',
    'tasarruf',
    'hedef',
    'kenara',
    'biriktir',
  ],
  forecast: [
    'ay sonu',
    'tahmin',
    'aşım',
    'asim',
    'aşacak',
    'asacak',
    'ne kadar kal',
    'bütçe durum',
    'butce durum',
  ],
};

export function normalizeTurkish(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[’'`"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectIntent(question: string): AssistantIntent {
  const normalized = normalizeTurkish(question);
  if (!normalized) {
    return 'help';
  }

  const orderedIntents: Array<Exclude<AssistantIntent, 'help'>> = [
    'simulate',
    'weeklyTop',
    'leaks',
    'savings',
    'forecast',
  ];

  for (const intent of orderedIntents) {
    const keywords = INTENT_KEYWORDS[intent];
    if (keywords.some((kw) => normalized.includes(kw))) {
      return intent;
    }
  }

  return 'help';
}

export function extractSimulateParams(
  question: string,
  categories: Category[]
): { category: Category | null; pct: number } {
  const normalized = normalizeTurkish(question);

  // Extract percentage like "%30", "30%", "yüzde 30"
  const pctMatch =
    normalized.match(/%\s*(\d{1,3})/) ??
    normalized.match(/(\d{1,3})\s*%/) ??
    normalized.match(/(?:yüzde|yuzde)\s*(\d{1,3})/) ??
    normalized.match(/\b(\d{1,2})\b/);

  const rawPct = pctMatch ? Number(pctMatch[1]) : 30;
  const pct = Math.max(1, Math.min(100, Number.isFinite(rawPct) ? rawPct : 30));

  const variableExpenses = categories.filter(
    (c) => c.direction === 'expense' && c.kind === 'variable'
  );

  let matched: Category | null = null;
  for (const cat of variableExpenses) {
    const catNorm = normalizeTurkish(cat.name);
    const firstWord = catNorm.split(' ')[0];
    if (
      normalized.includes(catNorm) ||
      (firstWord.length >= 4 && normalized.includes(firstWord))
    ) {
      matched = cat;
      break;
    }
  }

  return { category: matched, pct };
}
