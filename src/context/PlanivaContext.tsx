import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import {
  ChecklistGroup,
  ChecklistItem,
  ExpenseItem,
  Festival,
  FestivalEvent,
  PlanivaState,
  RegisteredUser,
  RsvpStatus,
  StudentProfile,
} from '../types';
import { createSeedState } from '../data/seed';
import { loadPlanivaState, savePlanivaState } from '../utils/storage';
import { detectClashes, addDaysISO } from '../utils/date';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Simple local-only non-cryptographic digest so raw passwords are not stored in AsyncStorage */
function hashPasswordDemo(password: string): string {
  let hash = 2166136261;
  for (let i = 0; i < password.length; i++) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo-${(hash >>> 0).toString(16)}`;
}

interface PlanivaContextValue {
  isHydrated: boolean;
  profile: StudentProfile;
  user: RegisteredUser | null;
  festivals: Festival[];
  events: FestivalEvent[];
  expenses: ExpenseItem[];
  checklist: ChecklistItem[];
  clashMap: Record<string, string[]>;
  totalSpent: number;
  budgetRemaining: number;
  goingCount: number;
  savedCount: number;
  checklistDoneCount: number;

  // Event actions
  addEvent: (data: Omit<FestivalEvent, 'id'>) => void;
  updateEvent: (id: string, patch: Partial<Omit<FestivalEvent, 'id'>>) => void;
  deleteEvent: (id: string) => void;
  setEventRsvp: (id: string, rsvp: RsvpStatus) => void;
  cycleEventRsvp: (id: string) => void;

  // Expense actions
  addExpense: (data: Omit<ExpenseItem, 'id'>) => void;
  updateExpense: (id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => void;
  deleteExpense: (id: string) => void;
  logEventTicketExpense: (event: FestivalEvent) => boolean;

  // Checklist actions
  addChecklistItem: (title: string, group: ChecklistGroup) => void;
  toggleChecklistItem: (id: string) => void;
  deleteChecklistItem: (id: string) => void;
  resetChecklistChecks: () => void;

  // Account registration
  registerUser: (name: string, email: string, password: string) => void;
  signOutUser: () => void;

  // Profile & reset
  updateProfile: (patch: Partial<StudentProfile>) => void;
  resetAllData: () => void;
}

const PlanivaContext = createContext<PlanivaContextValue | null>(null);

export const PlanivaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PlanivaState>(() => createSeedState());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    loadPlanivaState().then((loaded) => {
      if (!active) return;
      if (loaded) {
        setState(loaded);
      }
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    savePlanivaState(state);
  }, [state, isHydrated]);

  const addEvent = useCallback((data: Omit<FestivalEvent, 'id'>) => {
    const newEvent: FestivalEvent = { ...data, id: makeId('evt') };
    setState((prev) => ({
      ...prev,
      events: [...prev.events, newEvent],
    }));
  }, []);

  const updateEvent = useCallback(
    (id: string, patch: Partial<Omit<FestivalEvent, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((evt) =>
          evt.id === id ? { ...evt, ...patch } : evt
        ),
      }));
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((evt) => evt.id !== id),
    }));
  }, []);

  const setEventRsvp = useCallback((id: string, rsvp: RsvpStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((evt) =>
        evt.id === id ? { ...evt, rsvp } : evt
      ),
    }));
  }, []);

  const cycleEventRsvp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((evt) => {
        if (evt.id !== id) return evt;
        const next: RsvpStatus =
          evt.rsvp === 'none'
            ? 'interested'
            : evt.rsvp === 'interested'
              ? 'going'
              : 'none';
        return { ...evt, rsvp: next };
      }),
    }));
  }, []);

  const addExpense = useCallback((data: Omit<ExpenseItem, 'id'>) => {
    const newExp: ExpenseItem = { ...data, id: makeId('exp') };
    setState((prev) => ({
      ...prev,
      expenses: [newExp, ...prev.expenses],
    }));
  }, []);

  const updateExpense = useCallback(
    (id: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((exp) =>
          exp.id === id ? { ...exp, ...patch } : exp
        ),
      }));
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((exp) => exp.id !== id),
    }));
  }, []);

  const logEventTicketExpense = useCallback(
    (event: FestivalEvent): boolean => {
      if (event.price <= 0) return false;
      const alreadyExists = state.expenses.some(
        (exp) => exp.linkedEventId === event.id
      );
      if (alreadyExists) return false;
      const newExp: ExpenseItem = {
        id: makeId('exp'),
        title: `${event.title} ticket`,
        amount: event.price,
        category: 'Tickets',
        date: addDaysISO(0),
        note: event.festivalName,
        linkedEventId: event.id,
      };
      setState((prev) => {
        if (prev.expenses.some((exp) => exp.linkedEventId === event.id)) {
          return prev;
        }
        return {
          ...prev,
          expenses: [newExp, ...prev.expenses],
        };
      });
      return true;
    },
    [state.expenses]
  );

  const addChecklistItem = useCallback(
    (title: string, group: ChecklistGroup) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newItem: ChecklistItem = {
        id: makeId('chk'),
        title: trimmed,
        group,
        done: false,
      };
      setState((prev) => ({
        ...prev,
        checklist: [...prev.checklist, newItem],
      }));
    },
    []
  );

  const toggleChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    }));
  }, []);

  const deleteChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((item) => item.id !== id),
    }));
  }, []);

  const resetChecklistChecks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) => ({ ...item, done: false })),
    }));
  }, []);

  const registerUser = useCallback(
    (name: string, email: string, password: string) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const newUser: RegisteredUser = {
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashPasswordDemo(password),
        registeredAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        user: newUser,
        profile: {
          ...prev.profile,
          studentName: cleanName || prev.profile.studentName,
        },
      }));
    },
    []
  );

  const signOutUser = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: null,
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    setState(createSeedState());
  }, []);

  const clashMap = useMemo(() => detectClashes(state.events), [state.events]);

  const totalSpent = useMemo(
    () => state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [state.expenses]
  );

  const budgetRemaining = state.profile.budgetLimit - totalSpent;

  const goingCount = useMemo(
    () => state.events.filter((e) => e.rsvp === 'going').length,
    [state.events]
  );

  const savedCount = useMemo(
    () => state.events.filter((e) => e.rsvp !== 'none').length,
    [state.events]
  );

  const checklistDoneCount = useMemo(
    () => state.checklist.filter((c) => c.done).length,
    [state.checklist]
  );

  const derivedFestivals = useMemo<Festival[]>(() => {
    const knownNames = new Set(
      state.festivals.map((f) => f.name.trim().toLowerCase())
    );
    const extras: Festival[] = [];
    for (const evt of state.events) {
      const key = evt.festivalName.trim().toLowerCase();
      if (!key || knownNames.has(key)) continue;
      knownNames.add(key);
      extras.push({
        id: `fest-custom-${key.replace(/[^a-z0-9]+/g, '-')}`,
        name: evt.festivalName.trim(),
        tagline: `Events at ${evt.venue}`,
        campus: state.profile.campusName,
        startDate: evt.date,
        endDate: evt.date,
        themeColor: '#1E293B',
        accentColor: '#FF5A36',
        icon: 'planet',
      });
    }
    return [...state.festivals, ...extras];
  }, [state.festivals, state.events, state.profile.campusName]);

  const value = useMemo<PlanivaContextValue>(
    () => ({
      isHydrated,
      profile: state.profile,
      user: state.user,
      festivals: derivedFestivals,
      events: state.events,
      expenses: state.expenses,
      checklist: state.checklist,
      clashMap,
      totalSpent,
      budgetRemaining,
      goingCount,
      savedCount,
      checklistDoneCount,
      addEvent,
      updateEvent,
      deleteEvent,
      setEventRsvp,
      cycleEventRsvp,
      addExpense,
      updateExpense,
      deleteExpense,
      logEventTicketExpense,
      addChecklistItem,
      toggleChecklistItem,
      deleteChecklistItem,
      resetChecklistChecks,
      registerUser,
      signOutUser,
      updateProfile,
      resetAllData,
    }),
    [
      isHydrated,
      state,
      derivedFestivals,
      clashMap,
      totalSpent,
      budgetRemaining,
      goingCount,
      savedCount,
      checklistDoneCount,
      addEvent,
      updateEvent,
      deleteEvent,
      setEventRsvp,
      cycleEventRsvp,
      addExpense,
      updateExpense,
      deleteExpense,
      logEventTicketExpense,
      addChecklistItem,
      toggleChecklistItem,
      deleteChecklistItem,
      resetChecklistChecks,
      registerUser,
      signOutUser,
      updateProfile,
      resetAllData,
    ]
  );

  return (
    <PlanivaContext.Provider value={value}>{children}</PlanivaContext.Provider>
  );
};

export function usePlaniva(): PlanivaContextValue {
  const ctx = useContext(PlanivaContext);
  if (!ctx) {
    throw new Error('usePlaniva must be used inside PlanivaProvider');
  }
  return ctx;
}
