// core/repository/SupabaseRepository.ts — SAF TypeScript, React importu yok
// Bulut deposu. Tenant (household_id) kurucuda verilir ve HER çağrıda sunucuya
// bu değer gönderilir; verinin içindeki householdId alanlarına asla güvenilmez.
// Tüm yazmalar tek işlemlik RPC'lerle yapılır (atomik); RLS ayrıca her satırı denetler.
import { SupabaseClient } from '@supabase/supabase-js';
import { BudgetData } from '../types';
import { BudgetRepository, RepositoryMode } from './BudgetRepository';
import { isValidBudgetData } from './budgetJson';
import { computeChanges, isEmptyChanges } from './changes';

export class SupabaseRepository implements BudgetRepository {
  readonly mode: RepositoryMode = 'cloud';

  constructor(
    private readonly client: SupabaseClient,
    private readonly householdId: string
  ) {}

  async load(): Promise<BudgetData> {
    const { data, error } = await this.client.rpc('evb_get_household_data', {
      p_household_id: this.householdId,
    });
    if (error) {
      throw error;
    }
    if (!isValidBudgetData(data)) {
      throw new Error('INVALID_CLOUD_DATA');
    }
    return data;
  }

  async persist(prev: BudgetData, next: BudgetData): Promise<void> {
    const changes = computeChanges(prev, next);
    if (isEmptyChanges(changes)) {
      return;
    }
    const { error } = await this.client.rpc('evb_apply_changes', {
      p_household_id: this.householdId,
      p_changes: changes,
    });
    if (error) {
      throw error;
    }
  }

  async replaceAll(data: BudgetData): Promise<BudgetData> {
    const { data: result, error } = await this.client.rpc('evb_replace_household_data', {
      p_household_id: this.householdId,
      p_data: data,
    });
    if (error) {
      throw error;
    }
    if (!isValidBudgetData(result)) {
      throw new Error('INVALID_CLOUD_DATA');
    }
    return result;
  }
}
