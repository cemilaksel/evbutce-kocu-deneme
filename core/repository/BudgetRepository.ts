// core/repository/BudgetRepository.ts — SAF TypeScript, React importu yok
// Faz 2a: Arayüz ASENKRON oldu. İki gerçekleştirim var:
//   LocalStorageRepository  → bulut yapılandırılmamışsa (AI Studio önizlemesi, demo)
//   SupabaseRepository      → giriş yapılmış, hanesi belli kullanıcı
// SAP karşılığı: BAdI tanımı. View/Controller hangi gerçekleştirimin çalıştığını bilmez.
import { BudgetData } from '../types';

export type RepositoryMode = 'local' | 'cloud';

export interface BudgetRepository {
  readonly mode: RepositoryMode;
  /** Hanenin tüm verisini okur. */
  load(): Promise<BudgetData>;
  /** Önceki ve sonraki hal arasındaki farkı (satır bazlı) kalıcı hale getirir. */
  persist(prev: BudgetData, next: BudgetData): Promise<void>;
  /**
   * Hanenin tüm verisini verilen veriyle değiştirir (JSON içe aktar, örnek veri, sıfırla).
   * Dönen veri, tenant kimliği (household.id / householdId) depo tarafından yeniden yazılmış haldir.
   */
  replaceAll(data: BudgetData): Promise<BudgetData>;
}
