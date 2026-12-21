// core/repository/LocalStorageRepository.ts — SAF TypeScript, React importu yok
// Bulut yapılandırılmamışsa kullanılır (AI Studio önizlemesi / demo modu). Veri yalnız bu tarayıcıda.
import { createEmptyBudgetData } from '../seed/goldenSeed';
import { BudgetData } from '../types';
import { BudgetRepository, RepositoryMode } from './BudgetRepository';
import { isValidBudgetData } from './budgetJson';

const STORAGE_KEY = 'evb_v1';

export class LocalStorageRepository implements BudgetRepository {
  readonly mode: RepositoryMode = 'local';

  async load(): Promise<BudgetData> {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidBudgetData(parsed)) {
          return parsed;
        }
      }
    } catch {
      // bozuk veri → boş bütçeye dönülür
    }
    const empty = createEmptyBudgetData();
    this.write(empty);
    return empty;
  }

  async persist(_prev: BudgetData, next: BudgetData): Promise<void> {
    this.write(next);
  }

  async replaceAll(data: BudgetData): Promise<BudgetData> {
    this.write(data);
    return data;
  }

  /** Buluta taşıma için: bu tarayıcıda kayıtlı yerel veri (yoksa null). */
  static readLocalSnapshot(): BudgetData | null {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      return isValidBudgetData(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  private write(data: BudgetData): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // depolama kotası aşılırsa sessizce yoksayılır
    }
  }
}
