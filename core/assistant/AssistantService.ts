// core/assistant/AssistantService.ts — SAF TypeScript, React importu yok
import { StatusLevel } from '../engine/summary';
import { BudgetData } from '../types';

export type AssistantIntent =
  | 'weeklyTop'
  | 'forecast'
  | 'leaks'
  | 'savings'
  | 'simulate'
  | 'help';

export interface AssistantContext {
  data: BudgetData;
  today: string;
}

export interface AssistantGreeting {
  headline: string;
  weeklyLine: string;
  forecastLine: string;
}

export interface AssistantAlert {
  id: string;
  level: StatusLevel;
  title: string;
  body: string;
}

export interface AssistantAnswer {
  text: string;
  intent: AssistantIntent;
  showQuickChips: boolean;
}

export interface AssistantService {
  greet(ctx: AssistantContext): AssistantGreeting;
  alerts(ctx: AssistantContext): AssistantAlert[];
  answer(question: string, ctx: AssistantContext): AssistantAnswer;
}
