// ─────────────────────────────────────────────────────────────
//  RegisterScreen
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
import Toast from 'react-native-toast-message';

import { AuthStackParamList } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch } from '../../store/hooks';
import { saveProfile } from '../../store/slices/userSlice';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import { validateEmail, validatePassword } from '../../utils/validators';
import { registerWithEmail } from '../../services/firebaseService';
import { generateId } from '../../utils/helpers';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'>;
};

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters.';
    if (!validateEmail(email)) newErrors.email = 'Enter a valid email address.';
    const pwdResult = validatePassword(password);
    if (!pwdResult.isValid) newErrors.password = pwdResult.errors.password;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const uid = await registerWithEmail(email.trim(), password);
      await dispatch(
        saveProfile({
          id: uid,
          name: name.trim(),
          email: email.trim(),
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
      Toast.show({ type: 'success', text1: 'Account Created!', text2: 'Welcome to Health Metrics.' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      // Fallback: create local-only account
      await dispatch(
        saveProfile({
          id: generateId(),
          name: name.trim(),
          email: email.trim(),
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
      Toast.show({ type: 'info', text1: 'Offline Mode', text2: `Saved locally. (${message})` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}
        keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={{ color: theme.colors.primary, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Sign up to start tracking your health
        </Text>

        <AppInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="John Doe"
          error={errors.name}
        />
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
          placeholder="At least 8 characters"
          error={errors.password}
        />

        <AppButton
          title="Create Account"
          onPress={handleRegister}
          loading={loading}
          style={{ marginTop: 8 }}
        />

        <View style={styles.footer}>
          <Text style={{ color: theme.colors.textSecondary }}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 60, paddingBottom: 40 },
  back: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, marginBottom: 32 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});

export default RegisterScreen;
