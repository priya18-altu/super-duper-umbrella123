import React, { useMemo, useState } from 'react';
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
import { ChecklistGroup, ChecklistItem } from '../types';
import {
  CHECKLIST_GROUP_META,
  CHECKLIST_GROUPS,
  colors,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import { TaskFormModal } from '../components/TaskFormModal';

type FilterMode = 'all' | 'pending' | 'done';

export const ChecklistScreen: React.FC = () => {
  const {
    festivals,
    checklist,
    checklistDoneCount,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    resetChecklistChecks,
  } = usePlaniva();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskGroup, setNewTaskGroup] = useState<ChecklistGroup>('Essentials');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<ChecklistItem | null>(null);

  const totalCount = checklist.length;
  const pct = totalCount > 0 ? Math.round((checklistDoneCount / totalCount) * 100) : 0;

  const filteredItems = useMemo(() => {
    return checklist.filter((item) => {
      if (filterMode === 'pending') return !item.done;
      if (filterMode === 'done') return item.done;
      return true;
    });
  }, [checklist, filterMode]);

  const grouped = useMemo(() => {
    return CHECKLIST_GROUPS.map((group) => ({
      group,
      items: filteredItems.filter((item) => item.group === group),
    })).filter((section) => section.items.length > 0);
  }, [filteredItems]);

  const handleQuickAdd = () => {
    if (!newTaskTitle.trim()) return;
    addChecklistItem(newTaskTitle, newTaskGroup, newTaskDesc);
    setNewTaskTitle('');
    setNewTaskDesc('');
  };

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setModalVisible(true);
  };

  const handleOpenEditModal = (item: ChecklistItem) => {
    setEditingTask(item);
    setModalVisible(true);
  };

  const handleModalSubmit = (
    data: {
      title: string;
      description: string;
      group: ChecklistGroup;
      festivalName?: string;
    },
    existingId?: string
  ) => {
    if (existingId) {
      updateChecklistItem(existingId, data);
    } else {
      addChecklistItem(data.title, data.group, data.description, data.festivalName);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Festival Tasks</Text>
          <Text style={styles.subtitle}>
            Track prep tasks with details & reminders
          </Text>
        </View>
        <View style={styles.headerActions}>
          {checklistDoneCount > 0 && (
            <Pressable
              onPress={resetChecklistChecks}
              style={({ pressed }) => [
                styles.resetChip,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Ionicons name="refresh" size={14} color={colors.textSecondary} />
              <Text style={styles.resetChipText}>Reset</Text>
            </Pressable>
          )}
          <Pressable
            onPress={handleOpenAddModal}
            style={({ pressed }) => [
              styles.addHeaderBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addHeaderText}>New Task</Text>
          </Pressable>
        </View>
      </View>

      {/* Progress Card */}
      <View style={[styles.progressCard, shadowCard]}>
        <View style={styles.progressTop}>
          <View>
            <Text style={styles.progressLabel}>Festival readiness</Text>
            <Text style={styles.progressTitle}>
              {checklistDoneCount} of {totalCount} ready
            </Text>
          </View>
          <View style={styles.pctBadge}>
            <Text style={styles.pctText}>{pct}%</Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${totalCount > 0 ? Math.max(3, pct) : 0}%`,
                backgroundColor: pct === 100 ? colors.success : colors.indigo,
              },
            ]}
          />
        </View>
        {pct === 100 && totalCount > 0 && (
          <Text style={styles.allDoneText}>
            You are 100% festival-ready! Have an awesome time 🎉
          </Text>
        )}
      </View>

      {/* Quick Add Box (Name + Description) */}
      <View style={[styles.addCard, shadowCard]}>
        <Text style={styles.quickAddHeading}>Quick Add Task</Text>
        <TextInput
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
          placeholder="Task name (e.g. Bring lantern passes)"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="next"
        />
        <View style={styles.inputRow}>
          <TextInput
            value={newTaskDesc}
            onChangeText={setNewTaskDesc}
            onSubmitEditing={handleQuickAdd}
            placeholder="Task description or reminder notes..."
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { flex: 1 }]}
            returnKeyType="done"
          />
          <Pressable
            onPress={handleQuickAdd}
            accessibilityLabel="Add task"
            style={({ pressed }) => [
              styles.addTaskBtn,
              !newTaskTitle.trim() && { opacity: 0.5 },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.groupChipRow}
        >
          {CHECKLIST_GROUPS.map((grp) => {
            const meta = CHECKLIST_GROUP_META[grp];
            const active = newTaskGroup === grp;
            return (
              <Pressable
                key={grp}
                onPress={() => setNewTaskGroup(grp)}
                style={[
                  styles.groupChip,
                  active && {
                    backgroundColor: meta.color,
                    borderColor: meta.color,
                  },
                ]}
              >
                <Ionicons
                  name={meta.icon}
                  size={12}
                  color={active ? '#FFFFFF' : meta.color}
                />
                <Text
                  style={[
                    styles.groupChipText,
                    active && { color: '#FFFFFF' },
                  ]}
                >
                  {meta.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Filter Segment */}
      <View style={styles.segment}>
        {(
          [
            { key: 'all', label: `All (${totalCount})` },
            { key: 'pending', label: `Pending (${totalCount - checklistDoneCount})` },
            { key: 'done', label: `Done (${checklistDoneCount})` },
          ] as { key: FilterMode; label: string }[]
        ).map((tab) => {
          const active = filterMode === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilterMode(tab.key)}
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

      {/* Grouped Lists */}
      {grouped.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="checkmark-done-circle-outline" size={38} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Nothing here</Text>
          <Text style={styles.emptyDesc}>
            {filterMode === 'pending'
              ? 'All festival tasks are completed!'
              : 'Add a festival task with its name and description above.'}
          </Text>
        </View>
      ) : (
        grouped.map((section) => {
          const meta = CHECKLIST_GROUP_META[section.group];
          return (
            <View key={section.group} style={styles.sectionBlock}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name={meta.icon} size={16} color={meta.color} />
                <Text style={styles.sectionTitle}>{meta.label}</Text>
              </View>

              <View style={[styles.listCard, shadowCard]}>
                {section.items.map((item, idx) => {
                  const isLast = idx === section.items.length - 1;
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        !isLast && styles.itemBorder,
                      ]}
                    >
                      <Pressable
                        onPress={() => toggleChecklistItem(item.id)}
                        hitSlop={6}
                        style={[
                          styles.checkbox,
                          item.done && {
                            backgroundColor: colors.success,
                            borderColor: colors.success,
                          },
                        ]}
                      >
                        {item.done && (
                          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                        )}
                      </Pressable>

                      <Pressable
                        onPress={() => handleOpenEditModal(item)}
                        style={styles.itemContent}
                      >
                        <Text
                          style={[
                            styles.itemText,
                            item.done && styles.itemTextDone,
                          ]}
                        >
                          {item.title}
                        </Text>
                        {item.description.trim().length > 0 && (
                          <Text
                            style={[
                              styles.itemDesc,
                              item.done && styles.itemDescDone,
                            ]}
                            numberOfLines={2}
                          >
                            {item.description}
                          </Text>
                        )}
                        {item.festivalName && (
                          <View style={styles.festTag}>
                            <Ionicons name="sparkles" size={10} color={colors.indigo} />
                            <Text style={styles.festTagText} numberOfLines={1}>
                              {item.festivalName}
                            </Text>
                          </View>
                        )}
                      </Pressable>

                      <Pressable
                        onPress={() => deleteChecklistItem(item.id)}
                        hitSlop={10}
                        accessibilityLabel={`Remove ${item.title}`}
                      >
                        <Ionicons name="close-outline" size={20} color={colors.textMuted} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })
      )}

      <TaskFormModal
        visible={modalVisible}
        editingTask={editingTask}
        festivals={festivals}
        onClose={() => setModalVisible(false)}
        onSubmit={handleModalSubmit}
      />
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
    gap: 8,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  addHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  addHeaderText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  pctBadge: {
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  pctText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.indigo,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  allDoneText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
    marginTop: 10,
  },
  addCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 8,
  },
  quickAddHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  addTaskBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupChipRow: {
    gap: 6,
    marginTop: 2,
  },
  groupChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  groupChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.lg,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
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
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.text,
    fontWeight: '700',
  },
  sectionBlock: {
    marginBottom: spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 10,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceAlt,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  itemContent: {
    flex: 1,
    gap: 3,
  },
  itemText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  itemTextDone: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  itemDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  itemDescDone: {
    color: colors.textMuted,
  },
  festTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginTop: 2,
  },
  festTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.indigo,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  emptyDesc: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
});
