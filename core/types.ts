// core/types.ts — SAF TypeScript, React importu yok
export type Direction = 'income' | 'expense';
export type CategoryKind = 'fixed' | 'variable';
export type MeasureStatus = 'planned' | 'doing' | 'done';

export interface Household {
  id: string;                      // Faz 2'de household_id = tenant anahtarı (her tabloda ilk kolon)
  name: string;
  monthlySavingsGoalMinor: number; // kuruş
  currency: 'TRY';
}

export interface Member {
  id: string;
  householdId: string;
  name: string;
}

export interface Category {
  id: string;
  householdId: string;
  name: string;
  emoji: string;
  kind: CategoryKind;
  direction: Direction;
  monthlyLimitMinor: number;       // gelir kategorilerinde 0
}

export interface Transaction {
  id: string;
  householdId: string;
  date: string;                    // 'YYYY-MM-DD' yerel tarih
  amountMinor: number;             // kuruş, her zaman pozitif tam sayı
  direction: Direction;
  categoryId: string;
  memberId: string | null;
  description: string;
  isRecurring: boolean;
  createdAt: string;               // ISO zaman damgası
}

export interface Countermeasure {
  id: string;
  householdId: string;
  month: string;                   // 'YYYY-MM'
  what: string;
  ownerMemberId: string | null;
  dueDate: string;                 // 'YYYY-MM-DD'
  where: string;
  costMinor: number;
  expectedSavingMinor: number;
  actualSavingMinor: number | null;
  status: MeasureStatus;
}

export interface A3Notes {
  householdId: string;
  month: string;                   // 'YYYY-MM'
  topic: string;
  background: string;
  whys: string[];                  // tam 5 eleman
  followUpNote: string;
}

export interface BudgetData {
  schemaVersion: 1;
  household: Household;
  members: Member[];
  categories: Category[];
  transactions: Transaction[];
  countermeasures: Countermeasure[];
  a3Notes: A3Notes[];
}

export interface CategoryForecast {
  categoryId: string;
  spentMinor: number;
  projectedMinor: number;
  limitMinor: number;
  overrunMinor: number;            // projected − limit (negatif = limit altında)
}

export interface Forecast {
  month: string;
  dayOfMonth: number;
  daysInMonth: number;
  spentMinor: number;
  projectedMinor: number;
  budgetMinor: number;
  overrunMinor: number;            // projected − budget (negatif = bütçe altında)
  confidence: 'low' | 'normal';    // ayın ilk 7 günü 'low'
  byCategory: CategoryForecast[];
}
