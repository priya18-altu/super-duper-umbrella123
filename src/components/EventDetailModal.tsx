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
import { FestivalEvent, RsvpStatus } from '../types';
import { colors, EVENT_CATEGORY_META, radius, spacing } from '../theme';
import { formatCurrency, formatShortDate, formatTimeRange } from '../utils/date';

interface EventDetailModalProps {
  visible: boolean;
  event: FestivalEvent | null;
  currencySymbol: string;
  clashTitles: string[];
  hasLinkedExpense: boolean;
  onClose: () => void;
  onSetRsvp: (rsvp: RsvpStatus) => void;
  onLogTicket: () => void;
  onEdit: () => void;
  onRequestDelete: () => void;
}

const RSVP_OPTIONS: { key: RsvpStatus; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'going', label: 'Going', icon: 'checkmark-circle' },
  { key: 'interested', label: 'Interested', icon: 'star' },
  { key: 'none', label: 'Not saved', icon: 'remove-circle-outline' },
];

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  visible,
  event,
  currencySymbol,
  clashTitles,
  hasLinkedExpense,
  onClose,
  onSetRsvp,
  onLogTicket,
  onEdit,
  onRequestDelete,
}) => {
  if (!event) return null;

  const meta = EVENT_CATEGORY_META[event.category];
  const hasClash = clashTitles.length > 0 && event.rsvp !== 'none';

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
          <View style={styles.handle} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.headerRow}>
              <View style={[styles.categoryPill, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={13} color={meta.color} />
                <Text style={[styles.categoryText, { color: meta.color }]}>
                  {meta.label}
                </Text>
              </View>

              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.title}>{event.title}</Text>
            <Text style={styles.festivalName}>{event.festivalName}</Text>

            {hasClash && (
              <View style={styles.clashBox}>
                <Ionicons name="warning" size={18} color={colors.warning} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.clashTitle}>Schedule clash detected</Text>
                  <Text style={styles.clashDesc}>
                    Overlaps with {clashTitles.join(', ')} on {formatShortDate(event.date)}.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.infoGrid}>
              <InfoRow
                icon="calendar-outline"
                label="Date"
                value={formatShortDate(event.date)}
              />
              <InfoRow
                icon="time-outline"
                label="Time"
                value={formatTimeRange(event.startTime, event.endTime)}
              />
              <InfoRow
                icon="location-outline"
                label="Venue"
                value={event.venue}
              />
              <InfoRow
                icon="ticket-outline"
                label="Entry"
                value={
                  event.price === 0
                    ? 'Free for students'
                    : formatCurrency(event.price, currencySymbol)
                }
              />
              <InfoRow
                icon="people-outline"
                label="Crew"
                value={
                  event.friendsCount > 0
                    ? `${event.friendsCount} friends going / interested`
                    : 'Solo or not added yet'
                }
              />
            </View>

            {event.notes.trim().length > 0 && (
              <View style={styles.notesCard}>
                <Text style={styles.sectionLabel}>Notes</Text>
                <Text style={styles.notesText}>{event.notes}</Text>
              </View>
            )}

            <Text style={styles.sectionLabel}>Your plan</Text>
            <View style={styles.rsvpRow}>
              {RSVP_OPTIONS.map((opt) => {
                const active = event.rsvp === opt.key;
                const activeBg =
                  opt.key === 'going'
                    ? colors.success
                    : opt.key === 'interested'
                      ? colors.warning
                      : colors.textSecondary;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => onSetRsvp(opt.key)}
                    style={({ pressed }) => [
                      styles.rsvpOption,
                      active && { backgroundColor: activeBg, borderColor: activeBg },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={16}
                      color={active ? '#FFFFFF' : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.rsvpOptionText,
                        active && { color: '#FFFFFF' },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {event.price > 0 && (
              <Pressable
                onPress={hasLinkedExpense ? undefined : onLogTicket}
                disabled={hasLinkedExpense}
                style={({ pressed }) => [
                  styles.budgetBtn,
                  hasLinkedExpense && styles.budgetBtnDone,
                  pressed && !hasLinkedExpense && { opacity: 0.85 },
                ]}
              >
                <Ionicons
                  name={hasLinkedExpense ? 'checkmark-done' : 'wallet-outline'}
                  size={18}
                  color={hasLinkedExpense ? colors.success : colors.primary}
                />
                <Text
                  style={[
                    styles.budgetBtnText,
                    hasLinkedExpense && { color: colors.success },
                  ]}
                >
                  {hasLinkedExpense
                    ? `Ticket logged in Budget (${formatCurrency(event.price, currencySymbol)})`
                    : `Log ${formatCurrency(event.price, currencySymbol)} ticket in Budget`}
                </Text>
              </Pressable>
            )}

            <View style={styles.bottomActions}>
              <Pressable
                onPress={onEdit}
                style={({ pressed }) => [
                  styles.secondaryAction,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name="create-outline" size={18} color={colors.text} />
                <Text style={styles.secondaryActionText}>Edit Event</Text>
              </Pressable>

              <Pressable
                onPress={onRequestDelete}
                style={({ pressed }) => [
                  styles.deleteAction,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
                <Text style={styles.deleteActionText}>Delete</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const InfoRow: React.FC<{
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIcon}>
      <Ionicons name={icon} size={17} color={colors.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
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
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: 8,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl + 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
  },
  festivalName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  clashBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  clashTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  clashDesc: {
    fontSize: 12,
    color: '#B45309',
    marginTop: 2,
    lineHeight: 17,
  },
  infoGrid: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 12,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 1,
  },
  notesCard: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rsvpRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.lg,
  },
  rsvpOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rsvpOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  budgetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#FFD1C5',
    marginBottom: spacing.lg,
  },
  budgetBtnDone: {
    backgroundColor: colors.successSoft,
    borderColor: '#A7F3D0',
  },
  budgetBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  deleteAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },
});
