// core/cloud/householdService.ts — SAF TypeScript, React importu yok
// Giriş (kimlik) ve hane üyeliği (yetki) işlemleri. Kimlik ≠ yetki:
// Google girişi "kim olduğunu", evb_household_users "hangi haneyi gördüğünü" belirler.
import { Session, SupabaseClient } from '@supabase/supabase-js';

export interface MyHousehold {
  householdId: string;
  name: string;
  inviteCode: string;
  role: 'owner' | 'member';
}

export async function getSession(client: SupabaseClient): Promise<Session | null> {
  const { data } = await client.auth.getSession();
  return data.session;
}

export function onAuthChange(client: SupabaseClient, cb: (session: Session | null) => void): () => void {
  const { data } = client.auth.onAuthStateChange((_event, session) => cb(session));
  return () => data.subscription.unsubscribe();
}

export async function signInWithGoogle(client: SupabaseClient): Promise<void> {
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) {
    throw error;
  }
}

/**
 * E-posta ile giriş, 1. adım: 6 haneli kod gönderir.
 * Supabase'in ücretsiz e-posta servisi saatte 2 e-posta ile sınırlıdır ve yalnız
 * projenin ekip üyelerine gönderir. Hata mesajında 'rate limit' geçerse 'EMAIL_RATE_LIMIT',
 * 'not authorized' geçerse 'EMAIL_NOT_AUTHORIZED' fırlatılır.
 */
export async function sendEmailCode(client: SupabaseClient, email: string): Promise<void> {
  const { error } = await client.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true, emailRedirectTo: window.location.origin },
  });
  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('rate limit')) {
      throw new Error('EMAIL_RATE_LIMIT');
    }
    if (msg.includes('not authorized')) {
      throw new Error('EMAIL_NOT_AUTHORIZED');
    }
    throw error;
  }
}

/** E-posta ile giriş, 2. adım: e-postadaki 6 haneli kodu doğrular. Yanlış/süresi geçmişse 'EMAIL_CODE_INVALID'. */
export async function verifyEmailCode(client: SupabaseClient, email: string, code: string): Promise<void> {
  const { error } = await client.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: code.replace(/\D/g, ''),
    type: 'email',
  });
  if (error) {
    throw new Error('EMAIL_CODE_INVALID');
  }
}

export async function signOut(client: SupabaseClient): Promise<void> {
  await client.auth.signOut();
}

export async function getMyHousehold(client: SupabaseClient): Promise<MyHousehold | null> {
  const { data, error } = await client.rpc('evb_my_household');
  if (error) {
    throw error;
  }
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) {
    return null;
  }
  return {
    householdId: row.household_id,
    name: row.name,
    inviteCode: row.invite_code,
    role: row.role,
  };
}

export async function createHousehold(client: SupabaseClient, name: string): Promise<string> {
  const { data, error } = await client.rpc('evb_create_household', { p_name: name });
  if (error) {
    throw error;
  }
  return data as string;
}

/** Hata mesajı 'INVITE_NOT_FOUND' ise davet kodu yanlıştır. */
export async function joinHousehold(client: SupabaseClient, code: string): Promise<string> {
  const { data, error } = await client.rpc('evb_join_household', { p_code: code });
  if (error) {
    throw new Error(error.message.includes('INVITE_NOT_FOUND') ? 'INVITE_NOT_FOUND' : error.message);
  }
  return data as string;
}

export async function regenerateInvite(client: SupabaseClient, householdId: string): Promise<string> {
  const { data, error } = await client.rpc('evb_regenerate_invite', { p_household_id: householdId });
  if (error) {
    throw error;
  }
  return data as string;
}
