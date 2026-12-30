import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FestivalEvent } from '../types';
import { colors, EVENT_CATEGORY_META, radius, shadowCard, spacing } from '../theme';
import { formatCurrency, formatShortDate, formatTimeRange } from '../utils/date';

interface EventCardProps {
  event: FestivalEvent;
  currencySymbol: string;
  clashTitles?: string[];
  compact?: boolean;
  showFestivalBadge?: boolean;
  onPress: () => void;
  onToggleRsvp: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  currencySymbol,
  clashTitles,
  compact = false,
  showFestivalBadge = false,
  onPress,
  onToggleRsvp,
}) => {
  const meta = EVENT_CATEGORY_META[event.category];
  const hasClash = Boolean(clashTitles && clashTitles.length > 0 && event.rsvp !== 'none');

  const rsvpConfig =
    event.rsvp === 'going'
      ? {
          label: 'Going',
          icon: 'checkmark-circle' as const,
          bg: colors.successSoft,
          color: colors.success,
          border: '#A7F3D0',
        }
      : event.rsvp === 'interested'
        ? {
            label: 'Saved',
            icon: 'star' as const,
            bg: colors.warningSoft,
            color: colors.warning,
            border: '#FDE68A',
          }
        : {
            label: 'Save',
            icon: 'add-circle-outline' as const,
            bg: colors.surfaceAlt,
            color: colors.textSecondary,
            border: colors.border,
          };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        shadowCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.accentStripe, { backgroundColor: meta.color }]} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.pillsRow}>
            <View style={[styles.categoryPill, { backgroundColor: meta.bg }]}>
              <Ionicons name={meta.icon} size={12} color={meta.color} />
              <Text style={[styles.categoryText, { color: meta.color }]}>
                {meta.label}
              </Text>
            </View>
            {showFestivalBadge && (
              <View style={styles.festivalPill}>
                <Text style={styles.festivalPillText} numberOfLines={1}>
                  {event.festivalName}
                </Text>
              </View>
            )}
          </View>

          <Text
            style={[
              styles.priceText,
              event.price === 0 && styles.freeText,
            ]}
          >
            {event.price === 0 ? 'Free' : formatCurrency(event.price, currencySymbol)}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={1}>
            {compact
              ? formatTimeRange(event.startTime, event.endTime)
              : `${formatShortDate(event.date)} · ${formatTimeRange(event.startTime, event.endTime)}`}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={1}>
            {event.venue}
          </Text>
        </View>

        {hasClash && clashTitles && (
          <View style={styles.clashBanner}>
            <Ionicons name="warning" size={13} color={colors.warning} />
            <Text style={styles.clashText} numberOfLines={1}>
              Overlaps with {clashTitles.join(', ')}
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.friendsRow}>
            <Ionicons name="people-outline" size={14} color={colors.textMuted} />
            <Text style={styles.friendsText}>
              {event.friendsCount > 0
                ? `${event.friendsCount} friends interested`
                : event.festivalName}
            </Text>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleRsvp();
            }}
            style={({ pressed }) => [
              styles.rsvpPill,
              {
                backgroundColor: rsvpConfig.bg,
                borderColor: rsvpConfig.border,
              },
              pressed && { opacity: 0.75 },
            ]}
          >
            <Ionicons name={rsvpConfig.icon} size={14} color={rsvpConfig.color} />
            <Text style={[styles.rsvpText, { color: rsvpConfig.color }]}>
              {rsvpConfig.label}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cardCompact: {
    marginBottom: 0,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.94,
  },
  accentStripe: {
    width: 5,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  festivalPill: {
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    flexShrink: 1,
  },
  festivalPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  freeText: {
    color: colors.success,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },
  clashBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    marginTop: 2,
  },
  clashText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceAlt,
  },
  friendsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    paddingRight: 8,
  },
  friendsText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  rsvpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  rsvpText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
