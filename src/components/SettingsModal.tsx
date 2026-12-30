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
import { RegisteredUser, StudentProfile } from '../types';
import { colors, radius, spacing } from '../theme';
import { parseISODate } from '../utils/date';

const CURRENCY_OPTIONS = ['$', '₹', '€', '£'];

interface SettingsModalProps {
  visible: boolean;
  profile: StudentProfile;
  user: RegisteredUser | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onSignOut: () => void;
  onSave: (patch: Partial<StudentProfile>) => void;
  onRequestReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  profile,
  user,
  isAuthenticated,
  onClose,
  onOpenLogin,
  onOpenRegister,
  onSignOut,
  onSave,
  onRequestReset,
}) => {
  const [studentName, setStudentName] = useState(profile.studentName);
  const [campusName, setCampusName] = useState(profile.campusName);
  const [activeFestivalName, setActiveFestivalName] = useState(
    profile.activeFestivalName
  );
  const [activeFestivalDate, setActiveFestivalDate] = useState(
    profile.activeFestivalDate
  );
  const [budgetLimit, setBudgetLimit] = useState(String(profile.budgetLimit));
  const [currencySymbol, setCurrencySymbol] = useState(profile.currencySymbol);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    setStudentName(profile.studentName);
    setCampusName(profile.campusName);
    setActiveFestivalName(profile.activeFestivalName);
    setActiveFestivalDate(profile.activeFestivalDate);
    setBudgetLimit(String(profile.budgetLimit));
    setCurrencySymbol(profile.currencySymbol);
  }, [visible, profile]);

  const handleSave = () => {
    const parsedBudget = Number(budgetLimit);
    if (Number.isNaN(parsedBudget) || parsedBudget < 0) {
      setError('Budget limit must be a valid non-negative number.');
      return;
    }
    if (!parseISODate(activeFestivalDate)) {
      setError('Festival date must use YYYY-MM-DD format.');
      return;
    }
    onSave({
      studentName: studentName.trim() || 'Student',
      campusName: campusName.trim() || 'Campus Union',
      activeFestivalName: activeFestivalName.trim() || 'Campus Fest',
      activeFestivalDate: activeFestivalDate.trim(),
      budgetLimit: parsedBudget,
      currencySymbol,
    });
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
            <Text style={styles.headerTitle}>Planner Settings</Text>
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

            <View style={styles.accountCard}>
              <View style={styles.accountIcon}>
                <Ionicons
                  name={
                    user && isAuthenticated
                      ? 'shield-checkmark'
                      : user
                        ? 'person-circle'
                        : 'person-add-outline'
                  }
                  size={23}
                  color={
                    user && isAuthenticated
                      ? colors.success
                      : user
                        ? colors.warning
                        : colors.indigo
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.accountTitle}>
                  {user
                    ? `${user.name}${isAuthenticated ? ' · Signed in' : ' · Signed out'}`
                    : 'Guest mode'}
                </Text>
                <Text style={styles.accountSub} numberOfLines={1}>
                  {user ? user.email : 'Sign in or register with email & password'}
                </Text>
              </View>
              <Pressable
                onPress={user && !isAuthenticated ? onOpenLogin : onOpenRegister}
                style={styles.accountBtn}
              >
                <Text style={styles.accountBtnText}>
                  {user && !isAuthenticated
                    ? 'Sign in'
                    : user
                      ? 'Edit'
                      : 'Register'}
                </Text>
              </Pressable>
            </View>
            {user && isAuthenticated && (
              <Pressable onPress={onSignOut} style={styles.signOutLink}>
                <Text style={styles.signOutText}>Sign out</Text>
              </Pressable>
            )}
            {!user && (
              <Pressable onPress={onOpenLogin} style={styles.signOutLink}>
                <Text style={[styles.signOutText, { color: colors.indigo }]}>
                  Have an account? Sign in
                </Text>
              </Pressable>
            )}

            <Text style={styles.label}>Your name</Text>
            <TextInput
              value={studentName}
              onChangeText={setStudentName}
              placeholder="Alex"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Campus / College</Text>
            <TextInput
              value={campusName}
              onChangeText={setCampusName}
              placeholder="Campus Union"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Main Festival Name</Text>
            <TextInput
              value={activeFestivalName}
              onChangeText={setActiveFestivalName}
              placeholder="Aura Campus Fest"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Festival Start Date (YYYY-MM-DD)</Text>
            <TextInput
              value={activeFestivalDate}
              onChangeText={setActiveFestivalDate}
              placeholder="2027-01-01"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Festival Budget Limit</Text>
            <TextInput
              value={budgetLimit}
              onChangeText={setBudgetLimit}
              keyboardType="decimal-pad"
              placeholder="120"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Currency</Text>
            <View style={styles.currencyRow}>
              {CURRENCY_OPTIONS.map((sym) => {
                const active = sym === currencySymbol;
                return (
                  <Pressable
                    key={sym}
                    onPress={() => setCurrencySymbol(sym)}
                    style={[
                      styles.currencyChip,
                      active && styles.currencyChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.currencyText,
                        active && styles.currencyTextActive,
                      ]}
                    >
                      {sym}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && { opacity: 0.88 },
              ]}
            >
              <Text style={styles.saveBtnText}>Save Preferences</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={onRequestReset}
              style={({ pressed }) => [
                styles.resetBtn,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons name="refresh-outline" size={18} color={colors.danger} />
              <Text style={styles.resetText}>Reset Sample Data</Text>
            </Pressable>

            <Text style={styles.footerNote}>
              PLANIVA · Simple Festival Planner for Students · Built with React Native & Expo
            </Text>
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
    maxHeight: '90%',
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
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: 4,
  },
  accountIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  accountSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  accountBtn: {
    backgroundColor: colors.indigoSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  accountBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.indigo,
  },
  signOutLink: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
    marginBottom: 4,
  },
  signOutText: {
    fontSize: 12,
    fontWeight: '700',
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
  currencyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  currencyChip: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  currencyChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  currencyText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  currencyTextActive: {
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xl,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resetText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
});
