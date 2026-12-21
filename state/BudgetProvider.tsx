import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AssistantService } from '../core/assistant/AssistantService';
import { RuleBasedAssistant } from '../core/assistant/RuleBasedAssistant';
import {
  getEffectiveTodayForMonth,
  getIsoWeekKey,
  getLocalToday,
} from '../core/dates';
import { computeMonthSummary, MonthSummary } from '../core/engine/summary';
import { BudgetRepository, RepositoryMode } from '../core/repository/BudgetRepository';
import { parseBudgetJson, toBudgetJson } from '../core/repository/budgetJson';
import { PreferencesStore } from '../core/repository/PreferencesStore';
import {
  createEmptyBudgetData,
  createGoldenSeed,
  GOLDEN_SEED_MONTH,
  GOLDEN_SEED_TODAY,
  isGoldenSeedData,
} from '../core/seed/goldenSeed';
import {
  A3Notes,
  BudgetData,
  Category,
  Countermeasure,
  Transaction,
} from '../core/types';
import { t } from '../i18n/t';
import { Button } from '../shared/ui/Button';
import { Card } from '../shared/ui/Card';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface BudgetContextValue {
  data: BudgetData;
  repositoryMode: RepositoryMode;
  selectedMonth: string;
  effectiveToday: string;
  summary: MonthSummary;
  isSeedMode: boolean;
  presentationMode: boolean;
  lastMemberId: string | null;
  showWeeklySummaryCard: boolean;
  toast: ToastMessage | null;
  assistantService: AssistantService;
  setSelectedMonth: (month: string) => void;
  togglePresentationMode: () => void;
  setLastMemberId: (memberId: string | null) => void;
  dismissWeeklySummary: () => void;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
  addTransaction: (input: Omit<Transaction, 'id' | 'householdId' | 'createdAt'>) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  upsertCategory: (input: Omit<Category, 'id' | 'householdId'> & { id?: string }) => void;
  deleteCategory: (id: string) => boolean;
  updateHousehold: (name: string, monthlySavingsGoalMinor: number) => void;
  addMember: (name: string) => void;
  removeMember: (id: string) => void;
  upsertMeasure: (
    input: Omit<Countermeasure, 'id' | 'householdId'> & { id?: string }
  ) => void;
  deleteMeasure: (id: string) => void;
  saveA3Notes: (notes: Omit<A3Notes, 'householdId'>) => void;
  loadSeed: () => Promise<boolean>;
  clearAll: () => Promise<boolean>;
  importJson: (text: string) => Promise<boolean>;
  exportJson: () => string;
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

const defaultAssistant: AssistantService = new RuleBasedAssistant();

function nextId(): string {
  return crypto.randomUUID();
}

export interface BudgetProviderProps {
  repository: BudgetRepository;
  children: React.ReactNode;
}

export const BudgetProvider: React.FC<BudgetProviderProps> = ({
  repository,
  children,
}) => {
  const [data, setData] = useState<BudgetData | null>(null);
  const dataRef = useRef<BudgetData | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getLocalToday().slice(0, 7)
  );
  const [lastMemberId, setLastMemberIdState] = useState<string | null>(() =>
    PreferencesStore.getLastMemberId()
  );

  const [showWeeklySummaryCard, setShowWeeklySummaryCard] = useState<boolean>(() => {
    const currentWeek = getIsoWeekKey(getLocalToday());
    const lastSeen = PreferencesStore.getLastSeenWeek();
    if (lastSeen !== currentWeek) {
      PreferencesStore.setLastSeenWeek(currentWeek);
      return true;
    }
    return false;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [presentationMode, setPresentationMode] = useState<boolean>(() =>
    PreferencesStore.getPresentationMode()
  );

  useEffect(() => {
    document.documentElement.classList.toggle('presentation-mode', presentationMode);
  }, [presentationMode]);

  const loadInitial = useCallback(async () => {
    setLoadFailed(false);
    try {
      const loaded = await repository.load();
      dataRef.current = loaded;
      setData(loaded);
      setSelectedMonth(
        isGoldenSeedData(loaded) ? GOLDEN_SEED_MONTH : getLocalToday().slice(0, 7)
      );
      const savedMember = PreferencesStore.getLastMemberId();
      const memberValid = savedMember && loaded.members.some((m) => m.id === savedMember);
      setLastMemberIdState(memberValid ? savedMember : (loaded.members[0]?.id ?? null));
    } catch {
      setLoadFailed(true);
    }
  }, [repository]);

  useEffect(() => {
    dataRef.current = null;
    setData(null);
    void loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (repository.mode !== 'cloud') {
      return;
    }
    let active = true;
    let refreshing = false;

    const refresh = () => {
      if (refreshing || !dataRef.current) {
        return;
      }
      refreshing = true;
      repository
        .load()
        .then((fresh) => {
          if (!active) {
            return;
          }
          dataRef.current = fresh;
          setData(fresh);
        })
        .catch(() => {
          // sessizce yoksay: ağ geçici olarak kesik olabilir
        })
        .finally(() => {
          refreshing = false;
        });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    const onFocus = () => {
      refresh();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
    };
  }, [repository]);

  const togglePresentationMode = useCallback(() => {
    setPresentationMode((prev) => {
      const next = !prev;
      PreferencesStore.setPresentationMode(next);
      return next;
    });
  }, []);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = nextId();
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3500);
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  const commit = useCallback(
    (updater: (prev: BudgetData) => BudgetData) => {
      const prev = dataRef.current;
      if (!prev) {
        return;
      }
      const next = updater(prev);
      dataRef.current = next;
      setData(next);
      repository.persist(prev, next).catch(async () => {
        showToast(t('cloud.saveFailed'), 'error');
        const fresh = await repository.load();
        dataRef.current = fresh;
        setData(fresh);
      });
    },
    [repository, showToast]
  );

  const isSeedMode = useMemo(() => (data ? isGoldenSeedData(data) : false), [data]);

  const effectiveToday = useMemo(() => {
    const baseToday = isSeedMode ? GOLDEN_SEED_TODAY : getLocalToday();
    return getEffectiveTodayForMonth(selectedMonth, baseToday);
  }, [isSeedMode, selectedMonth]);

  const summary = useMemo(
    () => (data ? computeMonthSummary(data, effectiveToday) : null),
    [data, effectiveToday]
  );

  const setLastMemberId = useCallback((memberId: string | null) => {
    setLastMemberIdState(memberId);
    PreferencesStore.setLastMemberId(memberId);
  }, []);

  const dismissWeeklySummary = useCallback(() => {
    setShowWeeklySummaryCard(false);
  }, []);

  const addTransaction = useCallback(
    (input: Omit<Transaction, 'id' | 'householdId' | 'createdAt'>) => {
      if (input.memberId) {
        setLastMemberId(input.memberId);
      }
      commit((prev) => ({
        ...prev,
        transactions: [
          {
            ...input,
            id: nextId(),
            householdId: prev.household.id,
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }));
    },
    [commit, setLastMemberId]
  );

  const updateTransaction = useCallback(
    (tx: Transaction) => {
      commit((prev) => ({
        ...prev,
        transactions: prev.transactions.map((item) => (item.id === tx.id ? tx : item)),
      }));
    },
    [commit]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((item) => item.id !== id),
      }));
    },
    [commit]
  );

  const upsertCategory = useCallback(
    (input: Omit<Category, 'id' | 'householdId'> & { id?: string }) => {
      commit((prev) => {
        const limit = input.direction === 'income' ? 0 : Math.max(0, input.monthlyLimitMinor);
        if (input.id) {
          return {
            ...prev,
            categories: prev.categories.map((c) =>
              c.id === input.id
                ? {
                    ...c,
                    name: input.name.trim(),
                    emoji: input.emoji.trim() || '📦',
                    kind: input.kind,
                    direction: input.direction,
                    monthlyLimitMinor: limit,
                  }
                : c
            ),
          };
        }
        return {
          ...prev,
          categories: [
            ...prev.categories,
            {
              id: nextId(),
              householdId: prev.household.id,
              name: input.name.trim(),
              emoji: input.emoji.trim() || '📦',
              kind: input.kind,
              direction: input.direction,
              monthlyLimitMinor: limit,
            },
          ],
        };
      });
    },
    [commit]
  );

  const deleteCategory = useCallback(
    (id: string): boolean => {
      const current = dataRef.current;
      if (!current) {
        return false;
      }
      const hasTxs = current.transactions.some((tx) => tx.categoryId === id);
      if (hasTxs) {
        return false;
      }
      commit((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
      }));
      return true;
    },
    [commit]
  );

  const updateHousehold = useCallback(
    (name: string, monthlySavingsGoalMinor: number) => {
      commit((prev) => ({
        ...prev,
        household: {
          ...prev.household,
          name: name.trim() || prev.household.name,
          monthlySavingsGoalMinor: Math.max(0, monthlySavingsGoalMinor),
        },
      }));
    },
    [commit]
  );

  const addMember = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) {
        return;
      }
      commit((prev) => ({
        ...prev,
        members: [
          ...prev.members,
          { id: nextId(), householdId: prev.household.id, name: trimmed },
        ],
      }));
    },
    [commit]
  );

  const removeMember = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== id),
      }));
    },
    [commit]
  );

  const upsertMeasure = useCallback(
    (input: Omit<Countermeasure, 'id' | 'householdId'> & { id?: string }) => {
      commit((prev) => {
        if (input.id) {
          return {
            ...prev,
            countermeasures: prev.countermeasures.map((cm) =>
              cm.id === input.id
                ? { ...cm, ...input, id: cm.id, householdId: prev.household.id }
                : cm
            ),
          };
        }
        return {
          ...prev,
          countermeasures: [
            ...prev.countermeasures,
            {
              ...input,
              id: nextId(),
              householdId: prev.household.id,
            },
          ],
        };
      });
    },
    [commit]
  );

  const deleteMeasure = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        countermeasures: prev.countermeasures.filter((cm) => cm.id !== id),
      }));
    },
    [commit]
  );

  const saveA3Notes = useCallback(
    (notes: Omit<A3Notes, 'householdId'>) => {
      commit((prev) => {
        const exists = prev.a3Notes.some((n) => n.month === notes.month);
        const full: A3Notes = { ...notes, householdId: prev.household.id };
        return {
          ...prev,
          a3Notes: exists
            ? prev.a3Notes.map((n) => (n.month === notes.month ? full : n))
            : [...prev.a3Notes, full],
        };
      });
    },
    [commit]
  );

  const loadSeed = useCallback(async (): Promise<boolean> => {
    try {
      const saved = await repository.replaceAll(createGoldenSeed());
      dataRef.current = saved;
      setData(saved);
      setSelectedMonth(GOLDEN_SEED_MONTH);
      setLastMemberId(saved.members[0]?.id ?? null);
      setShowWeeklySummaryCard(true);
      return true;
    } catch {
      showToast(t('cloud.saveFailed'), 'error');
      return false;
    }
  }, [repository, setLastMemberId, showToast]);

  const clearAll = useCallback(async (): Promise<boolean> => {
    try {
      const saved = await repository.replaceAll(createEmptyBudgetData());
      dataRef.current = saved;
      setData(saved);
      setSelectedMonth(getLocalToday().slice(0, 7));
      setLastMemberId(saved.members[0]?.id ?? null);
      return true;
    } catch {
      showToast(t('cloud.saveFailed'), 'error');
      return false;
    }
  }, [repository, setLastMemberId, showToast]);

  const importJson = useCallback(
    async (text: string): Promise<boolean> => {
      let parsed: BudgetData;
      try {
        parsed = parseBudgetJson(text);
      } catch {
        return false;
      }
      try {
        const saved = await repository.replaceAll(parsed);
        dataRef.current = saved;
        setData(saved);
        if (isGoldenSeedData(saved)) {
          setSelectedMonth(GOLDEN_SEED_MONTH);
        }
        setLastMemberId(saved.members[0]?.id ?? null);
        return true;
      } catch {
        showToast(t('cloud.saveFailed'), 'error');
        return false;
      }
    },
    [repository, setLastMemberId, showToast]
  );

  const exportJson = useCallback(() => {
    const current = dataRef.current;
    return current ? toBudgetJson(current) : '';
  }, []);

  if (!data || !summary) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
        <Card padding="lg" className="w-full max-w-md text-center space-y-4">
          {loadFailed ? (
            <>
              <p className="text-lg font-bold text-slate-900">{t('cloud.loadFailed')}</p>
              <div className="flex justify-center">
                <Button variant="primary" onClick={() => void loadInitial()}>
                  {t('cloud.retry')}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-lg font-semibold text-slate-800">{t('cloud.loading')}</p>
          )}
        </Card>
      </div>
    );
  }

  const value: BudgetContextValue = {
    data,
    repositoryMode: repository.mode,
    selectedMonth,
    effectiveToday,
    summary,
    isSeedMode,
    presentationMode,
    lastMemberId,
    showWeeklySummaryCard,
    toast,
    assistantService: defaultAssistant,
    setSelectedMonth,
    togglePresentationMode,
    setLastMemberId,
    dismissWeeklySummary,
    showToast,
    clearToast,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertCategory,
    deleteCategory,
    updateHousehold,
    addMember,
    removeMember,
    upsertMeasure,
    deleteMeasure,
    saveA3Notes,
    loadSeed,
    clearAll,
    importJson,
    exportJson,
  };

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
};

export function useBudget(): BudgetContextValue {
  const ctx = useContext(BudgetContext);
  if (!ctx) {
    throw new Error('useBudget must be used within BudgetProvider');
  }
  return ctx;
}
