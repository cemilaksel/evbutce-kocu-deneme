// core/seed/goldenSeed.ts — SAF TypeScript, React importu yok
import { majorToMinor } from '../money';
import { BudgetData, Category, Member, Transaction } from '../types';

export const GOLDEN_SEED_HOUSEHOLD_ID = 'seed-aksel-2026';
export const GOLDEN_SEED_TODAY = '2026-12-14';
export const GOLDEN_SEED_MONTH = '2026-12';

// Faz 2a: Örnek veri tanıması hane kimliğine DEĞİL, üye kimliğine bakar.
// Bulutta hane kimliğini sunucu atar; eski kontrol sessizce bozulurdu.
// 'syn-m-cemil' → sınıftaki sentetik veri de örnek veri sayılır ("bugün" 14.12.2026'ya sabitlenir).
export function isGoldenSeedData(data: BudgetData): boolean {
  return data.members.some((m) => m.id === 'seed-member-cemil' || m.id === 'syn-m-cemil');
}

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id-${Math.random().toString(36).slice(2, 11)}`;
}

export function createDefaultCategories(householdId: string): Category[] {
  const specs: Array<Omit<Category, 'id' | 'householdId'>> = [
    { name: 'Maaş-1', emoji: '💼', kind: 'fixed', direction: 'income', monthlyLimitMinor: 0 },
    { name: 'Maaş-2', emoji: '💼', kind: 'fixed', direction: 'income', monthlyLimitMinor: 0 },
    { name: 'Kira', emoji: '🏠', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(14000) },
    { name: 'Faturalar', emoji: '💡', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) },
    { name: 'Kredi taksiti', emoji: '🏦', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(2500) },
    { name: 'Market', emoji: '🛒', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(9000) },
    { name: 'Ulaşım', emoji: '🚗', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) },
    { name: 'Dışarıda yemek', emoji: '🍽️', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) },
    { name: 'Kahve & atıştırmalık', emoji: '☕', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1000) },
    { name: 'Abonelikler', emoji: '📺', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(500) },
    { name: 'Giyim', emoji: '👕', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(2500) },
    { name: 'Sağlık', emoji: '💊', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1500) },
    { name: 'Eğitim', emoji: '📚', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1500) },
    { name: 'Diğer', emoji: '📦', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(2000) },
  ];

  return specs.map((s) => ({
    ...s,
    id: makeId(),
    householdId,
  }));
}

export function createEmptyBudgetData(): BudgetData {
  const householdId = makeId();
  const members: Member[] = [
    { id: makeId(), householdId, name: 'Ben' },
  ];
  const categories = createDefaultCategories(householdId);

  return {
    schemaVersion: 1,
    household: {
      id: householdId,
      name: 'Ev Bütçemiz',
      monthlySavingsGoalMinor: majorToMinor(10000),
      currency: 'TRY',
    },
    members,
    categories,
    transactions: [],
    countermeasures: [],
    a3Notes: [],
  };
}

export function createGoldenSeed(): BudgetData {
  const hId = GOLDEN_SEED_HOUSEHOLD_ID;

  const cemil: Member = { id: 'seed-member-cemil', householdId: hId, name: 'Cemil' };
  const ayse: Member = { id: 'seed-member-ayse', householdId: hId, name: 'Ayşe' };

  const catMaas1: Category = { id: 'seed-cat-maas1', householdId: hId, name: 'Maaş-1', emoji: '💼', kind: 'fixed', direction: 'income', monthlyLimitMinor: 0 };
  const catMaas2: Category = { id: 'seed-cat-maas2', householdId: hId, name: 'Maaş-2', emoji: '💼', kind: 'fixed', direction: 'income', monthlyLimitMinor: 0 };

  const catKira: Category = { id: 'seed-cat-kira', householdId: hId, name: 'Kira', emoji: '🏠', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(14000) };
  const catFaturalar: Category = { id: 'seed-cat-faturalar', householdId: hId, name: 'Faturalar', emoji: '💡', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) };
  const catKredi: Category = { id: 'seed-cat-kredi', householdId: hId, name: 'Kredi taksiti', emoji: '🏦', kind: 'fixed', direction: 'expense', monthlyLimitMinor: majorToMinor(2500) };

  const catMarket: Category = { id: 'seed-cat-market', householdId: hId, name: 'Market', emoji: '🛒', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(9000) };
  const catUlasim: Category = { id: 'seed-cat-ulasim', householdId: hId, name: 'Ulaşım', emoji: '🚗', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) };
  const catYemek: Category = { id: 'seed-cat-yemek', householdId: hId, name: 'Dışarıda yemek', emoji: '🍽️', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(3500) };
  const catKahve: Category = { id: 'seed-cat-kahve', householdId: hId, name: 'Kahve & atıştırmalık', emoji: '☕', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1000) };
  const catAbonelik: Category = { id: 'seed-cat-abonelik', householdId: hId, name: 'Abonelikler', emoji: '📺', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(500) };
  const catGiyim: Category = { id: 'seed-cat-giyim', householdId: hId, name: 'Giyim', emoji: '👕', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(2500) };
  const catSaglik: Category = { id: 'seed-cat-saglik', householdId: hId, name: 'Sağlık', emoji: '💊', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1500) };
  const catEgitim: Category = { id: 'seed-cat-egitim', householdId: hId, name: 'Eğitim', emoji: '📚', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(1500) };
  const catDiger: Category = { id: 'seed-cat-diger', householdId: hId, name: 'Diğer', emoji: '📦', kind: 'variable', direction: 'expense', monthlyLimitMinor: majorToMinor(2000) };

  const categories: Category[] = [
    catMaas1,
    catMaas2,
    catKira,
    catFaturalar,
    catKredi,
    catMarket,
    catUlasim,
    catYemek,
    catKahve,
    catAbonelik,
    catGiyim,
    catSaglik,
    catEgitim,
    catDiger,
  ];

  let idx = 1;
  const tx = (
    date: string,
    category: Category,
    amountTry: number,
    description: string,
    memberId: string,
    isRecurring = false
  ): Transaction => ({
    id: `seed-tx-${idx++}`,
    householdId: hId,
    date,
    amountMinor: majorToMinor(amountTry),
    direction: category.direction,
    categoryId: category.id,
    memberId,
    description,
    isRecurring,
    createdAt: `${date}T10:00:00.000Z`,
  });

  const transactions: Transaction[] = [
    // Gelirler
    tx('2026-12-01', catMaas1, 40000, 'Maaş-1', cemil.id, true),
    tx('2026-12-01', catMaas2, 15000, 'Maaş-2', ayse.id, true),
    // Sabit giderler
    tx('2026-12-01', catKira, 14000, 'Kira', cemil.id, true),
    tx('2026-12-03', catFaturalar, 1450, 'Elektrik', cemil.id, true),
    tx('2026-12-04', catFaturalar, 1600, 'Doğalgaz', cemil.id, true),
    tx('2026-12-05', catFaturalar, 450, 'İnternet ve telefon', ayse.id, true),
    tx('2026-12-05', catKredi, 2500, 'Kredi taksiti', cemil.id, true),
    // Değişken giderler — Hafta 1 (02.12 - 06.12)
    tx('2026-12-02', catMarket, 2150, 'Market alışverişi', ayse.id),
    tx('2026-12-03', catUlasim, 1200, 'Akaryakıt', cemil.id),
    tx('2026-12-04', catKahve, 85, 'Kahve dükkanı', cemil.id),
    tx('2026-12-06', catYemek, 1340, 'Akşam yemeği', cemil.id),
    // Değişken giderler — Hafta 2 (07.12 - 13.12)
    tx('2026-12-07', catMarket, 1870, 'Market alışverişi', ayse.id),
    tx('2026-12-08', catKahve, 85, 'Kahve dükkanı', cemil.id),
    tx('2026-12-09', catKahve, 85, 'Kahve dükkanı', ayse.id),
    tx('2026-12-10', catMarket, 1550, 'Market alışverişi', ayse.id),
    tx('2026-12-11', catKahve, 90, 'Kahve dükkanı', cemil.id),
    tx('2026-12-12', catYemek, 1180, 'Akşam yemeği', cemil.id),
    tx('2026-12-12', catAbonelik, 230, 'Dijital platform', ayse.id, true),
    tx('2026-12-13', catGiyim, 1250, 'Mont', ayse.id),
    // 14.12
    tx('2026-12-14', catKahve, 88, 'Kahve dükkanı', cemil.id),
    tx('2026-12-14', catMarket, 1555, 'Market alışverişi', ayse.id),
  ];

  return {
    schemaVersion: 1,
    household: {
      id: hId,
      name: 'Aksel Ailesi',
      monthlySavingsGoalMinor: majorToMinor(10000),
      currency: 'TRY',
    },
    members: [cemil, ayse],
    categories,
    transactions,
    countermeasures: [
      {
        id: 'seed-cm-1',
        householdId: hId,
        month: GOLDEN_SEED_MONTH,
        what: 'Haftalık market listesi yap ve sadece listedekileri al',
        ownerMemberId: ayse.id,
        dueDate: '2026-12-31',
        where: 'Market alışverişleri',
        costMinor: 0,
        expectedSavingMinor: majorToMinor(2600),
        actualSavingMinor: null,
        status: 'doing',
      },
    ],
    a3Notes: [
      {
        householdId: hId,
        month: GOLDEN_SEED_MONTH,
        topic: 'Aralık 2026: bütçe aşımını önle, ₺10.000 biriktir',
        background: 'Kış dönemine girerken market ve dışarıda yemek harcamaları hızlandı. Yıl sonu birikim hedefini korumak istiyoruz.',
        whys: [
          'Market alışverişi ayın ilk yarısında planlanan hızın üzerine çıktı.',
          'Haftada birden fazla kez plansız eksikler için markete gidildi.',
          'Alışveriş öncesi haftalık yemek planı ve liste hazırlanmadı.',
          'Hafta sonu evde yemek yerine dışarıdan söyleme arttı.',
          'Ailece haftalık bütçe kontrol rutini henüz oturmadı.',
        ],
        followUpNote: '',
      },
    ],
  };
}
