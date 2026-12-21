// core/cloud/supabaseClient.ts — SAF TypeScript, React importu yok
// Ortam değişkenleri YOKSA null döner → uygulama yerel (demo) modda çalışır.
// Anon anahtar tarayıcıda görünür; bu normaldir. Güvenliği veritabanındaki RLS sağlar.
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

export const isCloudConfigured = supabase !== null;

/** Google ile giriş düğmesi yalnız VITE_AUTH_GOOGLE=1 ise gösterilir (Google Cloud ayarı yapılmış projeler). */
export const isGoogleAuthEnabled = import.meta.env.VITE_AUTH_GOOGLE === '1';
