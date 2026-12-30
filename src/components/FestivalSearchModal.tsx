import React, { useMemo, useState } from 'react';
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
import { Festival, FestivalCategory, FestivalEvent } from '../types';
import {
  colors,
  FESTIVAL_CATEGORIES,
  FESTIVAL_CATEGORY_META,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import { formatDayMonth, getDaysUntil } from '../utils/date';

type SearchMode = 'all' | 'name' | 'category';

interface FestivalSearchModalProps {
  visible: boolean;
  festivals: Festival[];
  events: FestivalEvent[];
  onClose: () => void;
  onSelectFestival: (festival: Festival) => void;
  onOpenFestivalInfo: (festival: Festival) => void;
}

const SUGGESTIONS = ['Traditional', 'Native', 'Cultural', 'Heritage', 'TechFest', 'Neon'];

export const FestivalSearchModal: React.FC<FestivalSearchModalProps> = ({
  visible,
  festivals,
  events,
  onClose,
  onSelectFestival,
  onOpenFestivalInfo,
}) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('all');
  const [selectedCategory, setSelectedCategory] = useState<FestivalCategory | 'All'>('All');

  const eventCountByFest = useMemo(() => {
    const map: Record<string, number> = {};
    for (const evt of events) {
      const key = evt.festivalName.trim().toLowerCase();
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [events]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...festivals]
      .filter((fest) => {
        if (selectedCategory !== 'All' && fest.category !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        const nameMatch = fest.name.toLowerCase().includes(q);
        const categoryMatch = fest.category.toLowerCase().includes(q);
        const extraMatch =
          fest.tagline.toLowerCase().includes(q) ||
          fest.campus.toLowerCase().includes(q);

        if (mode === 'name') return nameMatch;
        if (mode === 'category') return categoryMatch;
        return nameMatch || categoryMatch || extraMatch;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [festivals, query, mode, selectedCategory]);

  const handleReset = () => {
    setQuery('');
    setMode('all');
    setSelectedCategory('All');
  };

  const hasActiveFilter = query.trim().length > 0 || selectedCategory !== 'All' || mode !== 'all';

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
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Search Festivals</Text>
              <Text style={styles.subtitle}>
                Find festivals by name or category
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          {/* Search Input */}
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={colors.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={
                mode === 'name'
                  ? 'Type festival name (e.g. Aura, Diya)...'
                  : mode === 'category'
                    ? 'Type category (Cultural, Traditional, Native)...'
                    : 'Search by festival name or category...'
              }
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Search Mode Segment */}
          <View style={styles.segment}>
            {(
              [
                { key: 'all', label: 'All Fields' },
                { key: 'name', label: 'By Name' },
                { key: 'category', label: 'By Category' },
              ] as { key: SearchMode; label: string }[]
            ).map((opt) => {
              const active = mode === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setMode(opt.key)}
                  style={[styles.segmentItem, active && styles.segmentItemActive]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Category Quick Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chipsRow}
          >
            <Pressable
              onPress={() => setSelectedCategory('All')}
              style={[
                styles.chip,
                selectedCategory === 'All' && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCategory === 'All' && styles.chipTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>
            {FESTIVAL_CATEGORIES.map((cat) => {
              const meta = FESTIVAL_CATEGORY_META[cat];
              const active = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.chip,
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
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Results Count Header */}
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {results.length} festival{results.length === 1 ? '' : 's'} found
            </Text>
            {hasActiveFilter && (
              <Pressable onPress={handleReset} hitSlop={6}>
                <Text style={styles.resetText}>Reset</Text>
              </Pressable>
            )}
          </View>

          {/* Results List */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.resultsList}
          >
            {!query.trim() && selectedCategory === 'All' && (
              <View style={styles.suggestBox}>
                <Text style={styles.suggestLabel}>Quick searches</Text>
                <View style={styles.suggestWrap}>
                  {SUGGESTIONS.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => {
                        setQuery(term);
                        const isCat = FESTIVAL_CATEGORIES.some(
                          (c) => c.toLowerCase() === term.toLowerCase()
                        );
                        setMode(isCat ? 'category' : 'name');
                      }}
                      style={styles.suggestPill}
                    >
                      <Ionicons name="trending-up" size={12} color={colors.indigo} />
                      <Text style={styles.suggestPillText}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {results.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="search-outline" size={34} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>No matching festivals</Text>
                <Text style={styles.emptySub}>
                  Try searching by another festival name or category like Cultural, Traditional, or Native.
                </Text>
                <Pressable onPress={handleReset} style={styles.emptyBtn}>
                  <Text style={styles.emptyBtnText}>Reset Search</Text>
                </Pressable>
              </View>
            ) : (
              results.map((festival) => {
                const catMeta = FESTIVAL_CATEGORY_META[festival.category];
                const days = getDaysUntil(festival.startDate);
                const start = formatDayMonth(festival.startDate);
                const count =
                  eventCountByFest[festival.name.trim().toLowerCase()] ?? 0;

                return (
                  <View
                    key={festival.id}
                    style={[styles.resultCard, shadowCard]}
                  >
                    <View
                      style={[
                        styles.resultIcon,
                        { backgroundColor: festival.themeColor },
                      ]}
                    >
                      <Ionicons name={festival.icon} size={20} color="#FFFFFF" />
                    </View>

                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.resultTopRow}>
                        <Text style={styles.resultName} numberOfLines={1}>
                          {festival.name}
                        </Text>
                        <Text style={styles.resultDays}>
                          {days > 0 ? `${days}d` : days === 0 ? 'Today' : 'Past'}
                        </Text>
                      </View>

                      <View style={styles.resultMetaRow}>
                        <View
                          style={[
                            styles.resultCatPill,
                            { backgroundColor: catMeta.bg },
                          ]}
                        >
                          <Ionicons
                            name={catMeta.icon}
                            size={10}
                            color={catMeta.color}
                          />
                          <Text
                            style={[
                              styles.resultCatText,
                              { color: catMeta.color },
                            ]}
                          >
                            {catMeta.label}
                          </Text>
                        </View>
                        <Text style={styles.resultMeta} numberOfLines={1}>
                          {start.monthLabel} {start.numLabel} · {festival.campus}
                        </Text>
                      </View>

                      <View style={styles.resultActions}>
                        <Pressable
                          onPress={() => {
                            onClose();
                            onSelectFestival(festival);
                          }}
                          style={styles.selectBtn}
                        >
                          <Text style={styles.selectBtnText}>
                            View {count} Event{count === 1 ? '' : 's'}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            onClose();
                            onOpenFestivalInfo(festival);
                          }}
                          style={styles.infoBtn}
                        >
                          <Ionicons
                            name="information-circle-outline"
                            size={14}
                            color={colors.indigo}
                          />
                          <Text style={styles.infoBtnText}>Info</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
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
    height: '88%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingHorizontal: spacing.lg,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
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
  chipsScroll: {
    flexGrow: 0,
    marginBottom: spacing.md,
  },
  chipsRow: {
    gap: 7,
    paddingRight: spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  resetText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
  resultsList: {
    paddingBottom: spacing.xxl + 16,
    gap: 10,
  },
  suggestBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 8,
  },
  suggestLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  suggestWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  suggestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  suggestPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.indigo,
  },
  resultCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  resultIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resultName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  resultDays: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  resultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultCatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  resultCatText: {
    fontSize: 10,
    fontWeight: '700',
  },
  resultMeta: {
    flex: 1,
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  resultActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  selectBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  selectBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  infoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  infoBtnText: {
    fontSize: 11,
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
    marginTop: spacing.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
