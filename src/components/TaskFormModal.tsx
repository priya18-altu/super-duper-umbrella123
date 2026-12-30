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
import { ChecklistGroup, ChecklistItem, Festival } from '../types';
import {
  CHECKLIST_GROUP_META,
  CHECKLIST_GROUPS,
  colors,
  radius,
  spacing,
} from '../theme';

interface TaskFormModalProps {
  visible: boolean;
  editingTask: ChecklistItem | null;
  festivals: Festival[];
  onClose: () => void;
  onSubmit: (
    data: {
      title: string;
      description: string;
      group: ChecklistGroup;
      festivalName?: string;
    },
    existingId?: string
  ) => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  visible,
  editingTask,
  festivals,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [group, setGroup] = useState<ChecklistGroup>('Essentials');
  const [festivalName, setFestivalName] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setGroup(editingTask.group);
      setFestivalName(editingTask.festivalName || '');
    } else {
      setTitle('');
      setDescription('');
      setGroup('Essentials');
      setFestivalName('');
    }
  }, [visible, editingTask]);

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter a task name.');
      return;
    }
    if (!description.trim()) {
      setError('Please add a short task description.');
      return;
    }
    onSubmit(
      {
        title: title.trim(),
        description: description.trim(),
        group,
        festivalName: festivalName || undefined,
      },
      editingTask?.id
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
                {editingTask ? 'Edit Festival Task' : 'Add Festival Task'}
              </Text>
              <Text style={styles.headerSub}>
                Include task name & description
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

            <Text style={styles.label}>Task Name *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Collect traditional fest pass"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Task Description *</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add details, reminders, pickup booth, or friend coordination notes..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Text style={styles.label}>Category Group</Text>
            <View style={styles.chipWrap}>
              {CHECKLIST_GROUPS.map((grp) => {
                const meta = CHECKLIST_GROUP_META[grp];
                const active = grp === group;
                return (
                  <Pressable
                    key={grp}
                    onPress={() => setGroup(grp)}
                    style={[
                      styles.chip,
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
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Link to Festival (optional)</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.festRow}
            >
              <Pressable
                onPress={() => setFestivalName('')}
                style={[
                  styles.festChip,
                  !festivalName && styles.festChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.festChipText,
                    !festivalName && styles.festChipTextActive,
                  ]}
                >
                  General Prep
                </Text>
              </Pressable>
              {festivals.map((fest) => {
                const active = festivalName === fest.name;
                return (
                  <Pressable
                    key={fest.id}
                    onPress={() => setFestivalName(fest.name)}
                    style={[
                      styles.festChip,
                      active && styles.festChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.festChipText,
                        active && styles.festChipTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {fest.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && { opacity: 0.88 },
              ]}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>
                {editingTask ? 'Save Task Changes' : 'Add Festival Task'}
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
    maxHeight: '88%',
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
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  festRow: {
    gap: 8,
    paddingVertical: 2,
  },
  festChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  festChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  festChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  festChipTextActive: {
    color: '#FFFFFF',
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
