// core/engine/selfTest.ts — SAF TypeScript, React importu yok
import { formatMoney, minorToMajorInt } from '../money';
import { createGoldenSeed, GOLDEN_SEED_TODAY } from '../seed/goldenSeed';
import { forecastMonthEnd } from './forecast';
import { detectLeaks } from './leaks';
import { requiredCutPct, simulateCut } from './simulate';
import { weeklyTop } from './weekly';

export interface SelfTestRow {
  id: string;
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export function runEngineSelfTests(): SelfTestRow[] {
  const data = createGoldenSeed();
  const today = GOLDEN_SEED_TODAY; // '2026-12-14'
  const results: SelfTestRow[] = [];

  // Test 1: forecast (variable spent = 12.758 TL; Math.round(overrunMinor / 100) === 3250)
  const fc = forecastMonthEnd(data, today);
  const variableCatIds = new Set(
    data.categories
      .filter((c) => c.direction === 'expense' && c.kind === 'variable')
      .map((c) => c.id)
  );
  const variableSpentMinor = fc.byCategory
    .filter((c) => variableCatIds.has(c.categoryId))
    .reduce((s, c) => s + c.spentMinor, 0);
  const variableSpentTry = minorToMajorInt(variableSpentMinor);
  const overrunTry = Math.round(fc.overrunMinor / 100);
  const test1Pass = variableSpentTry === 12758 && overrunTry === 3250;
  results.push({
    id: 'forecast',
    name: '1. Ay Sonu Tahmini (forecastMonthEnd)',
    passed: test1Pass,
    expected: 'Değişken harcama: 12.758 TL, Aşım: 3.250 TL',
    actual: `Değişken harcama: ${formatMoney(variableSpentMinor)}, Aşım: ${overrunTry} TL`,
  });

  // Test 2: weeklyTop (Market, 3.420 TL, +%59)
  const wt = weeklyTop(data, today);
  const wtAmountTry = wt ? minorToMajorInt(wt.amountMinor) : 0;
  const test2Pass =
    wt !== null &&
    wt.categoryName === 'Market' &&
    wtAmountTry === 3420 &&
    wt.changePct === 59;
  results.push({
    id: 'weeklyTop',
    name: '2. Geçen Haftanın Lideri (weeklyTop)',
    passed: test2Pass,
    expected: 'Market, 3.420 TL, +%59',
    actual: wt
      ? `${wt.categoryName}, ${formatMoney(wt.amountMinor)}, ${wt.changePct !== null ? `${wt.changePct >= 0 ? '+' : ''}%${wt.changePct}` : 'yeni'}`
      : 'Bulunamadı',
  });

  // Test 3: detectLeaks (Kahve dükkanı: 5 adet, 433 TL, yıllık 5.196 TL; Dijital platform abonelik)
  const leaks = detectLeaks(data, today);
  const coffeeLeak = leaks.find(
    (l) => l.label.toLocaleLowerCase('tr-TR').includes('kahve dükkanı') && l.kind === 'small_frequent'
  );
  const subLeak = leaks.find(
    (l) => l.label.toLocaleLowerCase('tr-TR').includes('dijital platform') && l.kind === 'subscription'
  );
  const coffeeTotalTry = coffeeLeak ? minorToMajorInt(coffeeLeak.total30DaysMinor) : 0;
  const coffeeYearlyTry = coffeeLeak ? minorToMajorInt(coffeeLeak.yearlyMinor) : 0;
  const test3Pass =
    Boolean(coffeeLeak) &&
    coffeeLeak!.count === 5 &&
    coffeeTotalTry === 433 &&
    coffeeYearlyTry === 5196 &&
    Boolean(subLeak);
  results.push({
    id: 'detectLeaks',
    name: '3. Gizli Kayıp Dedektörü (detectLeaks)',
    passed: test3Pass,
    expected: 'Kahve dükkanı: 5 adet, 433 TL, yıllık 5.196 TL + Dijital platform (abonelik)',
    actual: `Kahve: ${coffeeLeak ? `${coffeeLeak.count} adet, ${coffeeTotalTry} TL, yıllık ${coffeeYearlyTry} TL` : 'yok'} | Abonelik: ${subLeak ? subLeak.label : 'yok'}`,
  });

  // Test 4: simulateCut(Market, 30) => yeni aşım ≈ 654 TL (±1 TL)
  const marketCat = data.categories.find((c) => c.name === 'Market');
  const sim = marketCat ? simulateCut(data, today, marketCat.id, 30) : null;
  const simOverrunTry = sim ? Math.round(sim.newOverrunMinor / 100) : -999999;
  const test4Pass = sim !== null && Math.abs(simOverrunTry - 654) <= 1;
  results.push({
    id: 'simulateCut',
    name: '4. Kısıntı Simülasyonu (simulateCut Market %30)',
    passed: test4Pass,
    expected: 'Yeni aşım: 654 TL (±1 TL)',
    actual: sim ? `Yeni aşım: ${simOverrunTry} TL` : 'Kategori bulunamadı',
  });

  // Test 5: requiredCutPct(Market) = 38
  const req = marketCat ? requiredCutPct(data, today, marketCat.id) : null;
  const test5Pass = req !== null && req.status === 'achievable' && req.pct === 38;
  results.push({
    id: 'requiredCutPct',
    name: '5. Gerekli En Az Kısıntı (requiredCutPct Market)',
    passed: test5Pass,
    expected: '%38',
    actual: req ? (req.pct !== null ? `%${req.pct} (${req.status})` : req.status) : 'Bulunamadı',
  });

  return results;
}
