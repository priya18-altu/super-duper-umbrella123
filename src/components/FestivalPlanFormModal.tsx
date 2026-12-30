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
import { Festival, FestivalCategory } from '../types';
import {
  colors,
  FESTIVAL_CATEGORIES,
  FESTIVAL_CATEGORY_META,
  radius,
  spacing,
} from '../theme';
import { addDaysISO, parseISODate } from '../utils/date';

interface ThemePreset {
  themeColor: string;
  accentColor: string;
  label: string;
}

const THEME_PRESETS: ThemePreset[] = [
  { themeColor: '#1E1B4B', accentColor: '#FF5A36', label: 'Indigo' },
  { themeColor: '#78350F', accentColor: '#F59E0B', label: 'Amber' },
  { themeColor: '#064E3B', accentColor: '#34D399', label: 'Emerald' },
  { themeColor: '#881337', accentColor: '#FB7185', label: 'Crimson' },
  { themeColor: '#0C4A6E', accentColor: '#38BDF8', label: 'Ocean' },
  { themeColor: '#4C1D95', accentColor: '#C084FC', label: 'Violet' },
];

const CATEGORY_ICON_MAP: Record<FestivalCategory, Festival['icon']> = {
  Cultural: 'color-palette',
  Traditional: 'flame',
  Native: 'leaf',
  Music: 'musical-notes',
  Tech: 'hardware-chip',
  Campus: 'sparkles',
};

interface FestivalPlanFormModalProps {
  visible: boolean;
  editingFestival: Festival | null;
  defaultCampus: string;
  onClose: () => void;
  onSubmit: (data: Omit<Festival, 'id'>, existingId?: string) => void;
}

export const FestivalPlanFormModal: React.FC<FestivalPlanFormModalProps> = ({
  visible,
  editingFestival,
  defaultCampus,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FestivalCategory>('Cultural');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [campus, setCampus] = useState(defaultCampus);
  const [startDate, setStartDate] = useState(addDaysISO(7));
  const [endDate, setEndDate] = useState(addDaysISO(9));
  const [themeIndex, setThemeIndex] = useState(0);
  const [history, setHistory] = useState('');
  const [traditionsText, setTraditionsText] = useState('');
  const [celebrationsText, setCelebrationsText] = useState('');
  const [culturalTip, setCulturalTip] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (editingFestival) {
      setName(editingFestival.name);
      setCategory(editingFestival.category);
      setTagline(editingFestival.tagline);
      setDescription(editingFestival.description);
      setCampus(editingFestival.campus);
      setStartDate(editingFestival.startDate);
      setEndDate(editingFestival.endDate);
      const foundIdx = THEME_PRESETS.findIndex(
        (p) => p.themeColor.toLowerCase() === editingFestival.themeColor.toLowerCase()
      );
      setThemeIndex(foundIdx >= 0 ? foundIdx : 0);
      setHistory(editingFestival.history);
      setTraditionsText(editingFestival.traditions.join('\n'));
      setCelebrationsText(editingFestival.celebrations.join('\n'));
      setCulturalTip(editingFestival.culturalTip);
    } else {
      setName('');
      setCategory('Cultural');
      setTagline('');
      setDescription('');
      setCampus(defaultCampus);
      setStartDate(addDaysISO(7));
      setEndDate(addDaysISO(9));
      setThemeIndex(0);
      setHistory('');
      setTraditionsText('');
      setCelebrationsText('');
      setCulturalTip('');
    }
  }, [visible, editingFestival, defaultCampus]);

  const handleSave = () => {
    if (name.trim().length < 2) {
      setError('Please enter a festival name.');
      return;
    }
    const parsedStart = parseISODate(startDate);
    const parsedEnd = parseISODate(endDate);
    if (!parsedStart || !parsedEnd) {
      setError('Dates must use YYYY-MM-DD format (e.g. 2027-01-10).');
      return;
    }
    if (parsedEnd.getTime() < parsedStart.getTime()) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    if (description.trim().length < 6) {
      setError('Please add a short festival description or plan details.');
      return;
    }

    const preset = THEME_PRESETS[themeIndex] ?? THEME_PRESETS[0];
    const traditions = traditionsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const celebrations = celebrationsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    onSubmit(
      {
        name: name.trim(),
        category,
        tagline:
          tagline.trim() || `${category} festival at ${campus.trim() || defaultCampus}`,
        description: description.trim(),
        imageKey: editingFestival?.imageKey,
        campus: campus.trim() || defaultCampus,
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        themeColor: preset.themeColor,
        accentColor: preset.accentColor,
        icon: CATEGORY_ICON_MAP[category],
        history:
          history.trim() ||
          `${name.trim()} is a student-planned ${category.toLowerCase()} festival created in PLANIVA to bring friends and clubs together.`,
        importance:
          editingFestival?.importance ||
          'Builds campus community, celebrates shared traditions, and creates lasting memories with friends.',
        traditions:
          traditions.length > 0
            ? traditions
            : ['Opening welcome gathering with friends', 'Capturing group memories together'],
        celebrations:
          celebrations.length > 0
            ? celebrations
            : ['Main festival showcase & activities', 'Food stalls, music, and evening hangout'],
        culturalTip:
          culturalTip.trim() ||
          'Confirm meetup times with your friends early and keep your student ID handy.',
        isCustom: editingFestival?.isCustom ?? true,
      },
      editingFestival?.id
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
            <View>
              <Text style={styles.headerTitle}>
                {editingFestival ? 'Edit Festival Plan' : 'Create Festival Plan'}
              </Text>
              <Text style={styles.headerSub}>
                Add festival name, details & dates
              </Text>
            </View>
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

            <Text style={styles.label}>Festival Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Pongal Campus Celebration"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.chipWrap}>
              {FESTIVAL_CATEGORIES.map((cat) => {
                const meta = FESTIVAL_CATEGORY_META[cat];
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

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Start Date (YYYY-MM-DD) *</Text>
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="2027-01-10"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>End Date (YYYY-MM-DD) *</Text>
                <TextInput
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="2027-01-12"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <Text style={styles.label}>Campus / Venue</Text>
            <TextInput
              value={campus}
              onChangeText={setCampus}
              placeholder="e.g. Main Courtyard"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Short Tagline</Text>
            <TextInput
              value={tagline}
              onChangeText={setTagline}
              placeholder="e.g. Traditional food, folk dance & evening lamps"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Festival Details / Description *</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the festival plan, goals, meetup notes, and what to expect..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Text style={styles.label}>Poster Theme Color</Text>
            <View style={styles.colorRow}>
              {THEME_PRESETS.map((preset, idx) => {
                const active = idx === themeIndex;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => setThemeIndex(idx)}
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: preset.themeColor },
                      active && styles.colorSwatchActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.colorAccentDot,
                        { backgroundColor: preset.accentColor },
                      ]}
                    />
                    {active && (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.sectionDivider}>Optional Cultural & Planning Info</Text>

            <Text style={styles.label}>History / Background</Text>
            <TextInput
              value={history}
              onChangeText={setHistory}
              placeholder="Optional origin or campus story..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textAreaShort]}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.label}>Traditions (comma or new line separated)</Text>
            <TextInput
              value={traditionsText}
              onChangeText={setTraditionsText}
              placeholder="e.g. Lighting lamps, Rangoli art, Group photo"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Celebrations (comma or new line separated)</Text>
            <TextInput
              value={celebrationsText}
              onChangeText={setCelebrationsText}
              placeholder="e.g. Folk dance, Community feast, Live music"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Student Tip</Text>
            <TextInput
              value={culturalTip}
              onChangeText={setCulturalTip}
              placeholder="e.g. Wear traditional attire and arrive by 5:30 PM"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && { opacity: 0.88 },
              ]}
            >
              <Ionicons name="sparkles" size={17} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>
                {editingFestival ? 'Save Festival Plan' : 'Create Festival Plan'}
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
  headerSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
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
    paddingBottom: spacing.xxl + 18,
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
    marginBottom: spacing.sm,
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
  sectionDivider: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginTop: spacing.lg,
    marginBottom: 2,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  textArea: {
    minHeight: 84,
    paddingTop: 12,
  },
  textAreaShort: {
    minHeight: 62,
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
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  colorSwatchActive: {
    borderWidth: 2.5,
    borderColor: colors.primary,
  },
  colorAccentDot: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    opacity: 0.85,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    marginTop: spacing.xl,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
