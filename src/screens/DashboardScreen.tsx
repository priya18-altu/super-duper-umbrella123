import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../context/PlanivaContext';
import { Festival, FestivalEvent, TabKey } from '../types';
import {
  CHECKLIST_GROUP_META,
  CHECKLIST_GROUPS,
  colors,
  EVENT_CATEGORY_META,
  FESTIVAL_CATEGORY_META,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import {
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
  formatTime12,
  getDaysUntil,
  timeToMinutes,
} from '../utils/date';
import { PlanivaLogo } from '../components/PlanivaLogo';

interface DashboardScreenProps {
  onOpenEvent: (event: FestivalEvent) => void;
  onOpenFestivalInfo: (festival: Festival) => void;
  onCreateFestival: () => void;
  onOpenSearch: () => void;
  onJumpToTab: (tab: TabKey) => void;
  onOpenSettings: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onOpenEvent,
  onOpenFestivalInfo,
  onCreateFestival,
  onOpenSearch,
  onJumpToTab,
  onOpenSettings,
}) => {
  const {
    profile,
    festivals,
    events,
    checklist,
    clashMap,
    goingCount,
    savedCount,
    checklistDoneCount,
    budgetRemaining,
    toggleChecklistItem,
  } = usePlaniva();

  const totalTasks = checklist.length;
  const taskPct = totalTasks > 0 ? Math.round((checklistDoneCount / totalTasks) * 100) : 0;
  const pendingTasks = useMemo(
    () => checklist.filter((item) => !item.done),
    [checklist]
  );

  const clashCount = Object.keys(clashMap).length;
  const isOverBudget = budgetRemaining < 0;

  const taskGroupStats = useMemo(() => {
    return CHECKLIST_GROUPS.map((group) => {
      const items = checklist.filter((c) => c.group === group);
      const done = items.filter((c) => c.done).length;
      return {
        group,
        total: items.length,
        done,
        pct: items.length > 0 ? Math.round((done / items.length) * 100) : 0,
      };
    }).filter((g) => g.total > 0);
  }, [checklist]);

  const festivalPlans = useMemo(() => {
    return [...festivals]
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map((festival) => {
        const festEvents = events.filter(
          (e) =>
            e.festivalName.trim().toLowerCase() ===
            festival.name.trim().toLowerCase()
        );
        const going = festEvents.filter((e) => e.rsvp === 'going').length;
        const interested = festEvents.filter((e) => e.rsvp === 'interested').length;
        const planned = going + interested;
        const pct =
          festEvents.length > 0
            ? Math.round((planned / festEvents.length) * 100)
            : 0;
        const days = getDaysUntil(festival.startDate);
        return {
          festival,
          total: festEvents.length,
          going,
          interested,
          planned,
          pct,
          days,
        };
      });
  }, [festivals, events]);

  const nextGoingEvents = useMemo(() => {
    return events
      .filter((e) => e.rsvp === 'going')
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      })
      .slice(0, 3);
  }, [events]);

  const statusMessage =
    totalTasks === 0
      ? 'Add tasks to start tracking prep'
      : taskPct === 100
        ? 'All set! You are 100% festival-ready 🎉'
        : taskPct >= 60
          ? 'Great momentum — almost festival-ready!'
          : taskPct >= 30
            ? 'Good start! Knock out a couple more tasks.'
            : 'Let’s get your festival prep rolling.';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <PlanivaLogo size="sm" />
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>
            Hi {profile.studentName}, here are your plans & task progress
          </Text>
        </View>
        <View style={styles.headerBtns}>
          <Pressable
            onPress={onOpenSearch}
            accessibilityLabel="Search festivals"
            style={({ pressed }) => [
              styles.settingsBtn,
              shadowCard,
              pressed && { opacity: 0.78 },
            ]}
          >
            <Ionicons name="search-outline" size={19} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={onOpenSettings}
            accessibilityLabel="Open planner settings"
            style={({ pressed }) => [
              styles.settingsBtn,
              shadowCard,
              pressed && { opacity: 0.78 },
            ]}
          >
            <Ionicons name="options-outline" size={19} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Hero Task Progress Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroGlow1} />
        <View style={styles.heroGlow2} />

        <View style={styles.heroTopRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.heroEyebrow}>OVERALL TASK PROGRESS</Text>
            <Text style={styles.heroTitle}>
              {checklistDoneCount} of {totalTasks} tasks done
            </Text>
            <Text style={styles.heroSub}>{statusMessage}</Text>
          </View>

          <View
            style={[
              styles.pctRing,
              taskPct === 100 && { borderColor: '#34D399' },
            ]}
          >
            <Text style={styles.pctRingValue}>{taskPct}%</Text>
            <Text style={styles.pctRingLabel}>READY</Text>
          </View>
        </View>

        <View style={styles.heroProgressTrack}>
          <View
            style={[
              styles.heroProgressFill,
              {
                width: `${totalTasks > 0 ? Math.max(4, taskPct) : 0}%`,
                backgroundColor: taskPct === 100 ? '#34D399' : colors.primary,
              },
            ]}
          />
        </View>

        {pendingTasks.length > 0 && (
          <Pressable
            onPress={() => toggleChecklistItem(pendingTasks[0].id)}
            style={({ pressed }) => [
              styles.quickTaskPill,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.quickCheckCircle}>
              <Ionicons name="checkmark" size={12} color="rgba(255,255,255,0.65)" />
            </View>
            <Text style={styles.quickTaskText} numberOfLines={1}>
              Next task: {pendingTasks[0].title}
            </Text>
            <Text style={styles.quickTaskAction}>Done</Text>
          </Pressable>
        )}
      </View>

      {/* 2x2 Summary KPI Grid */}
      <View style={styles.kpiGrid}>
        <KpiTile
          icon="sparkles"
          iconColor={colors.primary}
          iconBg={colors.primarySoft}
          value={String(festivals.length)}
          label="Active Festivals"
          sub={`Next: ${formatCountdownLabel(profile.activeFestivalDate)}`}
          onPress={() => onJumpToTab('home')}
        />
        <KpiTile
          icon="calendar"
          iconColor={colors.indigo}
          iconBg={colors.indigoSoft}
          value={String(goingCount)}
          label="Events Going"
          sub={`${savedCount} total saved`}
          onPress={() => onJumpToTab('schedule')}
        />
        <KpiTile
          icon="wallet"
          iconColor={isOverBudget ? colors.danger : colors.success}
          iconBg={isOverBudget ? colors.dangerSoft : colors.successSoft}
          value={`${isOverBudget ? '-' : ''}${formatCurrency(
            Math.abs(budgetRemaining),
            profile.currencySymbol
          )}`}
          label={isOverBudget ? 'Over Budget' : 'Budget Left'}
          sub={`of ${formatCurrency(profile.budgetLimit, profile.currencySymbol)} limit`}
          valueColor={isOverBudget ? colors.danger : colors.text}
          onPress={() => onJumpToTab('budget')}
        />
        <KpiTile
          icon={clashCount > 0 ? 'warning' : 'shield-checkmark'}
          iconColor={clashCount > 0 ? colors.warning : colors.success}
          iconBg={clashCount > 0 ? colors.warningSoft : colors.successSoft}
          value={clashCount > 0 ? String(clashCount) : 'Clear'}
          label="Schedule Check"
          sub={clashCount > 0 ? 'time overlap alerts' : 'no time clashes'}
          valueColor={clashCount > 0 ? colors.warning : colors.success}
          onPress={() => onJumpToTab('schedule')}
        />
      </View>

      {/* Festival Plans Progress Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Festival Plans</Text>
        <Pressable onPress={onCreateFestival} style={styles.createFestPill}>
          <Ionicons name="add" size={14} color="#FFFFFF" />
          <Text style={styles.createFestPillText}>Create plan</Text>
        </Pressable>
      </View>

      <View style={[styles.cardBlock, shadowCard]}>
        {festivalPlans.map((plan, idx) => {
          const isLast = idx === festivalPlans.length - 1;
          const catMeta = FESTIVAL_CATEGORY_META[plan.festival.category];
          const daysLabel =
            plan.days > 0
              ? `${plan.days}d left`
              : plan.days === 0
                ? 'Today!'
                : 'Ended';
          return (
            <Pressable
              key={plan.festival.id}
              onPress={() => onJumpToTab('schedule')}
              style={({ pressed }) => [
                styles.festRow,
                !isLast && styles.rowDivider,
                pressed && { opacity: 0.78 },
              ]}
            >
              <View
                style={[
                  styles.festIconTile,
                  { backgroundColor: plan.festival.themeColor },
                ]}
              >
                <Ionicons name={plan.festival.icon} size={18} color="#FFFFFF" />
              </View>

              <View style={{ flex: 1, gap: 5 }}>
                <View style={styles.festTitleRow}>
                  <Text style={styles.festName} numberOfLines={1}>
                    {plan.festival.name}
                  </Text>
                  <View style={styles.festRightBadges}>
                    <View style={styles.daysBadge}>
                      <Text style={styles.daysBadgeText}>{daysLabel}</Text>
                    </View>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        onOpenFestivalInfo(plan.festival);
                      }}
                      hitSlop={8}
                      accessibilityLabel={`History and traditions for ${plan.festival.name}`}
                      style={styles.infoIconBtn}
                    >
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color={colors.indigo}
                      />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.festMetaRow}>
                  <View style={[styles.festCatPill, { backgroundColor: catMeta.bg }]}>
                    <Ionicons name={catMeta.icon} size={10} color={catMeta.color} />
                    <Text style={[styles.festCatText, { color: catMeta.color }]}>
                      {catMeta.label}
                    </Text>
                  </View>
                  <Text style={styles.festMeta} numberOfLines={1}>
                    {plan.going} going · {plan.interested} saved · {plan.total} total
                  </Text>
                </View>

                <View style={styles.barRow}>
                  <View style={styles.miniTrack}>
                    <View
                      style={[
                        styles.miniFill,
                        {
                          width: `${plan.planned > 0 ? Math.max(8, plan.pct) : 0}%`,
                          backgroundColor: plan.festival.accentColor,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barPct}>{plan.pct}%</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Task Progress by Category */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Task Progress</Text>
        <Pressable onPress={() => onJumpToTab('checklist')} style={styles.linkPill}>
          <Text style={styles.linkPillText}>Open tasks</Text>
          <Ionicons name="arrow-forward" size={12} color={colors.indigo} />
        </Pressable>
      </View>

      <View style={[styles.cardBlock, shadowCard]}>
        {taskGroupStats.length === 0 ? (
          <View style={styles.emptyInline}>
            <Text style={styles.emptyInlineText}>
              No tasks added yet. Tap "Open tasks" to build your checklist.
            </Text>
          </View>
        ) : (
          taskGroupStats.map((stat, idx) => {
            const meta = CHECKLIST_GROUP_META[stat.group];
            const isLast = idx === taskGroupStats.length - 1;
            return (
              <Pressable
                key={stat.group}
                onPress={() => onJumpToTab('checklist')}
                style={[styles.groupRow, !isLast && styles.rowDivider]}
              >
                <View style={[styles.groupIcon, { backgroundColor: colors.surfaceAlt }]}>
                  <Ionicons name={meta.icon} size={16} color={meta.color} />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={styles.groupLabelRow}>
                    <Text style={styles.groupLabel}>{meta.label}</Text>
                    <Text style={styles.groupCount}>
                      {stat.done}/{stat.total} ({stat.pct}%)
                    </Text>
                  </View>
                  <View style={styles.miniTrack}>
                    <View
                      style={[
                        styles.miniFill,
                        {
                          width: `${stat.done > 0 ? Math.max(8, stat.pct) : 0}%`,
                          backgroundColor:
                            stat.pct === 100 ? colors.success : meta.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </View>

      {/* Pending Tasks Quick Check-Off */}
      {pendingTasks.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginBottom: spacing.sm }]}>
            Quick Check-Off ({pendingTasks.length} left)
          </Text>
          <View style={[styles.cardBlock, shadowCard]}>
            {pendingTasks.slice(0, 4).map((task, idx, arr) => {
              const isLast = idx === arr.length - 1;
              return (
                <Pressable
                  key={task.id}
                  onPress={() => toggleChecklistItem(task.id)}
                  style={({ pressed }) => [
                    styles.taskRow,
                    !isLast && styles.rowDivider,
                    pressed && { opacity: 0.72 },
                  ]}
                >
                  <View style={styles.taskCheckbox} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    {task.description.trim().length > 0 && (
                      <Text style={styles.taskDesc} numberOfLines={1}>
                        {task.description}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.taskGroupTag}>{task.group}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      {/* Next Up Locked-In Events */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Next Up on Your Plan</Text>
        <Pressable onPress={() => onJumpToTab('schedule')} style={styles.linkPill}>
          <Text style={styles.linkPillText}>Full schedule</Text>
          <Ionicons name="arrow-forward" size={12} color={colors.indigo} />
        </Pressable>
      </View>

      {nextGoingEvents.length === 0 ? (
        <View style={[styles.cardBlock, shadowCard, styles.emptyInline]}>
          <Text style={styles.emptyInlineText}>
            No events marked "Going" yet — explore festivals to start building your lineup!
          </Text>
        </View>
      ) : (
        <View style={[styles.cardBlock, shadowCard]}>
          {nextGoingEvents.map((event, idx) => {
            const meta = EVENT_CATEGORY_META[event.category];
            const isLast = idx === nextGoingEvents.length - 1;
            return (
              <Pressable
                key={event.id}
                onPress={() => onOpenEvent(event)}
                style={({ pressed }) => [
                  styles.nextEventRow,
                  !isLast && styles.rowDivider,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <View style={[styles.eventCatDot, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={16} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nextEventTitle} numberOfLines={1}>
                    {event.title}
                  </Text>
                  <Text style={styles.nextEventMeta} numberOfLines={1}>
                    {formatShortDate(event.date)} · {formatTime12(event.startTime)} ·{' '}
                    {event.venue}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const KpiTile: React.FC<{
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  iconBg: string;
  value: string;
  label: string;
  sub: string;
  valueColor?: string;
  onPress: () => void;
}> = ({
  icon,
  iconColor,
  iconBg,
  value,
  label,
  sub,
  valueColor = colors.text,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.kpiTile,
      shadowCard,
      pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
    ]}
  >
    <View style={[styles.kpiIcon, { backgroundColor: iconBg }]}>
      <Ionicons name={icon} size={17} color={iconColor} />
    </View>
    <Text style={[styles.kpiValue, { color: valueColor }]} numberOfLines={1}>
      {value}
    </Text>
    <Text style={styles.kpiLabel}>{label}</Text>
    <Text style={styles.kpiSub} numberOfLines={1}>
      {sub}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  headerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 4,
  },
  heroGlow1: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 90, 54, 0.35)',
  },
  heroGlow2: {
    position: 'absolute',
    bottom: -50,
    left: -25,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(79, 70, 229, 0.45)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: 'rgba(255,255,255,0.68)',
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 4,
  },
  pctRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 5,
    borderColor: colors.primary,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctRingValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  pctRingLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: 'rgba(255,255,255,0.75)',
  },
  heroProgressTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  quickTaskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  quickCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTaskText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  quickTaskAction: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFD8CC',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: spacing.xl,
  },
  kpiTile: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  kpiSub: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  linkPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.indigo,
  },
  createFestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  createFestPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardBlock: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceAlt,
  },
  festRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
  },
  festIconTile: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  festTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  festRightBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoIconBtn: {
    padding: 2,
  },
  festName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  daysBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  daysBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
  },
  festMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  festCatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  festCatText: {
    fontSize: 10,
    fontWeight: '700',
  },
  festMeta: {
    flex: 1,
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniTrack: {
    flex: 1,
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  barPct: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    minWidth: 32,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
  },
  groupIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  groupCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  taskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  taskDesc: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  taskGroupTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  nextEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
  },
  eventCatDot: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextEventTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  nextEventMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  emptyInline: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyInlineText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
});
