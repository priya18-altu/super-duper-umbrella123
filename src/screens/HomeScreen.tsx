import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../context/PlanivaContext';
import { EventCategory, FestivalEvent, TabKey } from '../types';
import {
  colors,
  EVENT_CATEGORIES,
  EVENT_CATEGORY_META,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import {
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
  timeToMinutes,
} from '../utils/date';
import { EventCard } from '../components/EventCard';

interface HomeScreenProps {
  onOpenEvent: (event: FestivalEvent) => void;
  onAddEvent: () => void;
  onOpenSettings: () => void;
  onJumpToTab: (tab: TabKey) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenEvent,
  onAddEvent,
  onOpenSettings,
  onJumpToTab,
}) => {
  const {
    profile,
    events,
    clashMap,
    goingCount,
    budgetRemaining,
    checklist,
    checklistDoneCount,
    cycleEventRsvp,
  } = usePlaniva();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'All'>('All');

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events
      .filter((e) => {
        if (selectedCategory !== 'All' && e.category !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.festivalName.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      });
  }, [events, searchQuery, selectedCategory]);

  const checklistPct =
    checklist.length > 0
      ? Math.round((checklistDoneCount / checklist.length) * 100)
      : 0;

  const clashEventCount = Object.keys(clashMap).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles" size={14} color="#FFFFFF" />
            </View>
            <Text style={styles.brandText}>PLANIVA</Text>
          </View>
          <Text style={styles.greeting}>Hey, {profile.studentName} 👋</Text>
          <Text style={styles.campusText}>{profile.campusName}</Text>
        </View>

        <Pressable
          onPress={onOpenSettings}
          accessibilityLabel="Open planner settings"
          style={({ pressed }) => [
            styles.settingsBtn,
            shadowCard,
            pressed && { opacity: 0.75 },
          ]}
        >
          <Ionicons name="options-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      {/* Festival Countdown Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroDecorCircle1} />
        <View style={styles.heroDecorCircle2} />

        <View style={styles.heroTopRow}>
          <View style={styles.countdownPill}>
            <Ionicons name="flame" size={13} color="#FFEDD5" />
            <Text style={styles.countdownPillText}>
              {formatCountdownLabel(profile.activeFestivalDate)}
            </Text>
          </View>
          <Text style={styles.heroDate}>
            {formatShortDate(profile.activeFestivalDate)}
          </Text>
        </View>

        <Text style={styles.heroTitle}>{profile.activeFestivalName}</Text>
        <Text style={styles.heroSubtitle}>
          {goingCount} event{goingCount === 1 ? '' : 's'} locked in
          {clashEventCount > 0 ? ` · ${clashEventCount} time overlap alert` : ' · No schedule clashes'}
        </Text>

        <View style={styles.heroStats}>
          <Pressable
            onPress={() => onJumpToTab('schedule')}
            style={styles.heroStatItem}
          >
            <Text style={styles.heroStatValue}>{goingCount}</Text>
            <Text style={styles.heroStatLabel}>Going</Text>
          </Pressable>

          <View style={styles.heroStatDivider} />

          <Pressable
            onPress={() => onJumpToTab('budget')}
            style={styles.heroStatItem}
          >
            <Text style={styles.heroStatValue}>
              {formatCurrency(Math.max(0, budgetRemaining), profile.currencySymbol)}
            </Text>
            <Text style={styles.heroStatLabel}>
              {budgetRemaining < 0 ? 'Over!' : 'Budget left'}
            </Text>
          </Pressable>

          <View style={styles.heroStatDivider} />

          <Pressable
            onPress={() => onJumpToTab('checklist')}
            style={styles.heroStatItem}
          >
            <Text style={styles.heroStatValue}>{checklistPct}%</Text>
            <Text style={styles.heroStatLabel}>Ready</Text>
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBar, shadowCard]}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search events, stages, or workshops..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => setSelectedCategory('All')}
          style={[
            styles.filterChip,
            selectedCategory === 'All' && styles.filterChipActive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedCategory === 'All' && styles.filterChipTextActive,
            ]}
          >
            All ({events.length})
          </Text>
        </Pressable>

        {EVENT_CATEGORIES.map((cat) => {
          const meta = EVENT_CATEGORY_META[cat];
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.filterChip,
                active && {
                  backgroundColor: meta.color,
                  borderColor: meta.color,
                },
              ]}
            >
              <Ionicons
                name={meta.icon}
                size={13}
                color={active ? '#FFFFFF' : meta.color}
              />
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Section Title */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {selectedCategory === 'All' ? 'Festival Lineup' : `${selectedCategory} Events`}
        </Text>
        <Pressable onPress={onAddEvent} style={styles.inlineAdd}>
          <Ionicons name="add" size={16} color={colors.primary} />
          <Text style={styles.inlineAddText}>Add event</Text>
        </Pressable>
      </View>

      {/* Event Cards */}
      {filteredEvents.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="sparkles-outline" size={34} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No events found</Text>
          <Text style={styles.emptySubtitle}>
            Try another filter or add a new campus fest event to your plan.
          </Text>
          <Pressable onPress={onAddEvent} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Add Festival Event</Text>
          </Pressable>
        </View>
      ) : (
        filteredEvents.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            currencySymbol={profile.currencySymbol}
            clashTitles={clashMap[event.id]}
            onPress={() => onOpenEvent(event)}
            onToggleRsvp={() => cycleEventRsvp(event.id)}
          />
        ))
      )}
    </ScrollView>
  );
};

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
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  logoBadge: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: colors.primary,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  campusText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  heroDecorCircle1: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 90, 54, 0.35)',
  },
  heroDecorCircle2: {
    position: 'absolute',
    bottom: -55,
    left: -25,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(99, 102, 241, 0.35)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  countdownPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroDate: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  heroStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  heroStatLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.72)',
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  filterRow: {
    gap: 8,
    paddingBottom: spacing.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  inlineAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  inlineAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
