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
import {
  generateSalt,
  hashPasswordSalted,
  timingSafeEqual,
  verifyPassword,
} from '../utils/auth';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface PlanivaContextValue {
  isHydrated: boolean;
  profile: StudentProfile;
  user: RegisteredUser | null;
  isAuthenticated: boolean;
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

  // Festival plan actions
  addFestival: (data: Omit<Festival, 'id'>) => Festival;
  updateFestival: (id: string, patch: Partial<Omit<Festival, 'id'>>) => void;
  deleteFestival: (id: string) => void;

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

  // Checklist / festival task actions
  addChecklistItem: (
    title: string,
    group: ChecklistGroup,
    description?: string,
    festivalName?: string
  ) => void;
  updateChecklistItem: (
    id: string,
    patch: Partial<Omit<ChecklistItem, 'id'>>
  ) => void;
  toggleChecklistItem: (id: string) => void;
  deleteChecklistItem: (id: string) => void;
  resetChecklistChecks: () => void;

  // Account authentication
  registerUser: (name: string, email: string, password: string) => void;
  loginUser: (
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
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

  const addFestival = useCallback((data: Omit<Festival, 'id'>): Festival => {
    const newFestival: Festival = {
      ...data,
      id: makeId('fest'),
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      festivals: [...prev.festivals, newFestival],
    }));
    return newFestival;
  }, []);

  const updateFestival = useCallback(
    (id: string, patch: Partial<Omit<Festival, 'id'>>) => {
      setState((prev) => {
        const existing = prev.festivals.find((f) => f.id === id);
        if (!existing) return prev;
        const oldName = existing.name;
        const newName = patch.name ?? oldName;
        return {
          ...prev,
          festivals: prev.festivals.map((f) =>
            f.id === id ? { ...f, ...patch } : f
          ),
          // Keep linked events synchronized if the festival is renamed
          events:
            oldName !== newName
              ? prev.events.map((e) =>
                  e.festivalName.trim().toLowerCase() ===
                  oldName.trim().toLowerCase()
                    ? { ...e, festivalName: newName }
                    : e
                )
              : prev.events,
        };
      });
    },
    []
  );

  const deleteFestival = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      festivals: prev.festivals.filter((f) => f.id !== id),
    }));
  }, []);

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
    (
      title: string,
      group: ChecklistGroup,
      description = '',
      festivalName?: string
    ) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const cleanFest = festivalName?.trim();
      const newItem: ChecklistItem = {
        id: makeId('chk'),
        title: trimmed,
        description: description.trim(),
        group,
        festivalName: cleanFest || undefined,
        done: false,
      };
      setState((prev) => ({
        ...prev,
        checklist: [...prev.checklist, newItem],
      }));
    },
    []
  );

  const updateChecklistItem = useCallback(
    (id: string, patch: Partial<Omit<ChecklistItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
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
      const salt = generateSalt(16);
      const newUser: RegisteredUser = {
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashPasswordSalted(password, salt),
        passwordSalt: salt,
        registeredAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        user: newUser,
        isAuthenticated: true,
        profile: {
          ...prev.profile,
          studentName: cleanName || prev.profile.studentName,
        },
      }));
    },
    []
  );

  const loginUser = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const cleanEmail = email.trim().toLowerCase();
      const currentUser = state.user;
      if (!currentUser) {
        return {
          ok: false,
          error: 'No registered account found on this device. Please create one first.',
        };
      }
      const emailMatches = timingSafeEqual(
        cleanEmail,
        currentUser.email.trim().toLowerCase()
      );
      const passwordMatches = verifyPassword(
        password,
        currentUser.passwordHash,
        currentUser.passwordSalt
      );
      if (!emailMatches || !passwordMatches) {
        return {
          ok: false,
          error: 'Invalid email or password.',
        };
      }
      // Transparently upgrade legacy Prompt 3 unsalted hash on successful login
      const nextUser: RegisteredUser = currentUser.passwordSalt
        ? currentUser
        : (() => {
            const salt = generateSalt(16);
            return {
              ...currentUser,
              passwordSalt: salt,
              passwordHash: hashPasswordSalted(password, salt),
            };
          })();

      setState((prev) => ({
        ...prev,
        user: nextUser,
        isAuthenticated: true,
        profile: {
          ...prev.profile,
          studentName: nextUser.name || prev.profile.studentName,
        },
      }));
      return { ok: true };
    },
    [state.user]
  );

  const signOutUser = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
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
        category:
          evt.category === 'Cultural' ||
          evt.category === 'Traditional' ||
          evt.category === 'Native' ||
          evt.category === 'Music' ||
          evt.category === 'Tech'
            ? evt.category
            : 'Campus',
        tagline: `Events at ${evt.venue}`,
        description: `Student-added festival featuring ${evt.title} and surrounding activities at ${evt.venue}.`,
        campus: state.profile.campusName,
        startDate: evt.date,
        endDate: evt.date,
        themeColor: '#1E293B',
        accentColor: '#FF5A36',
        icon: 'planet',
        history: `${evt.festivalName.trim()} is a community-added festival bringing students together around ${evt.category.toLowerCase()} moments and shared experiences.`,
        importance:
          'Celebrates creativity, friendship, and active student participation across campus.',
        traditions: [
          'Gathering together at the featured venue with friends',
          'Sharing highlights and photos from the lineup',
        ],
        celebrations: [
          `${evt.title} and surrounding community activities`,
          'Casual meetups, music, and student-led showcases',
        ],
        culturalTip: `Check ${evt.venue} early and keep your student ID handy.`,
      });
    }
    return [...state.festivals, ...extras];
  }, [state.festivals, state.events, state.profile.campusName]);

  const value = useMemo<PlanivaContextValue>(
    () => ({
      isHydrated,
      profile: state.profile,
      user: state.user,
      isAuthenticated: state.isAuthenticated,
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
      addFestival,
      updateFestival,
      deleteFestival,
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
      updateChecklistItem,
      toggleChecklistItem,
      deleteChecklistItem,
      resetChecklistChecks,
      registerUser,
      loginUser,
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
      addFestival,
      updateFestival,
      deleteFestival,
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
      updateChecklistItem,
      toggleChecklistItem,
      deleteChecklistItem,
      resetChecklistChecks,
      registerUser,
      loginUser,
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
