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
    BudgetRepository.ts            Asenkron kalıcılık arayüzü (local / cloud BAdI sınırı)
    budgetJson.ts                  JSON yedek doğrulama, üretim ve tenant kimliği yeniden yazma
    changes.ts                     Satır bazlı fark çıkarıcı (evb_apply_changes RPC girişi)
    LocalStorageRepository.ts      Demo / yerel tarayıcı depolama gerçekleştirimi ('evb_v1')
    PreferencesStore.ts            Cihaza özgü tercihler (Sunum modu, son üye, son hafta)
    SupabaseRepository.ts          Faz 2a bulut deposu (atomik RPC + RLS)
  cloud/
    supabaseClient.ts              İstemci oluşturucu (env yoksa null → Demo modu)
    householdService.ts            E-posta OTP / Google girişi ve hane üyelik RPC'leri
  assistant/
    AssistantService.ts            Asistan arayüzü (Faz 3'te LlmAssistant ile değiştirilecek sınır)
    intents.ts                     Türkçe anahtar kelime tabanlı niyet eşleme ve simülasyon parametre çıkarıcı
    RuleBasedAssistant.ts          Kural tabanlı Bütçe Koçu gerçekleştirimi (LLM çağrısı yok)
  seed/
    goldenSeed.ts                  Aralık 2026 Aksel Ailesi altın örnek verisi ve boş hane başlatıcısı

state/
  AuthGate.tsx                     Oturum, hane kurulumu, yerel→bulut taşıma ve Demo modu bandı
  BudgetProvider.tsx               Tek React Context; enjekte edilen BudgetRepository ile çalışır

features/                          Feature-First MVC (her özellik: saf View + Controller hook; özellikler birbirini import etmez)
  dashboard/                       Pano (durum kartı, 4 KPI, kategori çubukları, 8 haftalık SVG trend, gizli kayıplar, simülatör)
  transactions/                    İşlemler listesi (filtreleme, arama, düzenleme, özel modal ile silme)
  budget/                          Kategori ekleme/düzenleme/silme, limitler ve aylık birikim hedefi
  a3/                              7 kutulu aylık A3 Raporu, 5 Neden, önlem tablosu, kırmızı takip sonuçları ve yatay yazdırma
  assistant/                       "Bütçe Koçu" paneli (masaüstü sol sütun, tablet çekmece, telefon alt sayfa)
  settings/                        Hesap ve Aile, uygulama bilgisi, hane/üye ayarları, JSON yedek, örnek veri, motor öz-testi

shared/ui/                         Ortak erişilebilir UI bileşenleri (Modal, Button, Card, ProgressBar, saf SVG BarChart, Sheet, Drawer, BottomNav, TopBar, TabBar, MobileFabs, QuickAddModal, Toast)
```

---

## 2) GitHub'a Yükleme

```bash
git init
git add .
git commit -m "EvBütçe Koçu Faz 2a Supabase veri katmanı"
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
4. **Save and Deploy** düğmesine tıklayın. Ortam değişkeni girilmezse uygulama otomatik olarak **Demo modu**nda (`LocalStorageRepository`) açılır.

---

## 4) Faz 2a: Supabase Kurulumu

### (1) SQL dosyalarının çalıştırılma sırası
Supabase Dashboard → **SQL Editor** ekranında veritabanı betiklerini sırayla çalıştırın:
1. `001` — Tablolar (`evb_households`, `evb_household_users`, `evb_members`, `evb_categories`, `evb_transactions`, `evb_countermeasures`, `evb_a3_notes`) ve kısıtlar.
2. `002` — Satır düzeyi güvenlik (**RLS**) politikaları (`household_id` izolasyonu).
3. `003` — Atomik RPC fonksiyonları (`evb_my_household`, `evb_create_household`, `evb_join_household`, `evb_regenerate_invite`, `evb_get_household_data`, `evb_apply_changes`, `evb_replace_household_data`).

### (2) Google provider ve URL ayarı
1. **Authentication → URL Configuration**:
   - **Site URL**: Cloudflare Pages yayın adresiniz (ör. `https://evbutce-kocu.pages.dev`).
   - **Redirect URLs**: Yayın adresinizi ve yerel geliştirme adresinizi (`http://localhost:3000`) ekleyin.
2. **Authentication → Providers → Google** (isteğe bağlı):
   - Google Cloud Console'da OAuth 2.0 Web istemcisi oluşturun; Authorized redirect URI olarak Supabase'in gösterdiği `https://<proje-ref>.supabase.co/auth/v1/callback` adresini girin.
   - Client ID ve Client Secret değerlerini Supabase Google sağlayıcısına yapıştırıp etkinleştirin.

### (3) Cloudflare derleme (Build) değişkenleri
Cloudflare Pages → **Settings → Environment variables** bölümüne şu değişkenleri ekleyin ve yeniden derleyin:
- `VITE_SUPABASE_URL` — Supabase Proje URL'si (`https://<proje-ref>.supabase.co`).
- `VITE_SUPABASE_ANON_KEY` — Supabase **anon / public** anahtarı.
- `VITE_AUTH_GOOGLE=1` — *(İsteğe bağlı)* Yalnızca yukarıdaki Google OAuth kurulumu tamamlandıysa ekleyin; eklenmezse giriş ekranında yalnız e-posta kodu gösterilir.

### (3b) E-posta kodu için şablon ayarı (`{{ .Token }}`)
E-posta ile 6 haneli tek kullanımlık kod (OTP) girişinin çalışması için **Authentication → Email Templates** ekranında hem **Confirm signup** hem de **Magic Link** şablonlarının gövdesine `{{ .Token }}` yer tutucusunu ekleyin (ör. `Giriş kodunuz: <strong>{{ .Token }}</strong>`). Not: Supabase'in ücretsiz yerleşik e-posta servisi saatte 2 e-posta ile sınırlıdır ve yalnızca projenin ekip üyelerine gönderir; geniş kullanım için özel SMTP tanımlanmalıdır.

### (4) Güvenlik notu — `service_role` anahtarı ASLA kullanılmaz
Tarayıcıya derlenen `VITE_*` değişkenlerine **ASLA** `service_role` (veya `sb_secret_...`) anahtarı koymayın. `service_role` anahtarı RLS'yi atlar ve tüm hanelerin verisine erişim verir. İstemci uygulaması yalnızca `anon` anahtarını kullanır; tüm veri izolasyonu ve yetki kontrolü veritabanındaki RLS politikaları ve RPC fonksiyonları tarafından sağlanır.

---

## 5) Faz 3 Geçiş Noktaları

- **Akıllı Asistan (`AssistantService` → `LlmAssistant` + Cloudflare Pages Functions)**:
  - Asistan arayüzü `core/assistant/AssistantService.ts` (`greet`, `alerts`, `answer`) olarak soyutlanmıştır.
  - Faz 3'te `core/assistant/LlmAssistant.ts` oluşturulur ve istemci doğrudan LLM API'sine değil, aynı domain altındaki **Cloudflare Pages Function** uç noktasına (`/api/coach`) istek atar.
  - LLM anahtarları ve `pgvector` tabanlı anlamsal arama yalnızca sunucu fonksiyonunda tutulur; istemci paketine asla gömülmez.
