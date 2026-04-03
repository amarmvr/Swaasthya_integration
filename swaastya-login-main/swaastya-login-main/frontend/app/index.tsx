import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const VALID_EMAIL = 'doctor@swaasthya.com';
const VALID_PASSWORD = 'Swaasthya@123';

const COLORS = {
  primary: '#2F6EDB',
  accent: '#F5A623',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  error: '#E74C3C',
  primaryLight: '#E0E7FF',
};

// Simple medical illustration component (programmatic)
function MedicalIllustration() {
  return (
    <View style={illustrationStyles.container}>
      <View style={illustrationStyles.row}>
        <View style={[illustrationStyles.pill, { backgroundColor: '#D6E4FF' }]}>
          <Ionicons name="heart" size={16} color={COLORS.primary} />
          <Text style={illustrationStyles.pillText}>Healthcare</Text>
        </View>
        <View style={[illustrationStyles.pill, { backgroundColor: '#FFF3D6' }]}>
          <Ionicons name="medkit" size={16} color={COLORS.accent} />
          <Text style={[illustrationStyles.pillText, { color: '#B07A10' }]}>HIMS</Text>
        </View>
        <View style={[illustrationStyles.pill, { backgroundColor: '#D6E4FF' }]}>
          <Ionicons name="pulse" size={16} color={COLORS.primary} />
          <Text style={illustrationStyles.pillText}>Clinical</Text>
        </View>
      </View>
    </View>
  );
}

const illustrationStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = useCallback((value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  }, []);

  const handleContinue = useCallback(async () => {
    Keyboard.dismiss();
    setEmailError('');
    setPasswordError('');

    let hasError = false;

    if (!email.trim() || !validateEmail(email.trim())) {
      setEmailError('Please enter correct mail');
      hasError = true;
    }

    if (!password.trim()) {
      setPasswordError('Please enter correct password');
      hasError = true;
    }

    if (hasError) return;

    setIsLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (email.trim().toLowerCase() === VALID_EMAIL && password === VALID_PASSWORD) {
      setIsLoading(false);
      router.replace('/dashboard');
    } else {
      setIsLoading(false);
      if (email.trim().toLowerCase() !== VALID_EMAIL) {
        setEmailError('Please enter correct mail');
      }
      setPasswordError('Please enter correct password');
    }
  }, [email, password, router, validateEmail]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <Image
              source={require('../assets/images/yantram-logo.jpg')}
              style={styles.logo}
              resizeMode="contain"
              testID="yantram-logo"
            />
            <Text style={styles.appTitle} testID="app-title">SWAASTHYA</Text>
          </View>

          {/* Medical Illustration */}
          <MedicalIllustration />

          {/* Login Card */}
          <View style={styles.loginCard} testID="login-card">
            {/* Email Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[
                styles.inputContainer,
                emailError ? styles.inputError : null,
              ]}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={emailError ? COLORS.error : COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  testID="email-input"
                  style={styles.input}
                  placeholder="hello@example.com"
                  placeholderTextColor="#A0AEC0"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (emailError) setEmailError('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {emailError ? (
                <Text style={styles.errorText} testID="email-error">{emailError}</Text>
              ) : null}
            </View>

            {/* Password Field */}
            <View style={styles.inputGroup}>
              <View style={styles.passwordLabelRow}>
                <Text style={styles.inputLabel}>Password</Text>
                <TouchableOpacity testID="forgot-password-link">
                  <Text style={styles.forgotPassword}>Forgot Password</Text>
                </TouchableOpacity>
              </View>
              <View style={[
                styles.inputContainer,
                passwordError ? styles.inputError : null,
              ]}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={passwordError ? COLORS.error : COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  testID="password-input"
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#A0AEC0"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (passwordError) setPasswordError('');
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  testID="toggle-password-visibility"
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <Text style={styles.errorText} testID="password-error">{passwordError}</Text>
              ) : null}
            </View>

            {/* Keep Me Signed In */}
            <TouchableOpacity
              testID="keep-signed-in-checkbox"
              style={styles.checkboxRow}
              onPress={() => setKeepSignedIn(!keepSignedIn)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox,
                keepSignedIn && styles.checkboxChecked,
              ]}>
                {keepSignedIn && (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                )}
              </View>
              <Text style={styles.checkboxLabel}>Keep Me Signed In</Text>
            </TouchableOpacity>

            {/* Continue Button */}
            <TouchableOpacity
              testID="continue-button"
              style={[styles.continueButton, isLoading && styles.continueButtonDisabled]}
              onPress={handleContinue}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.continueButtonText}>Continue</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer spacing */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 20,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 12,
    letterSpacing: 2,
  },
  loginCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  forgotPassword: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 4,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 9999,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 52,
  },
  continueButtonDisabled: {
    opacity: 0.7,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
