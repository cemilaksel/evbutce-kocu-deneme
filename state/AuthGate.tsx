import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Session, SupabaseClient } from '@supabase/supabase-js';
import { Home, KeyRound, LogOut, Mail, ShieldCheck, Users } from 'lucide-react';
import {
  createHousehold,
  getMyHousehold,
  getSession,
  joinHousehold,
  MyHousehold,
  onAuthChange,
  regenerateInvite as regenerateInviteRpc,
  sendEmailCode,
  signInWithGoogle,
  signOut as signOutRpc,
  verifyEmailCode,
} from '../core/cloud/householdService';
import {
  isCloudConfigured,
  isGoogleAuthEnabled,
  supabase,
} from '../core/cloud/supabaseClient';
import { RepositoryMode } from '../core/repository/BudgetRepository';
import { withHouseholdId } from '../core/repository/budgetJson';
import { LocalStorageRepository } from '../core/repository/LocalStorageRepository';
import { PreferencesStore } from '../core/repository/PreferencesStore';
import { SupabaseRepository } from '../core/repository/SupabaseRepository';
import { createEmptyBudgetData } from '../core/seed/goldenSeed';
import { BudgetData } from '../core/types';
import { t } from '../i18n/t';
import { Button } from '../shared/ui/Button';
import { Card } from '../shared/ui/Card';
import { Modal } from '../shared/ui/Modal';
import { BudgetProvider } from './BudgetProvider';

export interface AccountContextValue {
  mode: RepositoryMode;
  email: string | null;
  household: MyHousehold | null;
  signOut: () => Promise<void>;
  regenerateInvite: () => Promise<string | null>;
}

const AccountContext = createContext<AccountContextValue>({
  mode: 'local',
  email: null,
  household: null,
  signOut: async () => {},
  regenerateInvite: async () => null,
});

export function useAccount(): AccountContextValue {
  return useContext(AccountContext);
}

interface PendingMigration {
  household: MyHousehold;
  snapshot: BudgetData;
}

const SignInScreen: React.FC<{ client: SupabaseClient }> = ({ client }) => {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const mapAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'EMAIL_RATE_LIMIT') {
      return t('auth.errRateLimit');
    }
    if (msg === 'EMAIL_NOT_AUTHORIZED') {
      return t('auth.errNotAuthorized');
    }
    if (msg === 'EMAIL_CODE_INVALID') {
      return t('auth.errCodeInvalid');
    }
    return t('auth.errGeneric');
  };

  const handleSendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorText(t('auth.errEmailInvalid'));
      return;
    }
    setBusy(true);
    setErrorText(null);
    try {
      await sendEmailCode(client, trimmed);
      setStep('code');
      setCode('');
      setResendSeconds(60);
    } catch (err) {
      setErrorText(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = code.replace(/\D/g, '');
    if (digits.length < 6) {
      setErrorText(t('auth.errCodeInvalid'));
      return;
    }
    setBusy(true);
    setErrorText(null);
    try {
      await verifyEmailCode(client, email.trim(), digits);
    } catch (err) {
      setErrorText(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorText(null);
    try {
      await signInWithGoogle(client);
    } catch (err) {
      setErrorText(mapAuthError(err));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4 py-8">
      <Card padding="lg" className="w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-700 text-white flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{t('auth.title')}</h1>
          <p className="text-base text-slate-700 leading-relaxed">{t('auth.subtitle')}</p>
        </div>

        {errorText ? (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-base font-medium text-red-800 leading-snug"
          >
            {errorText}
          </div>
        ) : null}

        {step === 'email' ? (
          <form onSubmit={(e) => void handleSendCode(e)} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-base font-semibold text-slate-900 mb-1.5"
              >
                {t('auth.emailLabel')}
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth.emailPlaceholder')}
                className="w-full min-h-[48px] px-3.5 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
            <Button type="submit" variant="primary" fullWidth disabled={busy}>
              <Mail className="w-5 h-5" />
              {t('auth.sendCode')}
            </Button>
          </form>
        ) : (
          <form onSubmit={(e) => void handleVerifyCode(e)} className="space-y-4">
            <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-base text-slate-900 space-y-1">
              <p className="font-semibold">{t('auth.codeSent')}</p>
              <p className="text-sm font-medium text-slate-700 break-all">{email.trim()}</p>
            </div>

            <div>
              <label
                htmlFor="auth-otp"
                className="block text-base font-semibold text-slate-900 mb-1.5"
              >
                {t('auth.codeLabel')}
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full min-h-[60px] px-4 text-[28px] sm:text-[32px] font-bold tracking-[0.35em] text-center tabular-nums text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth disabled={busy}>
              <KeyRound className="w-5 h-5" />
              {t('auth.verify')}
            </Button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                disabled={busy || resendSeconds > 0}
                onClick={() => void handleSendCode()}
              >
                {resendSeconds > 0
                  ? t('auth.resendCountdown', { seconds: resendSeconds })
                  : t('auth.resend')}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setErrorText(null);
                }}
              >
                {t('auth.changeEmail')}
              </Button>
            </div>
          </form>
        )}

        {isGoogleAuthEnabled ? (
          <div className="space-y-4">
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-slate-300" />
              <span className="px-3 text-sm font-semibold text-slate-700">
                {t('auth.or')}
              </span>
              <div className="flex-1 border-t border-slate-300" />
            </div>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={busy}
              onClick={() => void handleGoogleSignIn()}
            >
              {t('auth.googleButton')}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
};

interface HouseholdSetupScreenProps {
  client: SupabaseClient;
  email: string | null;
  onHouseholdCreated: (household: MyHousehold) => void;
  onHouseholdJoined: (household: MyHousehold) => void;
  onSignOut: () => Promise<void>;
}

const HouseholdSetupScreen: React.FC<HouseholdSetupScreenProps> = ({
  client,
  email,
  onHouseholdCreated,
  onHouseholdJoined,
  onSignOut,
}) => {
  const [createName, setCreateName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [busyMode, setBusyMode] = useState<'create' | 'join' | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = createName.trim();
    if (!trimmed) {
      setCreateError(t('household.nameRequired'));
      return;
    }
    setBusyMode('create');
    setCreateError(null);
    setJoinError(null);
    try {
      const hid = await createHousehold(client, trimmed);
      const empty = createEmptyBudgetData();
      const seeded = {
        ...empty,
        household: { ...empty.household, name: trimmed },
      };
      await new SupabaseRepository(client, hid).replaceAll(withHouseholdId(seeded, hid));
      const created = await getMyHousehold(client);
      if (!created) {
        throw new Error('HOUSEHOLD_NOT_FOUND');
      }
      onHouseholdCreated(created);
    } catch {
      setCreateError(t('auth.errGeneric'));
    } finally {
      setBusyMode(null);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = joinCode.trim().toUpperCase();
    if (normalized.length < 6) {
      setJoinError(t('household.codeRequired'));
      return;
    }
    setBusyMode('join');
    setJoinError(null);
    setCreateError(null);
    try {
      await joinHousehold(client, normalized);
      const joined = await getMyHousehold(client);
      if (!joined) {
        throw new Error('INVITE_NOT_FOUND');
      }
      onHouseholdJoined(joined);
    } catch (err) {
      if (err instanceof Error && err.message === 'INVITE_NOT_FOUND') {
        setJoinError(t('household.inviteNotFound'));
      } else {
        setJoinError(t('auth.errGeneric'));
      }
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-900">
              {t('household.setupTitle')}
            </h1>
            <p className="text-base text-slate-700">{t('household.setupSubtitle')}</p>
            {email ? (
              <p className="text-sm font-semibold text-slate-700">{email}</p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={busyMode !== null}
            onClick={() => void onSignOut()}
          >
            <LogOut className="w-4 h-4" />
            {t('auth.signOut')}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Home className="w-6 h-6 text-teal-700 shrink-0" />
              <h2 className="text-xl font-bold text-slate-900">
                {t('household.createTitle')}
              </h2>
            </div>

            {createError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-base font-medium text-red-800"
              >
                {createError}
              </p>
            ) : null}

            <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="household-create-name"
                  className="block text-base font-semibold text-slate-900 mb-1.5"
                >
                  {t('household.nameLabel')}
                </label>
                <input
                  id="household-create-name"
                  type="text"
                  required
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder={t('household.namePlaceholder')}
                  className="w-full min-h-[48px] px-3.5 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={busyMode !== null}
              >
                {t('household.createButton')}
              </Button>
            </form>
          </Card>

          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Users className="w-6 h-6 text-teal-700 shrink-0" />
              <h2 className="text-xl font-bold text-slate-900">
                {t('household.joinTitle')}
              </h2>
            </div>

            {joinError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-base font-medium text-red-800"
              >
                {joinError}
              </p>
            ) : null}

            <form onSubmit={(e) => void handleJoin(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="household-join-code"
                  className="block text-base font-semibold text-slate-900 mb-1.5"
                >
                  {t('household.codeLabel')}
                </label>
                <input
                  id="household-join-code"
                  type="text"
                  maxLength={6}
                  required
                  value={joinCode}
                  onChange={(e) =>
                    setJoinCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))
                  }
                  placeholder={t('household.codePlaceholder')}
                  className="w-full min-h-[48px] px-3.5 text-xl font-bold tracking-[0.25em] uppercase text-center tabular-nums text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                fullWidth
                disabled={busyMode !== null}
              >
                {t('household.joinButton')}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const localRepo = useMemo(() => new LocalStorageRepository(), []);

  const [authReady, setAuthReady] = useState(!isCloudConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [household, setHousehold] = useState<MyHousehold | null>(null);
  const [householdLoading, setHouseholdLoading] = useState(false);
  const [householdError, setHouseholdError] = useState(false);
  const [pendingMigration, setPendingMigration] = useState<PendingMigration | null>(null);
  const [migrating, setMigrating] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'presentation-mode',
      PreferencesStore.getPresentationMode()
    );
  }, []);

  const loadHousehold = useCallback(async (client: SupabaseClient) => {
    setHouseholdLoading(true);
    setHouseholdError(false);
    try {
      const my = await getMyHousehold(client);
      setHousehold(my);
    } catch {
      setHouseholdError(true);
    } finally {
      setHouseholdLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }
    const client = supabase;
    let active = true;

    void getSession(client).then((initial) => {
      if (!active) {
        return;
      }
      setSession(initial);
      setAuthReady(true);
      if (initial) {
        void loadHousehold(client);
      }
    });

    const unsubscribe = onAuthChange(client, (nextSession) => {
      if (!active) {
        return;
      }
      setSession(nextSession);
      setAuthReady(true);
      if (!nextSession) {
        setHousehold(null);
        setPendingMigration(null);
        setHouseholdError(false);
        setHouseholdLoading(false);
      } else {
        void loadHousehold(client);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadHousehold]);

  const handleSignOut = useCallback(async () => {
    if (!supabase) {
      return;
    }
    await signOutRpc(supabase);
    setSession(null);
    setHousehold(null);
    setPendingMigration(null);
    setHouseholdError(false);
  }, []);

  const handleRegenerateInvite = useCallback(async (): Promise<string | null> => {
    if (!supabase || !household) {
      return null;
    }
    const nextCode = await regenerateInviteRpc(supabase, household.householdId);
    setHousehold((prev) => (prev ? { ...prev, inviteCode: nextCode } : prev));
    return nextCode;
  }, [household]);

  const handleHouseholdCreated = useCallback((created: MyHousehold) => {
    const snapshot = LocalStorageRepository.readLocalSnapshot();
    if (snapshot && snapshot.transactions.length >= 1) {
      setPendingMigration({ household: created, snapshot });
      return;
    }
    setHousehold(created);
  }, []);

  const handleMigrateLocal = useCallback(async () => {
    if (!supabase || !pendingMigration) {
      return;
    }
    setMigrating(true);
    try {
      const repo = new SupabaseRepository(supabase, pendingMigration.household.householdId);
      await repo.replaceAll(pendingMigration.snapshot);
      const refreshed = await getMyHousehold(supabase);
      setHousehold(refreshed ?? pendingMigration.household);
      setPendingMigration(null);
    } catch {
      setHousehold(pendingMigration.household);
      setPendingMigration(null);
    } finally {
      setMigrating(false);
    }
  }, [pendingMigration]);

  const handleStartEmpty = useCallback(() => {
    if (!pendingMigration) {
      return;
    }
    setHousehold(pendingMigration.household);
    setPendingMigration(null);
  }, [pendingMigration]);

  const cloudRepo = useMemo(
    () => (supabase && household ? new SupabaseRepository(supabase, household.householdId) : null),
    [household?.householdId]
  );

  const accountValue = useMemo<AccountContextValue>(() => {
    if (!isCloudConfigured || !supabase || !session || !household) {
      return {
        mode: 'local',
        email: null,
        household: null,
        signOut: handleSignOut,
        regenerateInvite: handleRegenerateInvite,
      };
    }
    return {
      mode: 'cloud',
      email: session.user.email ?? null,
      household,
      signOut: handleSignOut,
      regenerateInvite: handleRegenerateInvite,
    };
  }, [session, household, handleSignOut, handleRegenerateInvite]);

  if (!isCloudConfigured || !supabase) {
    return (
      <AccountContext.Provider value={accountValue}>
        <div
          role="status"
          className="bg-slate-900 text-white text-sm font-semibold px-4 py-1.5 text-center no-print"
        >
          {t('cloud.demoBanner')}
        </div>
        <BudgetProvider repository={localRepo}>{children}</BudgetProvider>
      </AccountContext.Provider>
    );
  }

  const cloudClient = supabase;

  if (!authReady || (session && householdLoading && !household && !pendingMigration)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
        <Card padding="lg" className="w-full max-w-md text-center">
          <p className="text-lg font-semibold text-slate-800">{t('cloud.loading')}</p>
        </Card>
      </div>
    );
  }

  if (!session) {
    return <SignInScreen client={cloudClient} />;
  }

  if (householdError && !household) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
        <Card padding="lg" className="w-full max-w-md text-center space-y-4">
          <p className="text-lg font-bold text-slate-900">{t('cloud.loadFailed')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={() => void loadHousehold(cloudClient)}>
              {t('cloud.retry')}
            </Button>
            <Button variant="secondary" onClick={() => void handleSignOut()}>
              {t('auth.signOut')}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (pendingMigration) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Modal
          open
          title={t('household.migrateTitle')}
          onClose={migrating ? () => {} : handleStartEmpty}
          footer={
            <>
              <Button
                variant="secondary"
                disabled={migrating}
                onClick={handleStartEmpty}
              >
                {t('household.migrateNo')}
              </Button>
              <Button
                variant="primary"
                disabled={migrating}
                onClick={() => void handleMigrateLocal()}
              >
                {t('household.migrateYes')}
              </Button>
            </>
          }
        >
          <p className="text-base text-slate-800 leading-relaxed">
            {t('household.migrateBody', {
              count: pendingMigration.snapshot.transactions.length,
            })}
          </p>
        </Modal>
      </div>
    );
  }

  if (!household || !cloudRepo) {
    return (
      <HouseholdSetupScreen
        client={cloudClient}
        email={session.user.email ?? null}
        onHouseholdCreated={handleHouseholdCreated}
        onHouseholdJoined={(joined) => setHousehold(joined)}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <AccountContext.Provider value={accountValue}>
      <BudgetProvider key={household.householdId} repository={cloudRepo}>
        {children}
      </BudgetProvider>
    </AccountContext.Provider>
  );
};
