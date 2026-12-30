import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EventCategory, FestivalEvent, RsvpStatus } from '../types';
import {
  colors,
  EVENT_CATEGORIES,
  EVENT_CATEGORY_META,
  radius,
  spacing,
} from '../theme';
import { addDaysISO, isValidTime24, parseISODate } from '../utils/date';

interface EventFormModalProps {
  visible: boolean;
  editingEvent: FestivalEvent | null;
  defaultFestivalName: string;
  defaultDate?: string;
  currencySymbol: string;
  onClose: () => void;
  onSubmit: (data: Omit<FestivalEvent, 'id'>, existingId?: string) => void;
}

export const EventFormModal: React.FC<EventFormModalProps> = ({
  visible,
  editingEvent,
  defaultFestivalName,
  defaultDate,
  currencySymbol,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [festivalName, setFestivalName] = useState(defaultFestivalName);
  const [category, setCategory] = useState<EventCategory>('Music');
  const [date, setDate] = useState(defaultDate || addDaysISO(2));
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [venue, setVenue] = useState('');
  const [price, setPrice] = useState('0');
  const [friendsCount, setFriendsCount] = useState('2');
  const [rsvp, setRsvp] = useState<RsvpStatus>('going');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (editingEvent) {
      setTitle(editingEvent.title);
      setFestivalName(editingEvent.festivalName);
      setCategory(editingEvent.category);
      setDate(editingEvent.date);
      setStartTime(editingEvent.startTime);
      setEndTime(editingEvent.endTime);
      setVenue(editingEvent.venue);
      setPrice(String(editingEvent.price));
      setFriendsCount(String(editingEvent.friendsCount));
      setRsvp(editingEvent.rsvp);
      setNotes(editingEvent.notes);
    } else {
      setTitle('');
      setFestivalName(defaultFestivalName);
      setCategory('Music');
      setDate(defaultDate || addDaysISO(2));
      setStartTime('18:00');
      setEndTime('20:00');
      setVenue('');
      setPrice('0');
      setFriendsCount('2');
      setRsvp('going');
      setNotes('');
    }
  }, [visible, editingEvent, defaultFestivalName, defaultDate]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter an event name.');
      return;
    }
    if (!venue.trim()) {
      setError('Please enter a venue or location.');
      return;
    }
    if (!parseISODate(date)) {
      setError('Date must use YYYY-MM-DD format (e.g. 2027-01-02).');
      return;
    }
    if (!isValidTime24(startTime) || !isValidTime24(endTime)) {
      setError('Time must use 24-hour HH:mm format (e.g. 18:30).');
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Price must be 0 or greater.');
      return;
    }
    const parsedFriends = Math.max(0, Math.round(Number(friendsCount) || 0));

    onSubmit(
      {
        title: title.trim(),
        festivalName: festivalName.trim() || defaultFestivalName,
        category,
        date: date.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        venue: venue.trim(),
        price: parsedPrice,
        rsvp,
        notes: notes.trim(),
        friendsCount: parsedFriends,
      },
      editingEvent?.id
    );
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {editingEvent ? 'Edit Event' : 'Add Festival Event'}
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.form}
          >
            {error.length > 0 && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Text style={styles.label}>Event title *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Indie Night Live"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Festival name</Text>
            <TextInput
              value={festivalName}
              onChangeText={setFestivalName}
              placeholder="e.g. Aura Campus Fest"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.chipWrap}>
              {EVENT_CATEGORIES.map((cat) => {
                const meta = EVENT_CATEGORY_META[cat];
                const active = cat === category;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catChip,
                      active
                        ? { backgroundColor: meta.color, borderColor: meta.color }
                        : { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Ionicons
                      name={meta.icon}
                      size={13}
                      color={active ? '#FFFFFF' : meta.color}
                    />
                    <Text
                      style={[
                        styles.catChipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Date (YYYY-MM-DD) *</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="2027-01-02"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Start (HH:mm)</Text>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="18:00"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>End (HH:mm)</Text>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="20:00"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Venue *</Text>
            <TextInput
              value={venue}
              onChangeText={setVenue}
              placeholder="e.g. Main Amphitheatre"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Ticket ({currencySymbol})</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Friends count</Text>
                <TextInput
                  value={friendsCount}
                  onChangeText={setFriendsCount}
                  keyboardType="number-pad"
                  placeholder="2"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Save status</Text>
            <View style={styles.row}>
              {(['going', 'interested', 'none'] as RsvpStatus[]).map((status) => {
                const active = rsvp === status;
                const label =
                  status === 'going'
                    ? 'Going'
                    : status === 'interested'
                      ? 'Interested'
                      : 'Discover only';
                return (
                  <Pressable
                    key={status}
                    onPress={() => setRsvp(status)}
                    style={[
                      styles.statusChip,
                      active && styles.statusChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        active && styles.statusChipTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Meetup spot, dress code, what to bring..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && { opacity: 0.88 },
              ]}
            >
              <Text style={styles.saveBtnText}>
                {editingEvent ? 'Save Changes' : 'Add to PLANIVA'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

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
    backgroundColor: colors.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl + 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    minHeight: 78,
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  statusChipTextActive: {
    color: '#FFFFFF',
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
