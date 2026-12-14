// core/repository/BudgetRepository.ts — SAF TypeScript, React importu yok
import { BudgetData } from '../types';

export interface BudgetRepository {
  load(): BudgetData;
  save(data: BudgetData): void;
  exportJson(): string;
  importJson(text: string): BudgetData;
  getLastSeenWeek(): string | null;
  setLastSeenWeek(weekKey: string): void;
  getLastMemberId(): string | null;
  setLastMemberId(memberId: string | null): void;
  getPresentationMode(): boolean;
  setPresentationMode(enabled: boolean): void;
}
