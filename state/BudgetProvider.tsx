import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AssistantService } from '../core/assistant/AssistantService';
import { RuleBasedAssistant } from '../core/assistant/RuleBasedAssistant';
import {
  getEffectiveTodayForMonth,
  getIsoWeekKey,
  getLocalToday,
} from '../core/dates';
import { computeMonthSummary, MonthSummary } from '../core/engine/summary';
import { BudgetRepository } from '../core/repository/BudgetRepository';
import { LocalStorageRepository } from '../core/repository/LocalStorageRepository';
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

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface BudgetContextValue {
  data: BudgetData;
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
  loadSeed: () => void;
  clearAll: () => void;
  importJson: (text: string) => boolean;
  exportJson: () => string;
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

const defaultRepository: BudgetRepository = new LocalStorageRepository();
const defaultAssistant: AssistantService = new RuleBasedAssistant();

function nextId(): string {
  return crypto.randomUUID();
}

export const BudgetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<BudgetData>(() => defaultRepository.load());

  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const initial = defaultRepository.load();
    return isGoldenSeedData(initial) ? GOLDEN_SEED_MONTH : getLocalToday().slice(0, 7);
  });

  const [lastMemberId, setLastMemberIdState] = useState<string | null>(() => {
    const saved = defaultRepository.getLastMemberId();
    if (saved) {
      return saved;
    }
    const initial = defaultRepository.load();
    return initial.members[0]?.id ?? null;
  });

  const [showWeeklySummaryCard, setShowWeeklySummaryCard] = useState<boolean>(() => {
    const currentWeek = getIsoWeekKey(getLocalToday());
    const lastSeen = defaultRepository.getLastSeenWeek();
    if (lastSeen !== currentWeek) {
      defaultRepository.setLastSeenWeek(currentWeek);
      return true;
    }
    return false;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [presentationMode, setPresentationMode] = useState<boolean>(() =>
    defaultRepository.getPresentationMode()
  );

  useEffect(() => {
    document.documentElement.classList.toggle('presentation-mode', presentationMode);
  }, [presentationMode]);

  const togglePresentationMode = useCallback(() => {
    setPresentationMode((prev) => {
      const next = !prev;
      defaultRepository.setPresentationMode(next);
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

  const commit = useCallback((updater: (prev: BudgetData) => BudgetData) => {
    setData((prev) => {
      const next = updater(prev);
      defaultRepository.save(next);
      return next;
    });
  }, []);

  const isSeedMode = useMemo(() => isGoldenSeedData(data), [data]);

  const effectiveToday = useMemo(() => {
    const baseToday = isSeedMode ? GOLDEN_SEED_TODAY : getLocalToday();
    return getEffectiveTodayForMonth(selectedMonth, baseToday);
  }, [isSeedMode, selectedMonth]);

  const summary = useMemo(
    () => computeMonthSummary(data, effectiveToday),
    [data, effectiveToday]
  );

  const setLastMemberId = useCallback((memberId: string | null) => {
    setLastMemberIdState(memberId);
    defaultRepository.setLastMemberId(memberId);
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
      const hasTxs = data.transactions.some((tx) => tx.categoryId === id);
      if (hasTxs) {
        return false;
      }
      commit((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
      }));
      return true;
    },
    [commit, data.transactions]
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
              cm.id === input.id ? { ...cm, ...input, id: cm.id, householdId: prev.household.id } : cm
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

  const loadSeed = useCallback(() => {
    const seed = createGoldenSeed();
    defaultRepository.save(seed);
    setData(seed);
    setSelectedMonth(GOLDEN_SEED_MONTH);
    setLastMemberId(seed.members[0]?.id ?? null);
    setShowWeeklySummaryCard(true);
  }, [setLastMemberId]);

  const clearAll = useCallback(() => {
    const empty = createEmptyBudgetData();
    defaultRepository.save(empty);
    setData(empty);
    setSelectedMonth(getLocalToday().slice(0, 7));
    setLastMemberId(empty.members[0]?.id ?? null);
  }, [setLastMemberId]);

  const importJson = useCallback(
    (text: string): boolean => {
      try {
        const imported = defaultRepository.importJson(text);
        setData(imported);
        if (isGoldenSeedData(imported)) {
          setSelectedMonth(GOLDEN_SEED_MONTH);
        }
        setLastMemberId(imported.members[0]?.id ?? null);
        return true;
      } catch {
        return false;
      }
    },
    [setLastMemberId]
  );

  const exportJson = useCallback(() => defaultRepository.exportJson(), []);

  const value: BudgetContextValue = {
    data,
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
