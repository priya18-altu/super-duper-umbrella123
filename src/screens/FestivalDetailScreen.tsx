import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Festival, FestivalEvent } from '../types';
import {
  colors,
  FESTIVAL_CATEGORY_META,
  radius,
  shadowCard,
  shadowFloating,
  spacing,
} from '../theme';
import {
  formatCountdownLabel,
  formatShortDate,
  parseISODate,
  timeToMinutes,
} from '../utils/date';
import { getFestivalImage } from '../utils/festivalImages';
import { EventCard } from '../components/EventCard';

interface FestivalDetailScreenProps {
  festival: Festival;
  events: FestivalEvent[];
  currencySymbol: string;
  clashMap: Record<string, string[]>;
  onBack: () => void;
  onEditFestival: (festival: Festival) => void;
  onDeleteFestival: (festival: Festival) => void;
  onOpenEvent: (event: FestivalEvent) => void;
  onToggleRsvp: (eventId: string) => void;
  onAddEventForFestival: (festival: Festival) => void;
}

function getDurationDays(startISO: string, endISO: string): number {
  const s = parseISODate(startISO);
  const e = parseISODate(endISO);
  if (!s || !e) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export const FestivalDetailScreen: React.FC<FestivalDetailScreenProps> = ({
  festival,
  events,
  currencySymbol,
  clashMap,
  onBack,
  onEditFestival,
  onDeleteFestival,
  onOpenEvent,
  onToggleRsvp,
  onAddEventForFestival,
}) => {
  const insets = useSafeAreaInsets();
  const catMeta = FESTIVAL_CATEGORY_META[festival.category];
  const heroImage = getFestivalImage(festival.imageKey);
  const durationDays = getDurationDays(festival.startDate, festival.endDate);

  const festivalEvents = useMemo(() => {
    return events
      .filter(
        (e) =>
          e.festivalName.trim().toLowerCase() ===
          festival.name.trim().toLowerCase()
      )
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      });
  }, [events, festival.name]);

  const goingInFest = festivalEvents.filter((e) => e.rsvp === 'going').length;

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + Math.max(insets.bottom, 12) },
        ]}
      >
        {/* Full-bleed Hero Image Banner */}
        <View style={[styles.heroWrap, { backgroundColor: festival.themeColor }]}>
          {heroImage ? (
            <Image
              source={heroImage}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.heroFallbackGlow,
                { backgroundColor: festival.accentColor },
              ]}
            />
          )}
          <View style={styles.heroScrim} />

          {/* Top Nav Controls */}
          <View style={[styles.topControls, { paddingTop: Math.max(insets.top, 14) }]}>
            <Pressable
              onPress={onBack}
              accessibilityLabel="Back to previous screen"
              style={({ pressed }) => [
                styles.circleBtn,
                pressed && { opacity: 0.78 },
              ]}
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>

            <View style={styles.topRightRow}>
              <Pressable
                onPress={() => onEditFestival(festival)}
                accessibilityLabel="Edit festival plan"
                style={({ pressed }) => [
                  styles.circleBtn,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Ionicons name="create-outline" size={18} color="#FFFFFF" />
              </Pressable>
              <Pressable
                onPress={() => onDeleteFestival(festival)}
                accessibilityLabel="Delete festival plan"
                style={({ pressed }) => [
                  styles.circleBtn,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Ionicons name="trash-outline" size={17} color="#FECACA" />
              </Pressable>
              <View style={styles.countdownPill}>
                <Ionicons name="flame" size={12} color="#FFFFFF" />
                <Text style={styles.countdownPillText}>
                  {formatCountdownLabel(festival.startDate)}
                </Text>
              </View>
            </View>
          </View>

          {/* Hero Bottom Title Overlay */}
          <View style={styles.heroBottom}>
            <View style={styles.categoryBadge}>
              <Ionicons name={catMeta.icon} size={12} color="#FFFFFF" />
              <Text style={styles.categoryBadgeText}>
                {catMeta.label} Festival
              </Text>
            </View>
            <Text style={styles.heroTitle}>{festival.name}</Text>
            <Text style={styles.heroTagline}>{festival.tagline}</Text>
          </View>
        </View>

        {/* Main Content Body */}
        <View style={styles.body}>
          {/* Dates & Venue Strip Card */}
          <View style={[styles.infoCard, shadowCard]}>
            <View style={styles.dateRow}>
              <View style={styles.dateItem}>
                <View style={[styles.metaIcon, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.metaLabel}>Dates</Text>
                  <Text style={styles.metaValue}>
                    {festival.startDate === festival.endDate
                      ? formatShortDate(festival.startDate)
                      : `${formatShortDate(festival.startDate)} – ${formatShortDate(festival.endDate)}`}
                  </Text>
                </View>
              </View>

              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>
                  {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.twoColRow}>
              <View style={styles.dateItem}>
                <View style={[styles.metaIcon, { backgroundColor: colors.indigoSoft }]}>
                  <Ionicons name="location-outline" size={16} color={colors.indigo} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.metaLabel}>Campus Venue</Text>
                  <Text style={styles.metaValue}>{festival.campus}</Text>
                </View>
              </View>

              <View style={styles.dateItem}>
                <View style={[styles.metaIcon, { backgroundColor: colors.successSoft }]}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={colors.success} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.metaLabel}>Your Plan</Text>
                  <Text style={styles.metaValue}>
                    {goingInFest} going · {festivalEvents.length} events
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Festival Description */}
          <View style={[styles.sectionCard, shadowCard]}>
            <Text style={styles.sectionTitle}>About This Festival</Text>
            <Text style={styles.descriptionText}>{festival.description}</Text>
          </View>

          {/* Visual Gallery Preview */}
          {heroImage && (
            <View style={styles.galleryBlock}>
              <Text style={styles.sectionHeading}>Festival Visuals</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryRow}
              >
                <View style={styles.galleryCardLarge}>
                  <Image
                    source={heroImage}
                    style={styles.galleryImage}
                    resizeMode="cover"
                  />
                  <View style={styles.galleryCaption}>
                    <Text style={styles.galleryCaptionText}>
                      {festival.name} Banner
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.galleryThemeCard,
                    { backgroundColor: festival.themeColor },
                  ]}
                >
                  <View
                    style={[
                      styles.galleryThemeGlow,
                      { backgroundColor: festival.accentColor },
                    ]}
                  />
                  <Ionicons name={festival.icon} size={32} color="#FFFFFF" />
                  <Text style={styles.galleryThemeTitle}>{catMeta.label}</Text>
                  <Text style={styles.galleryThemeSub}>
                    {festival.campus}
                  </Text>
                </View>
              </ScrollView>
            </View>
          )}

          {/* History & Importance */}
          <View style={[styles.sectionCard, shadowCard]}>
            <View style={styles.headRow}>
              <View style={[styles.headIcon, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="book-outline" size={16} color="#4F46E5" />
              </View>
              <Text style={styles.sectionTitle}>History & Origins</Text>
            </View>
            <Text style={styles.bodyText}>{festival.history}</Text>

            <View style={styles.divider} />

            <View style={styles.headRow}>
              <View style={[styles.headIcon, { backgroundColor: '#FFE4E6' }]}>
                <Ionicons name="heart-outline" size={16} color="#E11D48" />
              </View>
              <Text style={styles.sectionTitle}>Why It Matters</Text>
            </View>
            <Text style={styles.bodyText}>{festival.importance}</Text>
          </View>

          {/* Traditions & Celebrations */}
          <View style={[styles.sectionCard, shadowCard]}>
            <View style={styles.headRow}>
              <View style={[styles.headIcon, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="flame-outline" size={16} color="#B45309" />
              </View>
              <Text style={styles.sectionTitle}>Traditions</Text>
            </View>
            <View style={styles.bulletList}>
              {festival.traditions.map((item, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: '#D97706' }]} />
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.divider} />

            <View style={styles.headRow}>
              <View style={[styles.headIcon, { backgroundColor: '#D1FAE5' }]}>
                <Ionicons name="sparkles-outline" size={16} color="#047857" />
              </View>
              <Text style={styles.sectionTitle}>Celebrations & Highlights</Text>
            </View>
            <View style={styles.bulletList}>
              {festival.celebrations.map((item, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: '#059669' }]} />
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Student Guide Tip */}
          <View style={styles.tipCard}>
            <Ionicons name="bulb-outline" size={19} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>Student Tip</Text>
              <Text style={styles.tipText}>{festival.culturalTip}</Text>
            </View>
          </View>

          {/* Events Lineup */}
          <View style={styles.eventsHeader}>
            <Text style={styles.sectionHeading}>
              Festival Lineup ({festivalEvents.length})
            </Text>
            <Pressable
              onPress={() => onAddEventForFestival(festival)}
              style={styles.addInlineBtn}
            >
              <Ionicons name="add" size={15} color={colors.primary} />
              <Text style={styles.addInlineText}>Add event</Text>
            </Pressable>
          </View>

          {festivalEvents.length === 0 ? (
            <View style={[styles.emptyCard, shadowCard]}>
              <Ionicons name="calendar-outline" size={30} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No events added yet</Text>
              <Text style={styles.emptySub}>
                Add the first session or celebration for {festival.name}.
              </Text>
            </View>
          ) : (
            festivalEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                currencySymbol={currencySymbol}
                clashTitles={clashMap[event.id]}
                onPress={() => onOpenEvent(event)}
                onToggleRsvp={() => onToggleRsvp(event.id)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.bottomBackBtn,
            pressed && { opacity: 0.78 },
          ]}
        >
          <Ionicons name="chevron-back" size={18} color={colors.text} />
          <Text style={styles.bottomBackText}>Back</Text>
        </Pressable>

        <Pressable
          onPress={() => onAddEventForFestival(festival)}
          style={({ pressed }) => [
            styles.bottomPrimaryBtn,
            shadowFloating,
            pressed && { opacity: 0.9 },
          ]}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.bottomPrimaryText}>Add Event to Festival</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroWrap: {
    height: 290,
    position: 'relative',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroFallbackGlow: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.4,
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  countdownPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroBottom: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + 10,
    gap: 6,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  heroTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  body: {
    marginTop: -20,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginTop: 1,
  },
  durationBadge: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  durationText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceAlt,
    marginVertical: 2,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 10,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  headIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  galleryBlock: {
    gap: 8,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  galleryRow: {
    gap: 10,
    paddingRight: spacing.md,
  },
  galleryCardLarge: {
    width: 240,
    height: 136,
    borderRadius: radius.lg,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceAlt,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryCaption: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  galleryCaptionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  galleryThemeCard: {
    width: 148,
    height: 136,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  galleryThemeGlow: {
    position: 'absolute',
    top: -28,
    right: -28,
    width: 90,
    height: 90,
    borderRadius: 45,
    opacity: 0.42,
  },
  galleryThemeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  galleryThemeSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  bulletList: {
    gap: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#FFD1C5',
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
    fontWeight: '500',
  },
  eventsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  addInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  addInlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bottomBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  bottomBackText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  bottomPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  bottomPrimaryText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
