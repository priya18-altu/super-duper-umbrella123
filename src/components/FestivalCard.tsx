import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Festival } from '../types';
import { colors, FESTIVAL_CATEGORY_META, radius, spacing } from '../theme';
import { formatDayMonth, getDaysUntil } from '../utils/date';
import { getFestivalImage } from '../utils/festivalImages';

interface FestivalCardProps {
  festival: Festival;
  eventCount: number;
  goingCount: number;
  selected: boolean;
  onPress: () => void;
  onPressInfo: () => void;
}

export const FestivalCard: React.FC<FestivalCardProps> = ({
  festival,
  eventCount,
  goingCount,
  selected,
  onPress,
  onPressInfo,
}) => {
  const days = getDaysUntil(festival.startDate);
  const start = formatDayMonth(festival.startDate);
  const end = formatDayMonth(festival.endDate);
  const dateLabel =
    festival.startDate === festival.endDate
      ? `${start.monthLabel} ${start.numLabel}`
      : `${start.monthLabel} ${start.numLabel}–${end.numLabel}`;

  const countdownLabel =
    days > 0 ? `${days}d left` : days === 0 ? 'Today!' : 'Live / Past';
  const catMeta = FESTIVAL_CATEGORY_META[festival.category];
  const heroImage = getFestivalImage(festival.imageKey);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: festival.themeColor },
        selected && {
          borderWidth: 2.5,
          borderColor: colors.primary,
          transform: [{ scale: 1.01 }],
        },
        pressed && { opacity: 0.92, transform: [{ scale: 0.985 }] },
      ]}
    >
      {/* Background Banner Image or Decorative Ambient Shapes */}
      {heroImage ? (
        <>
          <Image
            source={heroImage}
            style={styles.bgImage}
            resizeMode="cover"
          />
          <View style={styles.bgScrim} />
        </>
      ) : (
        <>
          <View
            style={[
              styles.glowCircle,
              { backgroundColor: festival.accentColor },
            ]}
          />
          <View style={styles.subtleRing} />
        </>
      )}

      <View style={styles.topRow}>
        <View style={[styles.iconTile, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
          <Ionicons name={festival.icon} size={18} color="#FFFFFF" />
        </View>

        <View
          style={[
            styles.countdownBadge,
            selected
              ? { backgroundColor: colors.primary }
              : { backgroundColor: 'rgba(255,255,255,0.2)' },
          ]}
        >
          <Text style={styles.countdownText}>
            {selected ? 'Selected' : countdownLabel}
          </Text>
        </View>
      </View>

      <View style={styles.categoryBadge}>
        <Ionicons name={catMeta.icon} size={11} color="#FFFFFF" />
        <Text style={styles.categoryBadgeText}>{catMeta.label}</Text>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {festival.name}
      </Text>
      <Text style={styles.tagline} numberOfLines={2}>
        {festival.tagline}
      </Text>

      <View style={styles.footer}>
        <View style={styles.metaChip}>
          <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.88)" />
          <Text style={styles.metaText}>{dateLabel}</Text>
        </View>
        <View style={styles.metaChip}>
          <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.88)" />
          <Text style={styles.metaText} numberOfLines={1}>
            {festival.campus}
          </Text>
        </View>
      </View>

      <View style={styles.statsStrip}>
        <View style={styles.statsTextRow}>
          <Text style={styles.statText}>
            {eventCount} event{eventCount === 1 ? '' : 's'}
          </Text>
          <Text style={styles.statDot}>·</Text>
          <Text style={styles.statText}>
            {goingCount > 0 ? `${goingCount} going` : 'Tap to filter'}
          </Text>
        </View>

        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onPressInfo();
          }}
          hitSlop={8}
          accessibilityLabel={`Information about ${festival.name}`}
          style={({ pressed }) => [
            styles.infoPill,
            pressed && { opacity: 0.72 },
          ]}
        >
          <Ionicons name="information-circle-outline" size={13} color="#FFFFFF" />
          <Text style={styles.infoPillText}>Details</Text>
        </Pressable>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 232,
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  bgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  bgScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.46)',
  },
  glowCircle: {
    position: 'absolute',
    top: -36,
    right: -28,
    width: 118,
    height: 118,
    borderRadius: 59,
    opacity: 0.36,
  },
  subtleRing: {
    position: 'absolute',
    bottom: -44,
    left: -30,
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 16,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  countdownText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginBottom: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    lineHeight: 16,
    marginTop: 4,
    minHeight: 32,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.md,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: spacing.md,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
  },
  statsTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  infoPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statDot: {
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '800',
  },
});
