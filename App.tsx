import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PlanivaProvider, usePlaniva } from './src/context/PlanivaContext';
import { ExpenseItem, Festival, FestivalEvent, TabKey } from './src/types';
import { colors, radius, shadowFloating } from './src/theme';
import { BottomTabBar } from './src/components/BottomTabBar';
import { PlanivaLogo } from './src/components/PlanivaLogo';
import { EventDetailModal } from './src/components/EventDetailModal';
import { FestivalSearchModal } from './src/components/FestivalSearchModal';
import { FestivalPlanFormModal } from './src/components/FestivalPlanFormModal';
import { EventFormModal } from './src/components/EventFormModal';
import { ExpenseFormModal } from './src/components/ExpenseFormModal';
import { SettingsModal } from './src/components/SettingsModal';
import { ConfirmModal } from './src/components/ConfirmModal';
import { HomeScreen } from './src/screens/HomeScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { FestivalDetailScreen } from './src/screens/FestivalDetailScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { BudgetScreen } from './src/screens/BudgetScreen';
import { ChecklistScreen } from './src/screens/ChecklistScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { LoginScreen } from './src/screens/LoginScreen';

type ConfirmState = {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
} | null;

const PlanivaShell: React.FC = () => {
  const {
    isHydrated,
    profile,
    user,
    isAuthenticated,
    festivals,
    events,
    expenses,
    checklist,
    clashMap,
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
    registerUser,
    loginUser,
    signOutUser,
    updateProfile,
    resetAllData,
  } = usePlaniva();

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedInfoFestival, setSelectedInfoFestival] = useState<Festival | null>(null);
  const [festivalPlanFormVisible, setFestivalPlanFormVisible] = useState(false);
  const [editingFestival, setEditingFestival] = useState<Festival | null>(null);
  const [searchVisible, setSearchVisible] = useState(false);
  const [focusedFestivalName, setFocusedFestivalName] = useState<string | null>(null);
  const [defaultFestivalName, setDefaultFestivalName] = useState<string | undefined>(undefined);
  const [authScreen, setAuthScreen] = useState<'login' | 'register' | null>(null);
  const [hasDismissedAuth, setHasDismissedAuth] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventFormVisible, setEventFormVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<FestivalEvent | null>(null);
  const [defaultEventDate, setDefaultEventDate] = useState<string | undefined>(undefined);

  const [expenseFormVisible, setExpenseFormVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  };

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const hasLinkedExpense = useMemo(() => {
    if (!selectedEvent) return false;
    return expenses.some((exp) => exp.linkedEventId === selectedEvent.id);
  }, [expenses, selectedEvent]);

  const openAddEvent = (date?: string, festivalName?: string) => {
    setEditingEvent(null);
    setDefaultEventDate(date);
    setDefaultFestivalName(festivalName);
    setEventFormVisible(true);
  };

  const openEditEvent = (event: FestivalEvent) => {
    setSelectedEventId(null);
    setEditingEvent(event);
    setDefaultEventDate(event.date);
    setEventFormVisible(true);
  };

  const openAddExpense = () => {
    setEditingExpense(null);
    setExpenseFormVisible(true);
  };

  const openEditExpense = (expense: ExpenseItem) => {
    setEditingExpense(expense);
    setExpenseFormVisible(true);
  };

  const handleEventSubmit = (
    data: Omit<FestivalEvent, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateEvent(existingId, data);
      showToast('Event updated');
    } else {
      addEvent(data);
      showToast('Added to festival lineup');
    }
  };

  const handleExpenseSubmit = (
    data: Omit<ExpenseItem, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateExpense(existingId, data);
      showToast('Expense updated');
    } else {
      addExpense(data);
      showToast('Expense logged in Budget');
    }
  };

  const openCreateFestival = () => {
    setEditingFestival(null);
    setFestivalPlanFormVisible(true);
  };

  const openEditFestival = (festival: Festival) => {
    setEditingFestival(festival);
    setFestivalPlanFormVisible(true);
  };

  const handleFestivalPlanSubmit = (
    data: Omit<Festival, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateFestival(existingId, data);
      setSelectedInfoFestival({ ...data, id: existingId });
      showToast('Festival plan updated');
    } else {
      const created = addFestival(data);
      setSelectedInfoFestival(created);
      showToast('Festival plan created!');
    }
  };

  const handleRequestDeleteFestival = (festival: Festival) => {
    setConfirmState({
      title: 'Delete festival plan?',
      message: `Remove "${festival.name}" from your festival plans?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        deleteFestival(festival.id);
        setSelectedInfoFestival(null);
        setConfirmState(null);
        showToast('Festival plan deleted');
      },
    });
  };

  const handleRequestDeleteEvent = (event: FestivalEvent) => {
    setConfirmState({
      title: 'Delete event?',
      message: `Remove "${event.title}" from your festival planner?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        deleteEvent(event.id);
        setSelectedEventId(null);
        setConfirmState(null);
        showToast('Event deleted');
      },
    });
  };

  const handleRequestDeleteExpense = (expense: ExpenseItem) => {
    setConfirmState({
      title: 'Delete expense?',
      message: `Remove "${expense.title}" (${profile.currencySymbol}${expense.amount}) from your budget?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () => {
        deleteExpense(expense.id);
        setConfirmState(null);
        showToast('Expense deleted');
      },
    });
  };

  const handleRequestResetData = () => {
    setSettingsVisible(false);
    setConfirmState({
      title: 'Reset sample data?',
      message:
        'This restores the default Aura Campus Fest lineup, budget expenses, and checklist.',
      confirmLabel: 'Reset',
      destructive: true,
      onConfirm: () => {
        resetAllData();
        setSelectedEventId(null);
        setConfirmState(null);
        showToast('Sample data restored');
      },
    });
  };

  if (!isHydrated) {
    return (
      <View style={styles.loadingScreen}>
        <PlanivaLogo size="lg" showTagline />
        <ActivityIndicator color={colors.primary} style={{ marginTop: 18 }} />
      </View>
    );
  }

  const effectiveAuthScreen: 'login' | 'register' | null =
    authScreen ?? (!isAuthenticated && !hasDismissedAuth ? 'login' : null);

  if (effectiveAuthScreen === 'login') {
    return (
      <View style={styles.outerShell}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <StatusBar style="dark" />
          <LoginScreen
            existingUser={user}
            onLogin={(email, password) => {
              const res = loginUser(email, password);
              if (res.ok) {
                setAuthScreen(null);
                setHasDismissedAuth(true);
                showToast('Signed in securely');
              }
              return res;
            }}
            onSwitchToRegister={() => setAuthScreen('register')}
            onSkip={() => {
              setAuthScreen(null);
              setHasDismissedAuth(true);
            }}
          />
        </SafeAreaView>
      </View>
    );
  }

  if (effectiveAuthScreen === 'register') {
    return (
      <View style={styles.outerShell}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <StatusBar style="dark" />
          <RegisterScreen
            existingUser={user}
            onRegister={(name, email, password) => {
              registerUser(name, email, password);
              setAuthScreen(null);
              setHasDismissedAuth(true);
              showToast(`Welcome, ${name}!`);
            }}
            onSwitchToLogin={() => setAuthScreen('login')}
            onSkip={() => {
              setAuthScreen(null);
              setHasDismissedAuth(true);
            }}
          />
        </SafeAreaView>
      </View>
    );
  }

  const pendingChecklistCount = Math.max(0, checklist.length - checklistDoneCount);
  const clashCount = Object.keys(clashMap).length;
  const showFab = activeTab === 'home' || activeTab === 'budget';

  return (
    <View style={styles.outerShell}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />

        <View style={styles.screenContainer}>
          {selectedInfoFestival ? (
            <FestivalDetailScreen
              festival={selectedInfoFestival}
              events={events}
              currencySymbol={profile.currencySymbol}
              clashMap={clashMap}
              onBack={() => setSelectedInfoFestival(null)}
              onEditFestival={openEditFestival}
              onDeleteFestival={handleRequestDeleteFestival}
              onOpenEvent={(evt) => setSelectedEventId(evt.id)}
              onToggleRsvp={(id) => cycleEventRsvp(id)}
              onAddEventForFestival={(fest) =>
                openAddEvent(fest.startDate, fest.name)
              }
            />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  onOpenEvent={(evt) => setSelectedEventId(evt.id)}
                  onOpenFestivalInfo={(fest) => setSelectedInfoFestival(fest)}
                  onCreateFestival={openCreateFestival}
                  onOpenSearch={() => setSearchVisible(true)}
                  onAddEvent={() => openAddEvent()}
                  onOpenSettings={() => setSettingsVisible(true)}
                  onOpenRegister={() =>
                    setAuthScreen(isAuthenticated ? 'register' : 'login')
                  }
                  onJumpToTab={setActiveTab}
                  focusedFestivalName={focusedFestivalName}
                  onClearFocusedFestival={() => setFocusedFestivalName(null)}
                />
              )}
              {activeTab === 'dashboard' && (
                <DashboardScreen
                  onOpenEvent={(evt) => setSelectedEventId(evt.id)}
                  onOpenFestivalInfo={(fest) => setSelectedInfoFestival(fest)}
                  onCreateFestival={openCreateFestival}
                  onOpenSearch={() => setSearchVisible(true)}
                  onJumpToTab={setActiveTab}
                  onOpenSettings={() => setSettingsVisible(true)}
                />
              )}
              {activeTab === 'schedule' && (
                <ScheduleScreen
                  onOpenEvent={(evt) => setSelectedEventId(evt.id)}
                  onAddEventForDate={(date) => openAddEvent(date)}
                />
              )}
              {activeTab === 'budget' && (
                <BudgetScreen
                  onAddExpense={openAddExpense}
                  onEditExpense={openEditExpense}
                  onRequestDeleteExpense={handleRequestDeleteExpense}
                  onOpenSettings={() => setSettingsVisible(true)}
                />
              )}
              {activeTab === 'checklist' && <ChecklistScreen />}

              {/* Floating Quick Add Button */}
              {showFab && (
                <Pressable
                  accessibilityLabel={
                    activeTab === 'budget' ? 'Add expense' : 'Add festival event'
                  }
                  onPress={() =>
                    activeTab === 'budget' ? openAddExpense() : openAddEvent()
                  }
                  style={({ pressed }) => [
                    styles.fab,
                    shadowFloating,
                    pressed && { transform: [{ scale: 0.94 }] },
                  ]}
                >
                  <Ionicons name="add" size={28} color="#FFFFFF" />
                </Pressable>
              )}
            </>
          )}

          {/* Toast Feedback Banner */}
          {toastMessage && (
            <View style={styles.toast} pointerEvents="none">
              <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </View>
          )}
        </View>

        {!selectedInfoFestival && (
          <BottomTabBar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            clashCount={clashCount}
            pendingChecklistCount={pendingChecklistCount}
          />
        )}

        {/* Modals */}
        <EventDetailModal
          visible={Boolean(selectedEvent)}
          event={selectedEvent}
          currencySymbol={profile.currencySymbol}
          clashTitles={selectedEvent ? clashMap[selectedEvent.id] ?? [] : []}
          hasLinkedExpense={hasLinkedExpense}
          onClose={() => setSelectedEventId(null)}
          onSetRsvp={(rsvp) => {
            if (!selectedEvent) return;
            setEventRsvp(selectedEvent.id, rsvp);
            showToast(
              rsvp === 'going'
                ? 'Marked as Going'
                : rsvp === 'interested'
                  ? 'Saved to Interested'
                  : 'Removed from schedule'
            );
          }}
          onLogTicket={() => {
            if (!selectedEvent) return;
            const added = logEventTicketExpense(selectedEvent);
            if (added) {
              showToast('Ticket logged in Budget');
            }
          }}
          onEdit={() => selectedEvent && openEditEvent(selectedEvent)}
          onRequestDelete={() =>
            selectedEvent && handleRequestDeleteEvent(selectedEvent)
          }
        />

        <FestivalPlanFormModal
          visible={festivalPlanFormVisible}
          editingFestival={editingFestival}
          defaultCampus={profile.campusName}
          onClose={() => setFestivalPlanFormVisible(false)}
          onSubmit={handleFestivalPlanSubmit}
        />

        <FestivalSearchModal
          visible={searchVisible}
          festivals={festivals}
          events={events}
          onClose={() => setSearchVisible(false)}
          onSelectFestival={(fest) => {
            setSelectedInfoFestival(null);
            setFocusedFestivalName(fest.name);
            setActiveTab('home');
          }}
          onOpenFestivalInfo={(fest) => setSelectedInfoFestival(fest)}
        />

        <EventFormModal
          visible={eventFormVisible}
          editingEvent={editingEvent}
          defaultFestivalName={defaultFestivalName ?? profile.activeFestivalName}
          defaultDate={defaultEventDate}
          currencySymbol={profile.currencySymbol}
          onClose={() => setEventFormVisible(false)}
          onSubmit={handleEventSubmit}
        />

        <ExpenseFormModal
          visible={expenseFormVisible}
          editingExpense={editingExpense}
          currencySymbol={profile.currencySymbol}
          onClose={() => setExpenseFormVisible(false)}
          onSubmit={handleExpenseSubmit}
        />

        <SettingsModal
          visible={settingsVisible}
          profile={profile}
          user={user}
          isAuthenticated={isAuthenticated}
          onClose={() => setSettingsVisible(false)}
          onOpenLogin={() => {
            setSettingsVisible(false);
            setAuthScreen('login');
          }}
          onOpenRegister={() => {
            setSettingsVisible(false);
            setAuthScreen('register');
          }}
          onSignOut={() => {
            signOutUser();
            setSettingsVisible(false);
            setHasDismissedAuth(false);
            setAuthScreen('login');
            showToast('Signed out');
          }}
          onSave={(patch) => {
            updateProfile(patch);
            showToast('Preferences saved');
          }}
          onRequestReset={handleRequestResetData}
        />

        <ConfirmModal
          visible={Boolean(confirmState)}
          title={confirmState?.title ?? ''}
          message={confirmState?.message ?? ''}
          confirmLabel={confirmState?.confirmLabel}
          destructive={confirmState?.destructive}
          onConfirm={() => confirmState?.onConfirm()}
          onCancel={() => setConfirmState(null)}
        />
      </SafeAreaView>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PlanivaProvider>
        <PlanivaShell />
      </PlanivaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerShell: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EFE9DF' : colors.background,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 520 : undefined,
    backgroundColor: colors.background,
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: colors.border,
  },
  screenContainer: {
    flex: 1,
    position: 'relative',
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.text,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
