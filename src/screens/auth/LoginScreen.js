import React, { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography, shadows } from '../../theme';
import {
  CustomTextInput,
  PrimaryButton,
  StatusBadge,
} from '../../components';
import { validateLoginForm } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import { getApiEnvironmentLabel } from '../../config/apiConfig';

export default function LoginScreen() {
  const {
    login,
    isAuthenticating,
    sessionMessage,
    clearSessionMessage,
    restoreSession,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formBannerError, setFormBannerError] = useState('');

  const handleEmailChange = (text) => {
    setEmail(text);
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: '' }));
    }
    if (formBannerError) setFormBannerError('');
    if (sessionMessage) clearSessionMessage();
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
    if (formBannerError) setFormBannerError('');
    if (sessionMessage) clearSessionMessage();
  };

  const handleSignInPress = async () => {
    if (isAuthenticating) return;

    const { isValid, errors } = validateLoginForm({ email, password });

    if (!isValid) {
      setFieldErrors(errors);
      setFormBannerError('Please correct the highlighted fields to continue.');
      return;
    }

    setFieldErrors({});
    setFormBannerError('');
    if (sessionMessage) clearSessionMessage();

    const result = await login(email, password);
    if (!result.success) {
      setFormBannerError(
        result.error?.message ||
          'Unable to sign in. Please verify your credentials and try again.'
      );
    }
  };

  const activeBannerMessage = formBannerError || sessionMessage;
  const envLabel = getApiEnvironmentLabel();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" backgroundColor={colors.background} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : Platform.OS === 'android'
            ? 'height'
            : undefined
        }
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'web' && styles.webScrollContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Mobile Brand Header */}
          <View style={styles.brandBanner}>
            <View style={styles.brandTopRow}>
              <View style={styles.logoBadge}>
                <Ionicons name="business" size={26} color={colors.secondary} />
              </View>
              <StatusBadge label={envLabel} tone="gold" />
            </View>

            <Text style={styles.appName}>ProConstruct</Text>
            <Text style={styles.appSubtitle}>
              Construction Project & Site Management
            </Text>

            <View style={styles.brandAccentBar} />
          </View>

          {/* Login Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.cardHeading}>Sign In to Workspace</Text>
            <Text style={styles.cardDescription}>
              Sign in with your ProConstruct account. Your workspace role and
              permissions are loaded from the server.
            </Text>

            {activeBannerMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.error} />
                <View style={styles.errorBannerBody}>
                  <Text style={styles.errorBannerText}>
                    {activeBannerMessage}
                  </Text>
                  {sessionMessage && !formBannerError ? (
                    <TouchableOpacity
                      onPress={restoreSession}
                      disabled={isAuthenticating}
                      style={styles.retrySessionBtn}
                    >
                      <Text style={styles.retrySessionText}>
                        Retry session check
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            ) : null}

            <CustomTextInput
              label="Email Address"
              value={email}
              onChangeText={handleEmailChange}
              placeholder="name@company.com"
              leftIconName="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              editable={!isAuthenticating}
              error={fieldErrors.email}
            />

            <CustomTextInput
              label="Password"
              value={password}
              onChangeText={handlePasswordChange}
              placeholder="Enter your password"
              leftIconName="lock-closed-outline"
              secureTextEntry
              showPasswordToggle
              returnKeyType="done"
              onSubmitEditing={handleSignInPress}
              editable={!isAuthenticating}
              error={fieldErrors.password}
            />

            <PrimaryButton
              title="Sign In"
              rightIconName="arrow-forward"
              loading={isAuthenticating}
              disabled={isAuthenticating}
              onPress={handleSignInPress}
              size="lg"
              style={styles.loginBtn}
            />

            <Text style={styles.noteText}>
              Authenticated via Construction-PMS API · Sessions expire after 7
              days
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  webScrollContent: {
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  brandBanner: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    ...shadows.elevated,
  },
  brandTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primaryDark,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: typography.sizes.hero,
    fontWeight: typography.weights.extrabold,
    color: colors.white,
    letterSpacing: 0.2,
  },
  appSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.secondaryLight,
    fontWeight: typography.weights.medium,
    marginTop: 4,
  },
  brandAccentBar: {
    width: 56,
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.secondary,
    marginTop: spacing.md,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardHeading: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textAccent,
  },
  cardDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    lineHeight: typography.lineHeights.sm,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.errorBright,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  errorBannerBody: {
    flex: 1,
  },
  errorBannerText: {
    fontSize: typography.sizes.sm,
    color: colors.error,
    fontWeight: typography.weights.medium,
  },
  retrySessionBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  retrySessionText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  loginBtn: {
    marginTop: spacing.xs,
  },
  noteText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 16,
  },
});
