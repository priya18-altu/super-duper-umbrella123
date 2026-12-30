import React, { useMemo, useState } from 'react';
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

interface RegisterScreenProps {
  existingUser?: RegisteredUser | null;
  onRegister: (name: string, email: string, password: string) => void;
  onSwitchToLogin?: () => void;
  onSkip: () => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password: string): {
  label: string;
  level: number;
  color: string;
} {
  if (!password) return { label: '', level: 0, color: colors.border };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 9) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', level: 1, color: colors.danger };
  if (score === 2) return { label: 'Fair', level: 2, color: colors.warning };
  return { label: 'Strong', level: 3, color: colors.success };
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  existingUser,
  onRegister,
  onSwitchToLogin,
  onSkip,
}) => {
  const [name, setName] = useState(existingUser?.name ?? '');
  const [email, setEmail] = useState(existingUser?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'name' | 'email' | 'password' | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    return next;
  };

  const handleSubmit = () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onRegister(name.trim(), email.trim().toLowerCase(), password);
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
            accessibilityLabel={existingUser ? 'Close registration' : 'Skip registration'}
            style={({ pressed }) => [styles.skipPill, pressed && { opacity: 0.72 }]}
          >
            <Text style={styles.skipPillText}>
              {existingUser ? 'Back' : 'Skip'}
            </Text>
            <Ionicons
              name={existingUser ? 'close' : 'arrow-forward'}
              size={14}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>

        {/* Festive Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerGlow1} />
          <View style={styles.bannerGlow2} />
          <View style={styles.bannerBadge}>
            <Ionicons name="sparkles" size={12} color="#FFFFFF" />
            <Text style={styles.bannerBadgeText}>STUDENT REGISTRATION</Text>
          </View>
          <Text style={styles.bannerTitle}>
            {existingUser ? 'Update your account' : 'Create your account'}
          </Text>
          <Text style={styles.bannerSubtitle}>
            Save your campus festival lineup, track spending, and keep your crew in sync.
          </Text>
        </View>

        {/* Form Card */}
        <View style={[styles.formCard, shadowCard]}>
          {/* Full Name Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'name' && styles.inputWrapFocused,
                errors.name && styles.inputWrapError,
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={
                  errors.name
                    ? colors.danger
                    : focusedField === 'name'
                      ? colors.primary
                      : colors.textMuted
                }
              />
              <TextInput
                value={name}
                onChangeText={(val) => {
                  setName(val);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter your name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                textContentType="name"
                returnKeyType="next"
                style={styles.input}
              />
            </View>
            {errors.name && (
              <Text style={styles.errorText}>{errors.name}</Text>
            )}
          </View>

          {/* Email Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'email' && styles.inputWrapFocused,
                errors.email && styles.inputWrapError,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={
                  errors.email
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
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="student@college.edu"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                returnKeyType="next"
                style={styles.input}
              />
            </View>
            {errors.email && (
              <Text style={styles.errorText}>{errors.email}</Text>
            )}
          </View>

          {/* Password Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'password' && styles.inputWrapFocused,
                errors.password && styles.inputWrapError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  errors.password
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
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="newPassword"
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

            {/* Live Password Strength Meter */}
            {password.length > 0 && (
              <View style={styles.strengthRow}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3].map((step) => (
                    <View
                      key={step}
                      style={[
                        styles.strengthBar,
                        {
                          backgroundColor:
                            strength.level >= step ? strength.color : colors.surfaceAlt,
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={[styles.strengthLabel, { color: strength.color }]}>
                  {strength.label}
                </Text>
              </View>
            )}

            {errors.password && (
              <Text style={styles.errorText}>{errors.password}</Text>
            )}
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitBtn,
              shadowFloating,
              pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Text style={styles.submitBtnText}>
              {existingUser ? 'Save Account' : 'Create Account'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

          {/* Secondary Action */}
          {onSwitchToLogin ? (
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Already have an account? </Text>
              <Pressable onPress={onSwitchToLogin} hitSlop={6}>
                <Text style={styles.switchLink}>Sign in</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={onSkip}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.secondaryBtnText}>
                {existingUser
                  ? 'Return to Planner'
                  : 'Continue exploring without an account'}
              </Text>
            </Pressable>
          )}
        </View>

        {/* Perks Strip */}
        <View style={styles.perksRow}>
          <PerkItem icon="calendar-outline" label="Sync lineup" />
          <PerkItem icon="wallet-outline" label="Track budget" />
          <PerkItem icon="checkbox-outline" label="Pack smarter" />
        </View>

        <Text style={styles.privacyNote}>
          Demo account details are saved locally on this device using AsyncStorage.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const PerkItem: React.FC<{
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
}> = ({ icon, label }) => (
  <View style={styles.perkItem}>
    <View style={styles.perkIcon}>
      <Ionicons name={icon} size={15} color={colors.indigo} />
    </View>
    <Text style={styles.perkLabel}>{label}</Text>
  </View>
);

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
    backgroundColor: '#1E1B4B',
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerGlow1: {
    position: 'absolute',
    top: -42,
    right: -32,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 90, 54, 0.36)',
  },
  bannerGlow2: {
    position: 'absolute',
    bottom: -48,
    left: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(99, 102, 241, 0.38)',
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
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
    fontSize: 25,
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
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
    minWidth: 42,
    textAlign: 'right',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    marginTop: 4,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.indigo,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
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
  perksRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  perkItem: {
    alignItems: 'center',
    gap: 6,
  },
  perkIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  privacyNote: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.lg,
    lineHeight: 16,
  },
});
