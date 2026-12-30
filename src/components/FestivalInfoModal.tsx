import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Festival } from '../types';
import { colors, FESTIVAL_CATEGORY_META, radius, spacing } from '../theme';
import { formatCountdownLabel, formatDayMonth } from '../utils/date';

interface FestivalInfoModalProps {
  visible: boolean;
  festival: Festival | null;
  eventCount: number;
  onClose: () => void;
  onExploreEvents?: (festival: Festival) => void;
}

export const FestivalInfoModal: React.FC<FestivalInfoModalProps> = ({
  visible,
  festival,
  eventCount,
  onClose,
  onExploreEvents,
}) => {
  if (!festival) return null;

  const catMeta = FESTIVAL_CATEGORY_META[festival.category];
  const start = formatDayMonth(festival.startDate);
  const end = formatDayMonth(festival.endDate);
  const dateRange =
    festival.startDate === festival.endDate
      ? `${start.monthLabel} ${start.numLabel}`
      : `${start.monthLabel} ${start.numLabel} – ${end.monthLabel} ${end.numLabel}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          {/* Theme-colored Hero Header */}
          <View style={[styles.hero, { backgroundColor: festival.themeColor }]}>
            <View
              style={[styles.heroGlow, { backgroundColor: festival.accentColor }]}
            />
            <View style={styles.handle} />

            <View style={styles.heroTopRow}>
              <View style={styles.catBadge}>
                <Ionicons name={catMeta.icon} size={12} color="#FFFFFF" />
                <Text style={styles.catBadgeText}>{catMeta.label} Festival</Text>
              </View>
              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.titleRow}>
              <View style={styles.iconTile}>
                <Ionicons name={festival.icon} size={22} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{festival.name}</Text>
                <Text style={styles.tagline}>{festival.tagline}</Text>
              </View>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.9)" />
                <Text style={styles.metaText}>{dateRange}</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.9)" />
                <Text style={styles.metaText}>{festival.campus}</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="flame-outline" size={12} color="rgba(255,255,255,0.9)" />
                <Text style={styles.metaText}>
                  {formatCountdownLabel(festival.startDate)}
                </Text>
              </View>
            </View>
          </View>

          {/* Scrollable Cultural & Historical Details */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {/* History */}
            <InfoSection
              icon="book-outline"
              iconColor="#4F46E5"
              iconBg="#EEF2FF"
              title="History & Origins"
            >
              <Text style={styles.paragraph}>{festival.history}</Text>
            </InfoSection>

            {/* Importance */}
            <InfoSection
              icon="heart-outline"
              iconColor="#E11D48"
              iconBg="#FFE4E6"
              title="Why It Matters (Importance)"
            >
              <Text style={styles.paragraph}>{festival.importance}</Text>
            </InfoSection>

            {/* Traditions */}
            <InfoSection
              icon="flame-outline"
              iconColor="#B45309"
              iconBg="#FEF3C7"
              title="Traditions"
            >
              <View style={styles.bulletList}>
                {festival.traditions.map((item, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <View style={[styles.bulletDot, { backgroundColor: '#D97706' }]} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            </InfoSection>

            {/* Celebrations */}
            <InfoSection
              icon="sparkles-outline"
              iconColor="#047857"
              iconBg="#D1FAE5"
              title="Celebrations & Highlights"
            >
              <View style={styles.bulletList}>
                {festival.celebrations.map((item, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <View style={[styles.bulletDot, { backgroundColor: '#059669' }]} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            </InfoSection>

            {/* Student Tip */}
            <View style={styles.tipCard}>
              <Ionicons name="bulb-outline" size={18} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>Student Guide Tip</Text>
                <Text style={styles.tipText}>{festival.culturalTip}</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              {onExploreEvents && (
                <Pressable
                  onPress={() => {
                    onExploreEvents(festival);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    Explore {eventCount} Event{eventCount === 1 ? '' : 's'}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                </Pressable>
              )}
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.closeFooterBtn,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Text style={styles.closeFooterText}>Close</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const InfoSection: React.FC<{
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  iconBg: string;
  title: string;
  children: React.ReactNode;
}> = ({ icon, iconColor, iconBg, title, children }) => (
  <View style={styles.sectionCard}>
    <View style={styles.sectionHead}>
      <View style={[styles.sectionIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={16} color={iconColor} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  hero: {
    paddingHorizontal: spacing.xl,
    paddingTop: 10,
    paddingBottom: spacing.xl,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    opacity: 0.34,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginBottom: spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.md,
  },
  iconTile: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  body: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl + 16,
    gap: spacing.md,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 10,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  bulletList: {
    gap: 9,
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
  actions: {
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  closeFooterBtn: {
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  closeFooterText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
