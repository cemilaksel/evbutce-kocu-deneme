# EvBütçe Koçu — Faz 1

Aile bütçesindeki gizli kayıpları görünür kılan, ay sonu bütçe aşımını önceden haber veren ve A3 / PDCA (Planla-Uygula-Kontrol Et-Önlem Al) yöntemiyle aylık birikim hedefini izleyen, telefon ve tablet öncelikli ev bütçesi uygulaması.

---

## 1) Klasör Yapısı ve Sorumluluklar

```text
index.html                         Uygulama giriş sayfası, Türkçe meta etiketleri ve yazı tipleri
index.tsx                          React ağacını DOM'a bağlar
index.css                          Tailwind CSS v4, erişilebilir tipografi ve A3 yatay @media print kuralları
App.tsx                            Ana düzen (masaüstü/tablet/telefon) ve sekme durumu (≤ 80 satır)

i18n/
  tr.json                          Ekranda görünen tüm Türkçe metinler ve asistan cevap şablonları
  t.ts                             t('anahtar', { değişkenler }) çeviri ve interpolasyon yardımcısı

core/                              SAF TypeScript katmanı (React importu içermez, bağımsız test edilebilir)
  types.ts                         Alan modelleri (Household, Member, Category, Transaction, Countermeasure, A3Notes, Forecast)
  money.ts                         Kuruş ↔ TL dönüşümü ve Intl.NumberFormat('tr-TR', TRY) biçimleme
  dates.ts                         Yerel tarih (YYYY-MM-DD) aritmetiği ve tr-TR biçimleme
  engine/
    forecast.ts                    Ay sonu tahmini (sabit gider = maks(limit, harcanan), değişken = günlük hız)
    weekly.ts                      Geçen haftanın en yüksek değişken gider kategorisi ve önceki haftaya göre % değişim
    leaks.ts                       Son 30 günde sık küçük harcama (≥3, ≤500 TL) ve değişken abonelik dedektörü
    simulate.ts                    "Ya şöyle olursa?" kısıntı simülatörü ve bütçe için en az kısıntı % hesabı
    summary.ts                     Aylık KPI'lar, durum renk kuralları ve son 8 hafta harcama trendi
    selfTest.ts                    Aralık 2026 altın verisi üzerinde 5 maddelik mekanik motor öz-testi
  repository/
    BudgetRepository.ts            Kalıcılık arayüzü (Faz 2'de SupabaseRepository ile değiştirilecek sınır)
    LocalStorageRepository.ts      Faz 1 tarayıcı depolama gerçekleştirimi ('evb_v1' anahtarı)
  assistant/
    AssistantService.ts            Asistan arayüzü (Faz 2'de LlmAssistant ile değiştirilecek sınır)
    intents.ts                     Türkçe anahtar kelime tabanlı niyet eşleme ve simülasyon parametre çıkarıcı
    RuleBasedAssistant.ts          Faz 1 kural tabanlı Bütçe Koçu gerçekleştirimi (LLM çağrısı yok)
  seed/
    goldenSeed.ts                  Aralık 2026 Aksel Ailesi altın örnek verisi ve boş hane başlatıcısı

state/
  BudgetProvider.tsx               Tek React Context; BudgetRepository ve AssistantService'i özelliklere sağlar

features/                          Feature-First MVC (her özellik: saf View + Controller hook; özellikler birbirini import etmez)
  dashboard/                       Pano (durum kartı, 4 KPI, kategori çubukları, 8 haftalık SVG trend, gizli kayıplar, simülatör)
  transactions/                    İşlemler listesi (filtreleme, arama, düzenleme, özel modal ile silme)
  budget/                          Kategori ekleme/düzenleme/silme, limitler ve aylık birikim hedefi
  a3/                              7 kutulu aylık A3 Raporu, 5 Neden, önlem tablosu, kırmızı takip sonuçları ve yatay yazdırma
  assistant/                       "Bütçe Koçu" paneli (masaüstü sol sütun, tablet çekmece, telefon alt sayfa)
  settings/                        Hane/üye ayarları, JSON yedek dışa/içe aktarma, örnek veri yükleme, motor öz-testi

shared/ui/                         Ortak erişilebilir UI bileşenleri (Modal, Button, Card, ProgressBar, saf SVG BarChart, Sheet, Drawer, BottomNav, TopBar, TabBar, MobileFabs, QuickAddModal, Toast)
```

---

## 2) GitHub'a Yükleme

```bash
git init
git add .
git commit -m "EvBütçe Koçu Faz 1 ilk sürüm"
git branch -M main
git remote add origin https://github.com/<kullanici-adi>/evbutce-kocu.git
git push -u origin main
```

---

## 3) Cloudflare Pages Bağlama

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** seçin.
2. `evbutce-kocu` GitHub deposunu bağlayın.
3. Build ayarlarını şu şekilde tanımlayın:
   - **Framework preset**: `None` (veya `Vite`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version** (isteğe bağlı ortam değişkeni): `NODE_VERSION=20`
4. **Save and Deploy** düğmesine tıklayın. Uygulama tamamen istemci taraflı olduğu için Faz 1'de hiçbir API anahtarı veya ortam değişkeni gerekmez.

---

## 4) Faz 2 ve Faz 3 Geçiş Noktaları

Mimari, mevcut arayüzleri bozmadan kademeli geçişe hazır tasarlanmıştır:

1. **Kalıcılık (`BudgetRepository` → `SupabaseRepository`)**:
   - Uygulamada `localStorage` kullanan tek dosya `core/repository/LocalStorageRepository.ts`'dir.
   - Tüm veri modelleri (`core/types.ts`) çok kiracılı (multi-tenant) geçiş için ilk anahtar olarak `householdId` taşır.
   - Faz 2'de `core/repository/SupabaseRepository.ts` yazılarak `state/BudgetProvider.tsx` içinde `LocalStorageRepository` yerine enjekte edilir; hiçbir `View` veya `engine` dosyası değişmez.

2. **Akıllı Asistan (`AssistantService` → `LlmAssistant` + Cloudflare Pages Functions)**:
   - Asistan arayüzü `core/assistant/AssistantService.ts` (`greet`, `alerts`, `answer`) olarak soyutlanmıştır.
   - Faz 2/3'te `core/assistant/LlmAssistant.ts` oluşturulur ve istemci doğrudan LLM API'sine değil, aynı domain altındaki **Cloudflare Pages Function** uç noktasına (`/api/coach`) istek atar.
   - Tüm LLM ve Supabase servis anahtarları yalnızca Cloudflare Pages ortam değişkenlerinde (sunucu tarafında) tutulur; istemci paketine asla gömülmez.
   - Faz 3'te geçmiş işlemler ve A3 notları için `pgvector` tabanlı anlamsal arama bu sunucu fonksiyonuna eklenir.
