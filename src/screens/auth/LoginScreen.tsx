// ─────────────────────────────────────────────────────────────
//  LoginScreen
// ─────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';

import { AuthStackParamList } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch } from '../../store/hooks';
import { saveProfile } from '../../store/slices/userSlice';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import { validateEmail } from '../../utils/validators';
import { signInWithEmail } from '../../services/firebaseService';
import { generateId } from '../../utils/helpers';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!validateEmail(email)) newErrors.email = 'Enter a valid email address.';
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      Toast.show({ type: 'success', text1: 'Welcome back!', text2: 'Login successful.' });
    } catch (err: unknown) {
      // Fallback: create guest profile for demo
      const message = err instanceof Error ? err.message : 'Login failed';
      Toast.show({ type: 'error', text1: 'Login Error', text2: message });
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = async () => {
    // Allow users to explore without Firebase
    setLoading(true);
    await dispatch(
      saveProfile({
        id: generateId(),
        name: 'Guest User',
        email: '',
        age: 25,
        gender: 'male',
        height: 170,
        weight: 70,
        activityLevel: 'moderately_active',
        heightUnit: 'cm',
        weightUnit: 'kg',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
    );
    setLoading(false);
    Toast.show({ type: 'info', text1: 'Guest Mode', text2: 'You can set up your profile later.' });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient
        colors={theme.colors.gradientPrimary}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <Text style={styles.logo}>💓</Text>
        <Text style={styles.appName}>Health Metrics</Text>
        <Text style={styles.tagline}>Your personal health companion</Text>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        contentContainerStyle={[styles.form, { paddingHorizontal: theme.spacing.base }]}
        keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Sign In</Text>

        <AppInput
          label="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
          error={errors.email}
        />

        <AppInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          error={errors.password}
        />

        <AppButton
          title="Sign In"
          onPress={handleLogin}
          loading={loading}
          style={{ marginTop: 8 }}
        />

        <AppButton
          title="Continue as Guest"
          onPress={handleGuestMode}
          variant="ghost"
          style={{ marginTop: 12 }}
          loading={loading}
        />

        <View style={styles.footer}>
          <Text style={{ color: theme.colors.textSecondary }}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  logo: { fontSize: 56, marginBottom: 8 },
  appName: { fontSize: 28, fontWeight: '800', color: '#fff' },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  form: { paddingTop: 32, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 24 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});

export default LoginScreen;
