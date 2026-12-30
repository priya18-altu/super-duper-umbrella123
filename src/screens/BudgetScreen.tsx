import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaniva } from '../context/PlanivaContext';
import { ExpenseItem } from '../types';
import {
  colors,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_META,
  radius,
  shadowCard,
  spacing,
} from '../theme';
import { formatCurrency, formatShortDate } from '../utils/date';

interface BudgetScreenProps {
  onAddExpense: () => void;
  onEditExpense: (expense: ExpenseItem) => void;
  onRequestDeleteExpense: (expense: ExpenseItem) => void;
  onOpenSettings: () => void;
}

export const BudgetScreen: React.FC<BudgetScreenProps> = ({
  onAddExpense,
  onEditExpense,
  onRequestDeleteExpense,
  onOpenSettings,
}) => {
  const { profile, expenses, totalSpent, budgetRemaining } = usePlaniva();

  const limit = Math.max(0, profile.budgetLimit);
  const ratio = limit > 0 ? Math.min(1, totalSpent / limit) : totalSpent > 0 ? 1 : 0;
  const pct = limit > 0 ? Math.round((totalSpent / limit) * 100) : 0;
  const isOver = budgetRemaining < 0;
  const isNear = !isOver && ratio >= 0.8;

  const progressColor = isOver
    ? colors.danger
    : isNear
      ? colors.warning
      : colors.primary;

  const breakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const cat of EXPENSE_CATEGORIES) totals[cat] = 0;
    for (const exp of expenses) {
      totals[exp.category] = (totals[exp.category] || 0) + exp.amount;
    }
    return EXPENSE_CATEGORIES.map((cat) => ({
      category: cat,
      amount: totals[cat],
      share: totalSpent > 0 ? totals[cat] / totalSpent : 0,
    })).filter((item) => item.amount > 0);
  }, [expenses, totalSpent]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Fest Budget</Text>
          <Text style={styles.subtitle}>Keep your student spending on track</Text>
        </View>
        <Pressable
          onPress={onAddExpense}
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Main Budget Summary Card */}
      <View style={[styles.summaryCard, shadowCard]}>
        <View style={styles.summaryTopRow}>
          <View>
            <Text style={styles.summaryLabel}>Remaining balance</Text>
            <Text
              style={[
                styles.remainingValue,
                isOver && { color: colors.danger },
              ]}
            >
              {isOver ? '-' : ''}
              {formatCurrency(Math.abs(budgetRemaining), profile.currencySymbol)}
            </Text>
          </View>

          <Pressable onPress={onOpenSettings} style={styles.editLimitBtn}>
            <Ionicons name="pencil" size={13} color={colors.indigo} />
            <Text style={styles.editLimitText}>Edit limit</Text>
          </Pressable>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(4, Math.round(ratio * 100))}%`,
                backgroundColor: progressColor,
              },
            ]}
          />
        </View>

        <View style={styles.summaryFootRow}>
          <Text style={styles.footText}>
            Spent{' '}
            <Text style={styles.footBold}>
              {formatCurrency(totalSpent, profile.currencySymbol)}
            </Text>
          </Text>
          <Text style={[styles.footText, isOver && { color: colors.danger, fontWeight: '700' }]}>
            {limit > 0 ? `${pct}% of ${formatCurrency(limit, profile.currencySymbol)}` : 'No limit set'}
          </Text>
        </View>

        {isOver && (
          <View style={styles.overBanner}>
            <Ionicons name="alert-circle" size={15} color={colors.danger} />
            <Text style={styles.overText}>
              You are over budget by{' '}
              {formatCurrency(Math.abs(budgetRemaining), profile.currencySymbol)}.
            </Text>
          </View>
        )}
      </View>

      {/* Category Breakdown */}
      {breakdown.length > 0 && (
        <View style={[styles.breakdownCard, shadowCard]}>
          <Text style={styles.cardHeading}>Spending Breakdown</Text>
          {breakdown.map((item) => {
            const meta = EXPENSE_CATEGORY_META[item.category];
            return (
              <View key={item.category} style={styles.breakdownRow}>
                <View style={[styles.catIcon, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={15} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.breakdownLabelRow}>
                    <Text style={styles.breakdownLabel}>{meta.label}</Text>
                    <Text style={styles.breakdownAmount}>
                      {formatCurrency(item.amount, profile.currencySymbol)}
                    </Text>
                  </View>
                  <View style={styles.miniTrack}>
                    <View
                      style={[
                        styles.miniFill,
                        {
                          width: `${Math.max(4, Math.round(item.share * 100))}%`,
                          backgroundColor: meta.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Expense List */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Expenses ({expenses.length})</Text>
        <Pressable onPress={onAddExpense} style={styles.inlineAdd}>
          <Ionicons name="add" size={15} color={colors.primary} />
          <Text style={styles.inlineAddText}>Log spend</Text>
        </Pressable>
      </View>

      {expenses.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="wallet-outline" size={36} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No expenses logged yet</Text>
          <Text style={styles.emptyDesc}>
            Track tickets, snacks, shuttles, and merch so you never run out of fest cash.
          </Text>
          <Pressable onPress={onAddExpense} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Add First Expense</Text>
          </Pressable>
        </View>
      ) : (
        expenses.map((expense) => {
          const meta = EXPENSE_CATEGORY_META[expense.category];
          return (
            <Pressable
              key={expense.id}
              onPress={() => onEditExpense(expense)}
              style={({ pressed }) => [
                styles.expenseCard,
                shadowCard,
                pressed && { opacity: 0.9 },
              ]}
            >
              <View style={[styles.expenseIcon, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={18} color={meta.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.expenseTitle} numberOfLines={1}>
                  {expense.title}
                </Text>
                <Text style={styles.expenseMeta} numberOfLines={1}>
                  {meta.label} · {formatShortDate(expense.date)}
                  {expense.note ? ` · ${expense.note}` : ''}
                </Text>
              </View>
              <View style={styles.expenseRight}>
                <Text style={styles.expenseAmount}>
                  -{formatCurrency(expense.amount, profile.currencySymbol)}
                </Text>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    onRequestDeleteExpense(expense);
                  }}
                  hitSlop={10}
                  accessibilityLabel={`Delete ${expense.title}`}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            </Pressable>
          );
        })
      )}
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
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  remainingValue: {
    fontSize: 34,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  editLimitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  editLimitText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.indigo,
  },
  progressTrack: {
    height: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  summaryFootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  footBold: {
    fontWeight: '800',
    color: colors.text,
  },
  overBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.sm,
    padding: 10,
    marginTop: spacing.md,
  },
  overText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger,
  },
  breakdownCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: 12,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  catIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  breakdownLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  breakdownAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  miniTrack: {
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  inlineAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  inlineAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  expenseIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  expenseMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  expenseRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  expenseAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    fontVariant: ['tabular-nums'],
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
  emptyBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
