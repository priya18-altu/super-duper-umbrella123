import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../context/PlanivaContext';
import { FestivalEvent } from '../types';
import { colors, radius, shadowCard, spacing } from '../theme';
import {
  formatDayMonth,
  formatShortDate,
  formatTime12,
  timeToMinutes,
} from '../utils/date';
import { EventCard } from '../components/EventCard';

interface ScheduleScreenProps {
  onOpenEvent: (event: FestivalEvent) => void;
  onAddEventForDate: (date?: string) => void;
}

type RsvpFilter = 'all' | 'going' | 'interested';

export const ScheduleScreen: React.FC<ScheduleScreenProps> = ({
  onOpenEvent,
  onAddEventForDate,
}) => {
  const { profile, events, clashMap, cycleEventRsvp } = usePlaniva();
  const [filter, setFilter] = useState<RsvpFilter>('all');
  const [selectedDate, setSelectedDate] = useState<string>('ALL');

  const savedEvents = useMemo(() => {
    return events
      .filter((e) => {
        if (e.rsvp === 'none') return false;
        if (filter !== 'all' && e.rsvp !== filter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      });
  }, [events, filter]);

  const availableDates = useMemo(() => {
    const set = new Set<string>();
    events.filter((e) => e.rsvp !== 'none').forEach((e) => set.add(e.date));
    return Array.from(set).sort();
  }, [events]);

  const visibleEvents = useMemo(() => {
    if (selectedDate === 'ALL') return savedEvents;
    return savedEvents.filter((e) => e.date === selectedDate);
  }, [savedEvents, selectedDate]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: FestivalEvent[] }[] = [];
    for (const evt of visibleEvents) {
      const existing = groups.find((g) => g.date === evt.date);
      if (existing) {
        existing.items.push(evt);
      } else {
        groups.push({ date: evt.date, items: [evt] });
      }
    }
    return groups;
  }, [visibleEvents]);

  const totalClashes = Object.keys(clashMap).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Schedule</Text>
          <Text style={styles.subtitle}>
            {savedEvents.length} saved event{savedEvents.length === 1 ? '' : 's'} in your lineup
          </Text>
        </View>
        <Pressable
          onPress={() =>
            onAddEventForDate(selectedDate !== 'ALL' ? selectedDate : undefined)
          }
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {totalClashes > 0 && (
        <View style={styles.clashAlert}>
          <Ionicons name="warning" size={18} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.clashAlertTitle}>
              {totalClashes} overlapping events detected
            </Text>
            <Text style={styles.clashAlertDesc}>
              Check the highlighted badges below to decide which stage to hit first.
            </Text>
          </View>
        </View>
      )}

      {/* RSVP Filter Segment */}
      <View style={styles.segment}>
        {(
          [
            { key: 'all', label: 'All Saved' },
            { key: 'going', label: 'Going' },
            { key: 'interested', label: 'Interested' },
          ] as { key: RsvpFilter; label: string }[]
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[styles.segmentItem, active && styles.segmentItemActive]}
            >
              <Text
                style={[
                  styles.segmentText,
                  active && styles.segmentTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Day Pills */}
      {availableDates.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateRow}
        >
          <Pressable
            onPress={() => setSelectedDate('ALL')}
            style={[
              styles.datePill,
              shadowCard,
              selectedDate === 'ALL' && styles.datePillActive,
            ]}
          >
            <Text
              style={[
                styles.datePillSmall,
                selectedDate === 'ALL' && styles.datePillTextActive,
              ]}
            >
              ALL
            </Text>
            <Text
              style={[
                styles.datePillBig,
                selectedDate === 'ALL' && styles.datePillTextActive,
              ]}
            >
              {availableDates.length}d
            </Text>
          </Pressable>

          {availableDates.map((iso) => {
            const active = selectedDate === iso;
            const { dayLabel, numLabel, monthLabel } = formatDayMonth(iso);
            return (
              <Pressable
                key={iso}
                onPress={() => setSelectedDate(iso)}
                style={[
                  styles.datePill,
                  shadowCard,
                  active && styles.datePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.datePillSmall,
                    active && styles.datePillTextActive,
                  ]}
                >
                  {dayLabel}
                </Text>
                <Text
                  style={[
                    styles.datePillBig,
                    active && styles.datePillTextActive,
                  ]}
                >
                  {numLabel}
                </Text>
                <Text
                  style={[
                    styles.datePillTiny,
                    active && styles.datePillTextActive,
                  ]}
                >
                  {monthLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Timeline Groups */}
      {groupedByDate.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="calendar-outline" size={38} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Your schedule is open</Text>
          <Text style={styles.emptyDesc}>
            Tap Save or Going on any festival event from Explore, or add a new event straight to your plan.
          </Text>
          <Pressable
            onPress={() => onAddEventForDate(undefined)}
            style={styles.emptyBtn}
          >
            <Text style={styles.emptyBtnText}>Plan an Event</Text>
          </Pressable>
        </View>
      ) : (
        groupedByDate.map((group) => (
          <View key={group.date} style={styles.groupBlock}>
            <View style={styles.dayHeader}>
              <View style={styles.dayDot} />
              <Text style={styles.dayHeaderText}>
                {formatShortDate(group.date)}
              </Text>
              <Text style={styles.dayCount}>
                {group.items.length} event{group.items.length === 1 ? '' : 's'}
              </Text>
            </View>

            {group.items.map((event, idx) => {
              const isLast = idx === group.items.length - 1;
              return (
                <View key={event.id} style={styles.timelineRow}>
                  <View style={styles.timeColumn}>
                    <Text style={styles.timeLabel}>
                      {formatTime12(event.startTime)}
                    </Text>
                    <View style={[styles.timelineLine, isLast && { opacity: 0 }]} />
                  </View>
                  <View style={{ flex: 1, paddingBottom: spacing.md }}>
                    <EventCard
                      event={event}
                      compact
                      currencySymbol={profile.currencySymbol}
                      clashTitles={clashMap[event.id]}
                      onPress={() => onOpenEvent(event)}
                      onToggleRsvp={() => cycleEventRsvp(event.id)}
                    />
                  </View>
                </View>
              );
            })}
          </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clashAlert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  clashAlertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  clashAlertDesc: {
    fontSize: 12,
    color: '#B45309',
    marginTop: 2,
    lineHeight: 17,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.md,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  segmentItemActive: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.text,
    fontWeight: '700',
  },
  dateRow: {
    gap: 10,
    paddingBottom: spacing.lg,
  },
  datePill: {
    minWidth: 62,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  datePillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  datePillSmall: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  datePillBig: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    fontVariant: ['tabular-nums'],
    marginVertical: 1,
  },
  datePillTiny: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
  },
  datePillTextActive: {
    color: '#FFFFFF',
  },
  groupBlock: {
    marginBottom: spacing.md,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  dayDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  dayHeaderText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  dayCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeColumn: {
    width: 66,
    alignItems: 'flex-end',
    paddingTop: 14,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginTop: 8,
    marginRight: 4,
    borderRadius: 1,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  emptyDesc: {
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
