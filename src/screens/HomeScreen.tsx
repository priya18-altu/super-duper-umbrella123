import React, { useEffect, useMemo, useState } from 'react';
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
import {
  EventCategory,
  Festival,
  FestivalCategory,
  FestivalEvent,
  TabKey,
} from '../types';
import {
  colors,
  EVENT_CATEGORIES,
  EVENT_CATEGORY_META,
  FESTIVAL_CATEGORIES,
  FESTIVAL_CATEGORY_META,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import {
  formatCountdownLabel,
  formatCurrency,
  formatShortDate,
  getDaysUntil,
  timeToMinutes,
} from '../utils/date';
import { EventCard } from '../components/EventCard';
import { FestivalCard } from '../components/FestivalCard';
import { PlanivaLogo } from '../components/PlanivaLogo';

interface HomeScreenProps {
  onOpenEvent: (event: FestivalEvent) => void;
  onOpenFestivalInfo: (festival: Festival) => void;
  onCreateFestival: () => void;
  onOpenSearch: () => void;
  onAddEvent: () => void;
  onOpenSettings: () => void;
  onOpenRegister: () => void;
  onJumpToTab: (tab: TabKey) => void;
  focusedFestivalName?: string | null;
  onClearFocusedFestival?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenEvent,
  onOpenFestivalInfo,
  onCreateFestival,
  onOpenSearch,
  onAddEvent,
  onOpenSettings,
  onOpenRegister,
  onJumpToTab,
  focusedFestivalName,
  onClearFocusedFestival,
}) => {
  const {
    profile,
    festivals,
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
  const [selectedFestivalCategory, setSelectedFestivalCategory] = useState<
    FestivalCategory | 'All'
  >('All');
  const [selectedFestivalName, setSelectedFestivalName] = useState<string | null>(null);

  useEffect(() => {
    if (focusedFestivalName) {
      setSelectedFestivalName(focusedFestivalName);
      setSelectedFestivalCategory('All');
      setSelectedCategory('All');
      onClearFocusedFestival?.();
    }
  }, [focusedFestivalName, onClearFocusedFestival]);

  const sortedFestivals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...festivals]
      .filter((f) => {
        if (
          selectedFestivalCategory !== 'All' &&
          f.category !== selectedFestivalCategory
        ) {
          return false;
        }
        if (!q) return true;
        return (
          f.name.toLowerCase().includes(q) ||
          f.tagline.toLowerCase().includes(q) ||
          f.campus.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [festivals, searchQuery, selectedFestivalCategory]);

  const festivalStats = useMemo(() => {
    const map: Record<string, { total: number; going: number }> = {};
    for (const evt of events) {
      const key = evt.festivalName.trim().toLowerCase();
      if (!map[key]) map[key] = { total: 0, going: 0 };
      map[key].total += 1;
      if (evt.rsvp === 'going') map[key].going += 1;
    }
    return map;
  }, [events]);

  const upcomingEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allowedFestivalNames =
      selectedFestivalCategory === 'All'
        ? null
        : new Set(
            festivals
              .filter((f) => f.category === selectedFestivalCategory)
              .map((f) => f.name.trim().toLowerCase())
          );

    return events
      .filter((e) => {
        const festKey = e.festivalName.trim().toLowerCase();
        if (allowedFestivalNames && !allowedFestivalNames.has(festKey)) {
          return false;
        }
        if (
          selectedFestivalName &&
          festKey !== selectedFestivalName.trim().toLowerCase()
        ) {
          return false;
        }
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
  }, [
    events,
    festivals,
    searchQuery,
    selectedCategory,
    selectedFestivalCategory,
    selectedFestivalName,
  ]);

  const nextSpotlightEvent = useMemo(() => {
    const upcomingGoing = events
      .filter((e) => e.rsvp === 'going' && getDaysUntil(e.date) >= 0)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      });
    return upcomingGoing[0] ?? null;
  }, [events]);

  const checklistPct =
    checklist.length > 0
      ? Math.round((checklistDoneCount / checklist.length) * 100)
      : 0;

  const clashEventCount = Object.keys(clashMap).length;
  const studentInitial = (profile.studentName.trim()[0] || 'S').toUpperCase();

  const handleToggleFestival = (name: string) => {
    setSelectedFestivalName((prev) => (prev === name ? null : name));
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Top Brand Bar with PLANIVA Logo */}
      <View style={styles.brandBar}>
        <PlanivaLogo size="md" showTagline />

        <View style={styles.headerActions}>
          <Pressable
            onPress={onOpenSearch}
            accessibilityLabel="Search festivals by name or category"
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
          <Pressable
            onPress={onOpenRegister}
            accessibilityLabel="Open student registration"
            style={({ pressed }) => [
              styles.avatarCircle,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.avatarText}>{studentInitial}</Text>
          </Pressable>
        </View>
      </View>

      {/* Friendly Greeting */}
      <View style={styles.greetingBlock}>
        <Text style={styles.greeting}>Hey, {profile.studentName} 👋</Text>
        <Text style={styles.greetingSub}>
          {festivals.length} campus festivals · {events.length} upcoming events at{' '}
          {profile.campusName}
        </Text>
      </View>

      {/* Featured Festival Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroDecorCircle1} />
        <View style={styles.heroDecorCircle2} />
        <View style={styles.heroRing} />

        <View style={styles.heroTopRow}>
          <View style={styles.countdownPill}>
            <Ionicons name="flame" size={13} color="#FFEDD5" />
            <Text style={styles.countdownPillText}>
              {formatCountdownLabel(profile.activeFestivalDate)}
            </Text>
          </View>
          <View style={styles.heroDatePill}>
            <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.88)" />
            <Text style={styles.heroDate}>
              {formatShortDate(profile.activeFestivalDate)}
            </Text>
          </View>
        </View>

        <Text style={styles.heroEyebrow}>NEXT BIG FESTIVAL</Text>
        <Text style={styles.heroTitle}>{profile.activeFestivalName}</Text>
        <Text style={styles.heroSubtitle}>
          {nextSpotlightEvent
            ? `Up next: ${nextSpotlightEvent.title} · ${nextSpotlightEvent.venue}`
            : `${goingCount} event${goingCount === 1 ? '' : 's'} locked in`}
        </Text>

        {clashEventCount > 0 && (
          <Pressable
            onPress={() => onJumpToTab('schedule')}
            style={styles.heroClashChip}
          >
            <Ionicons name="warning" size={13} color="#FDE68A" />
            <Text style={styles.heroClashText}>
              {clashEventCount} time overlap alert — review schedule
            </Text>
            <Ionicons name="chevron-forward" size={13} color="#FDE68A" />
          </Pressable>
        )}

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
          placeholder="Search festivals by name or category..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : (
          <Pressable
            onPress={onOpenSearch}
            accessibilityLabel="Open festival search filters"
            style={styles.searchModeBtn}
          >
            <Ionicons name="options-outline" size={14} color={colors.primary} />
            <Text style={styles.searchModeText}>Filter</Text>
          </Pressable>
        )}
      </View>

      {/* FESTIVAL CATEGORIES SECTION */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleGroup}>
          <Text style={styles.sectionTitle}>Festival Categories</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{FESTIVAL_CATEGORIES.length}</Text>
          </View>
        </View>
        {selectedFestivalCategory !== 'All' && (
          <Pressable
            onPress={() => {
              setSelectedFestivalCategory('All');
              setSelectedFestivalName(null);
            }}
            style={styles.clearFilterPill}
          >
            <Ionicons name="close" size={13} color={colors.indigo} />
            <Text style={styles.clearFilterText}>All</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => {
            setSelectedFestivalCategory('All');
            setSelectedFestivalName(null);
          }}
          style={[
            styles.filterChip,
            selectedFestivalCategory === 'All' && styles.filterChipActive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedFestivalCategory === 'All' && styles.filterChipTextActive,
            ]}
          >
            All ({festivals.length})
          </Text>
        </Pressable>

        {FESTIVAL_CATEGORIES.map((cat) => {
          const meta = FESTIVAL_CATEGORY_META[cat];
          const active = selectedFestivalCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => {
                setSelectedFestivalCategory(cat);
                setSelectedFestivalName(null);
              }}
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

      {/* ALL FESTIVALS SECTION */}
      <View style={[styles.sectionHeader, { marginTop: spacing.sm }]}>
        <View style={styles.sectionTitleGroup}>
          <Text style={styles.sectionTitle}>
            {selectedFestivalCategory === 'All'
              ? 'All Festivals'
              : `${selectedFestivalCategory} Festivals`}
          </Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{sortedFestivals.length}</Text>
          </View>
        </View>

        {selectedFestivalName ? (
          <Pressable
            onPress={() => setSelectedFestivalName(null)}
            style={styles.clearFilterPill}
          >
            <Ionicons name="close" size={13} color={colors.indigo} />
            <Text style={styles.clearFilterText}>Show all</Text>
          </Pressable>
        ) : (
          <Pressable onPress={onCreateFestival} style={styles.inlineAdd}>
            <Ionicons name="add" size={15} color={colors.primary} />
            <Text style={styles.inlineAddText}>New plan</Text>
          </Pressable>
        )}
      </View>

      {sortedFestivals.length === 0 ? (
        <View style={styles.smallEmptyCard}>
          <Text style={styles.smallEmptyText}>
            No festivals match "{searchQuery}".
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.festivalCarousel}
        >
          {sortedFestivals.map((festival) => {
            const stat =
              festivalStats[festival.name.trim().toLowerCase()] ?? {
                total: 0,
                going: 0,
              };
            const isSelected =
              selectedFestivalName?.trim().toLowerCase() ===
              festival.name.trim().toLowerCase();
            return (
              <FestivalCard
                key={festival.id}
                festival={festival}
                eventCount={stat.total}
                goingCount={stat.going}
                selected={isSelected}
                onPress={() => handleToggleFestival(festival.name)}
                onPressInfo={() => onOpenFestivalInfo(festival)}
              />
            );
          })}
        </ScrollView>
      )}

      {/* UPCOMING EVENTS SECTION */}
      <View style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
        <View style={styles.sectionTitleGroup}>
          <Text style={styles.sectionTitle} numberOfLines={1}>
            {selectedFestivalName ? selectedFestivalName : 'Upcoming Events'}
          </Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{upcomingEvents.length}</Text>
          </View>
        </View>
        <Pressable onPress={onAddEvent} style={styles.inlineAdd}>
          <Ionicons name="add" size={16} color={colors.primary} />
          <Text style={styles.inlineAddText}>Add event</Text>
        </Pressable>
      </View>

      {/* Active Festival Filter Banner */}
      {selectedFestivalName && (
        <View style={styles.activeFestWrap}>
          <Pressable
            onPress={() => setSelectedFestivalName(null)}
            style={styles.activeFestBanner}
          >
            <Ionicons name="funnel" size={13} color={colors.primary} />
            <Text style={styles.activeFestBannerText} numberOfLines={1}>
              Showing <Text style={{ fontWeight: '800' }}>{selectedFestivalName}</Text>
            </Text>
            <Text style={styles.activeFestReset}>Clear</Text>
          </Pressable>

          {(() => {
            const selectedFestObj = festivals.find(
              (f) =>
                f.name.trim().toLowerCase() ===
                selectedFestivalName.trim().toLowerCase()
            );
            if (!selectedFestObj) return null;
            return (
              <Pressable
                onPress={() => onOpenFestivalInfo(selectedFestObj)}
                style={styles.aboutFestBtn}
              >
                <Ionicons name="images-outline" size={14} color={colors.indigo} />
                <Text style={styles.aboutFestBtnText}>Festival Details</Text>
              </Pressable>
            );
          })()}
        </View>
      )}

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
            All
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

      {/* Event Cards */}
      {upcomingEvents.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="sparkles-outline" size={34} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No upcoming events match</Text>
          <Text style={styles.emptySubtitle}>
            Try clearing your filter or add a new campus fest event to your lineup.
          </Text>
          <View style={styles.emptyActionsRow}>
            {(selectedFestivalName ||
              selectedFestivalCategory !== 'All' ||
              selectedCategory !== 'All' ||
              searchQuery) && (
              <Pressable
                onPress={() => {
                  setSelectedFestivalName(null);
                  setSelectedFestivalCategory('All');
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                style={styles.emptyGhostBtn}
              >
                <Text style={styles.emptyGhostBtnText}>Clear Filters</Text>
              </Pressable>
            )}
            <Pressable onPress={onAddEvent} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>Add Event</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        upcomingEvents.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            currencySymbol={profile.currencySymbol}
            clashTitles={clashMap[event.id]}
            showFestivalBadge={!selectedFestivalName}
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
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  greetingBlock: {
    marginBottom: spacing.md,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  greetingSub: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
    marginTop: 2,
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
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 5,
  },
  heroDecorCircle1: {
    position: 'absolute',
    top: -42,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 90, 54, 0.38)',
  },
  heroDecorCircle2: {
    position: 'absolute',
    bottom: -55,
    left: -25,
    width: 135,
    height: 135,
    borderRadius: 68,
    backgroundColor: 'rgba(99, 102, 241, 0.38)',
  },
  heroRing: {
    position: 'absolute',
    top: 24,
    right: 40,
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 10,
    borderColor: 'rgba(255,255,255,0.06)',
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
  heroDatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  heroDate: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 3,
  },
  heroTitle: {
    fontSize: 23,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
    marginBottom: spacing.md,
  },
  heroClashChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(217, 119, 6, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(253, 230, 138, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  heroClashText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FEF3C7',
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
    marginBottom: spacing.xl,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  searchModeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  searchModeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: 8,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  countBadge: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  swipeHint: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  clearFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.indigo,
  },
  festivalCarousel: {
    gap: 12,
    paddingRight: spacing.lg,
    paddingBottom: 4,
  },
  smallEmptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
  },
  smallEmptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  activeFestWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  activeFestBanner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#FFD1C5',
    borderRadius: radius.md,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  aboutFestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.indigoSoft,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: radius.md,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  aboutFestBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.indigo,
  },
  activeFestBannerText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
  },
  activeFestReset: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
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
  emptyActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  emptyGhostBtn: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  emptyGhostBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  emptyBtn: {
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
