import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadowCard, shadowFloating, spacing } from '../theme';
import { PlanivaLogo } from '../components/PlanivaLogo';
import { RegisteredUser } from '../types';

interface LoginScreenProps {
  existingUser?: RegisteredUser | null;
  onLogin: (
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
  onSwitchToRegister: () => void;
  onSkip: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export const LoginScreen: React.FC<LoginScreenProps> = ({
  existingUser,
  onLogin,
  onSwitchToRegister,
  onSkip,
}) => {
  const [email, setEmail] = useState(existingUser?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutLeft, setLockoutLeft] = useState(0);

  useEffect(() => {
    if (lockoutLeft <= 0) return;
    const timer = setInterval(() => {
      setLockoutLeft((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutLeft]);

  const isLocked = lockoutLeft > 0;

  const handleSubmit = () => {
    if (isLocked) return;

    const nextErrors: { email?: string; password?: string } = {};
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter your password.';
    }
    setFieldErrors(nextErrors);
    setAuthError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const result = onLogin(email.trim().toLowerCase(), password);
    if (!result.ok) {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      setPassword('');
      if (nextCount >= MAX_ATTEMPTS) {
        setLockoutLeft(LOCKOUT_SECONDS);
        setAuthError(
          `Too many failed attempts. Login locked for ${LOCKOUT_SECONDS} seconds.`
        );
      } else {
        setAuthError(result.error ?? 'Invalid email or password.');
      }
      return;
    }

    setFailedAttempts(0);
    setAuthError(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Row */}
        <View style={styles.topRow}>
          <PlanivaLogo size="md" showTagline />
          <Pressable
            onPress={onSkip}
            accessibilityLabel="Skip sign in"
            style={({ pressed }) => [styles.skipPill, pressed && { opacity: 0.72 }]}
          >
            <Text style={styles.skipPillText}>Skip</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* Secure Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerGlow1} />
          <View style={styles.bannerGlow2} />
          <View style={styles.bannerBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#FFFFFF" />
            <Text style={styles.bannerBadgeText}>SECURE LOGIN</Text>
          </View>
          <Text style={styles.bannerTitle}>Welcome back!</Text>
          <Text style={styles.bannerSubtitle}>
            Sign in with your student email and password to unlock your saved festival lineup and budget.
          </Text>
        </View>

        {/* Login Form Card */}
        <View style={[styles.formCard, shadowCard]}>
          {authError && (
            <View
              style={[
                styles.alertBox,
                isLocked && styles.lockoutBox,
              ]}
            >
              <Ionicons
                name={isLocked ? 'time-outline' : 'alert-circle'}
                size={17}
                color={isLocked ? colors.warning : colors.danger}
              />
              <Text
                style={[
                  styles.alertText,
                  isLocked && { color: '#92400E' },
                ]}
              >
                {isLocked
                  ? `Too many failed attempts. Try again in ${lockoutLeft}s.`
                  : authError}
              </Text>
            </View>
          )}

          {/* Email Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'email' && styles.inputWrapFocused,
                fieldErrors.email && styles.inputWrapError,
                isLocked && styles.inputDisabled,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={
                  fieldErrors.email
                    ? colors.danger
                    : focusedField === 'email'
                      ? colors.primary
                      : colors.textMuted
                }
              />
              <TextInput
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                  if (authError && !isLocked) setAuthError(null);
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="student@college.edu"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                editable={!isLocked}
                returnKeyType="next"
                style={styles.input}
              />
            </View>
            {fieldErrors.email && (
              <Text style={styles.errorText}>{fieldErrors.email}</Text>
            )}
          </View>

          {/* Password Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'password' && styles.inputWrapFocused,
                fieldErrors.password && styles.inputWrapError,
                isLocked && styles.inputDisabled,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  fieldErrors.password
                    ? colors.danger
                    : focusedField === 'password'
                      ? colors.primary
                      : colors.textMuted
                }
              />
              <TextInput
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                  if (authError && !isLocked) setAuthError(null);
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                editable={!isLocked}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={10}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
            {fieldErrors.password && (
              <Text style={styles.errorText}>{fieldErrors.password}</Text>
            )}
          </View>

          {/* Attempts Indicator (subtle when > 0) */}
          {failedAttempts > 0 && !isLocked && (
            <Text style={styles.attemptsHint}>
              {MAX_ATTEMPTS - failedAttempts} attempt
              {MAX_ATTEMPTS - failedAttempts === 1 ? '' : 's'} remaining before
              temporary cooldown.
            </Text>
          )}

          {/* Sign In Button */}
          <Pressable
            onPress={handleSubmit}
            disabled={isLocked}
            style={({ pressed }) => [
              styles.submitBtn,
              !isLocked && shadowFloating,
              isLocked && styles.submitBtnDisabled,
              pressed && !isLocked && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Ionicons
              name={isLocked ? 'lock-closed' : 'log-in-outline'}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.submitBtnText}>
              {isLocked ? `Locked (${lockoutLeft}s)` : 'Sign In'}
            </Text>
          </Pressable>

          {/* Switch to Register */}
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>New to PLANIVA? </Text>
            <Pressable onPress={onSwitchToRegister} hitSlop={6}>
              <Text style={styles.switchLink}>Create an account</Text>
            </Pressable>
          </View>
        </View>

        {/* Security Assurance Row */}
        <View style={styles.securityStrip}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.success} />
          <Text style={styles.securityText}>
            Salted hash check · Constant-time verify · 5-attempt lockout
          </Text>
        </View>

        <Text style={styles.privacyNote}>
          Offline demo mode: credentials are verified locally on this device using AsyncStorage.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl + 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  skipPill: {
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
  skipPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  banner: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerGlow1: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(79, 70, 229, 0.45)',
  },
  bannerGlow2: {
    position: 'absolute',
    bottom: -48,
    left: -26,
    width: 125,
    height: 125,
    borderRadius: 62,
    backgroundColor: 'rgba(255, 90, 54, 0.34)',
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.indigo,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  bannerBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: '#FFFFFF',
  },
  bannerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  bannerSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  lockoutBox: {
    backgroundColor: colors.warningSoft,
    borderColor: '#FDE68A',
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputWrapFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputWrapError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
    marginTop: 2,
  },
  attemptsHint: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning,
    textAlign: 'center',
    marginTop: -6,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    marginTop: 2,
  },
  submitBtnDisabled: {
    backgroundColor: colors.textMuted,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  switchText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  switchLink: {
    fontSize: 13,
    color: colors.indigo,
    fontWeight: '800',
  },
  securityStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: spacing.lg,
  },
  securityText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.success,
  },
  privacyNote: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.md,
    lineHeight: 16,
  },
});
