// core/repository/changes.ts — SAF TypeScript, React importu yok
// İki BudgetData hali arasındaki farkı, evb_apply_changes RPC'sinin beklediği biçime çevirir.
// SAP karşılığı: Change document (CDHDR/CDPOS) — yalnız değişen satırlar gönderilir.
import { A3Notes, BudgetData, Category, Countermeasure, Member, Transaction } from '../types';

export interface BudgetChanges {
  household?: { name: string; monthlySavingsGoalMinor: number };
  upserts: {
    members: Member[];
    categories: Category[];
    transactions: Transaction[];
    countermeasures: Countermeasure[];
    a3Notes: A3Notes[];
  };
  deletes: {
    members: string[];
    categories: string[];
    transactions: string[];
    countermeasures: string[];
    a3Notes: string[];
  };
}

function diffBy<T>(prev: T[], next: T[], key: (item: T) => string): { upserts: T[]; deletes: string[] } {
  const prevMap = new Map(prev.map((item) => [key(item), JSON.stringify(item)]));
  const nextKeys = new Set(next.map(key));
  const upserts = next.filter((item) => prevMap.get(key(item)) !== JSON.stringify(item));
  const deletes = [...prevMap.keys()].filter((k) => !nextKeys.has(k));
  return { upserts, deletes };
}

export function computeChanges(prev: BudgetData, next: BudgetData): BudgetChanges {
  const members = diffBy(prev.members, next.members, (m) => m.id);
  const categories = diffBy(prev.categories, next.categories, (c) => c.id);
  const transactions = diffBy(prev.transactions, next.transactions, (t) => t.id);
  const countermeasures = diffBy(prev.countermeasures, next.countermeasures, (x) => x.id);
  const a3Notes = diffBy(prev.a3Notes, next.a3Notes, (n) => n.month);

  const changes: BudgetChanges = {
    upserts: {
      members: members.upserts,
      categories: categories.upserts,
      transactions: transactions.upserts,
      countermeasures: countermeasures.upserts,
      a3Notes: a3Notes.upserts,
    },
    deletes: {
      members: members.deletes,
      categories: categories.deletes,
      transactions: transactions.deletes,
      countermeasures: countermeasures.deletes,
      a3Notes: a3Notes.deletes,
    },
  };

  if (
    prev.household.name !== next.household.name ||
    prev.household.monthlySavingsGoalMinor !== next.household.monthlySavingsGoalMinor
  ) {
    changes.household = {
      name: next.household.name,
      monthlySavingsGoalMinor: next.household.monthlySavingsGoalMinor,
    };
  }
  return changes;
}

export function isEmptyChanges(changes: BudgetChanges): boolean {
  return (
    !changes.household &&
    Object.values(changes.upserts).every((list) => list.length === 0) &&
    Object.values(changes.deletes).every((list) => list.length === 0)
  );
}
