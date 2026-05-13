// ─────────────────────────────────────────────────────────────
//  ProfileScreen — view & edit user health profile
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
} from 'react-native';
import Toast from 'react-native-toast-message';

import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { saveProfile } from '../../store/slices/userSlice';
import { toggleTheme } from '../../store/slices/themeSlice';
import { UserProfile, Gender, ActivityLevel, HeightUnit, WeightUnit } from '../../types';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import AppCard from '../../components/common/AppCard';
import SectionHeader from '../../components/common/SectionHeader';
import { validateProfileForm } from '../../utils/validators';
import { toKg, toCm } from '../../utils/unitConverter';
import { ACTIVITY_LABELS } from '../../constants';
import { generateId } from '../../utils/helpers';

const GENDERS: { label: string; value: Gender }[] = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
];

const ACTIVITIES: { label: string; value: ActivityLevel }[] = [
  { label: 'Sedentary', value: 'sedentary' },
  { label: 'Lightly Active', value: 'lightly_active' },
  { label: 'Moderately Active', value: 'moderately_active' },
  { label: 'Very Active', value: 'very_active' },
  { label: 'Extra Active', value: 'extra_active' },
];

const ProfileScreen: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.user.profile);
  const isDark = useAppSelector((s) => s.theme.isDark);
  const loading = useAppSelector((s) => s.user.loading);

  // Form state (all stored in display units, converted on save)
  const [name, setName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [ageStr, setAgeStr] = useState(profile ? String(profile.age) : '');
  const [heightStr, setHeightStr] = useState(profile ? String(profile.height) : '');
  const [weightStr, setWeightStr] = useState(profile ? String(profile.weight) : '');
  const [gender, setGender] = useState<Gender>(profile?.gender ?? 'male');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'moderately_active',
  );
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(profile?.heightUnit ?? 'cm');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(profile?.weightUnit ?? 'kg');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync form when profile loads
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email ?? '');
      setAgeStr(String(profile.age));
      setHeightStr(String(profile.height));
      setWeightStr(String(profile.weight));
      setGender(profile.gender);
      setActivityLevel(profile.activityLevel);
      setHeightUnit(profile.heightUnit);
      setWeightUnit(profile.weightUnit);
    }
  }, [profile]);

  const handleSave = async () => {
    const heightCm = toCm(parseFloat(heightStr) || 0, heightUnit);
    const weightKg = toKg(parseFloat(weightStr) || 0, weightUnit);
    const age = parseInt(ageStr, 10) || 0;

    const validation = validateProfileForm({ name, email, age, height: heightCm, weight: weightKg });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    const updated: UserProfile = {
      id: profile?.id ?? generateId(),
      name: name.trim(),
      email: email.trim(),
      age,
      gender,
      height: heightCm,
      weight: weightKg,
      activityLevel,
      heightUnit,
      weightUnit,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await dispatch(saveProfile(updated));
    Toast.show({ type: 'success', text1: 'Profile saved!', text2: 'Your data has been updated.' });
  };

  const SegmentPicker = <T extends string>({
    label,
    options,
    selected,
    onSelect,
  }: {
    label: string;
    options: { label: string; value: T }[];
    selected: T;
    onSelect: (v: T) => void;
  }) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
      <View style={styles.segmentRow}>
        {options.map((opt) => {
          const isActive = opt.value === selected;
          return (
            <TouchableOpacity
              key={opt.value}
              onPress={() => onSelect(opt.value)}
              style={[
                styles.segment,
                {
                  backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                  borderColor: isActive ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: isActive ? '#fff' : theme.colors.textSecondary,
                  fontSize: 13,
                  fontWeight: '600',
                }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="My Profile" />

      <AppCard>
        <AppInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          error={errors.name}
          placeholder="Your name"
        />
        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
          placeholder="Optional"
        />
        <AppInput
          label="Age (years)"
          value={ageStr}
          onChangeText={setAgeStr}
          keyboardType="number-pad"
          error={errors.age}
          placeholder="e.g. 28"
        />

        <SegmentPicker
          label="Gender"
          options={GENDERS}
          selected={gender}
          onSelect={setGender}
        />
      </AppCard>

      <AppCard style={{ marginTop: theme.spacing.md }}>
        <SectionHeader title="Body Measurements" />

        {/* Height unit toggle */}
        <View style={styles.unitToggleRow}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            Height Unit
          </Text>
          <View style={styles.segmentRow}>
            {(['cm', 'inch'] as HeightUnit[]).map((u) => (
              <TouchableOpacity
                key={u}
                onPress={() => setHeightUnit(u)}
                style={[
                  styles.segment,
                  {
                    backgroundColor: heightUnit === u ? theme.colors.primary : theme.colors.surface,
                    borderColor: heightUnit === u ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={{
                    color: heightUnit === u ? '#fff' : theme.colors.textSecondary,
                    fontSize: 13,
                    fontWeight: '600',
                  }}>
                  {u}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <AppInput
          label={`Height (${heightUnit})`}
          value={heightStr}
          onChangeText={setHeightStr}
          keyboardType="decimal-pad"
          error={errors.height}
          placeholder={heightUnit === 'cm' ? '170' : '67'}
        />

        {/* Weight unit toggle */}
        <View style={styles.unitToggleRow}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            Weight Unit
          </Text>
          <View style={styles.segmentRow}>
            {(['kg', 'lb'] as WeightUnit[]).map((u) => (
              <TouchableOpacity
                key={u}
                onPress={() => setWeightUnit(u)}
                style={[
                  styles.segment,
                  {
                    backgroundColor: weightUnit === u ? theme.colors.primary : theme.colors.surface,
                    borderColor: weightUnit === u ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={{
                    color: weightUnit === u ? '#fff' : theme.colors.textSecondary,
                    fontSize: 13,
                    fontWeight: '600',
                  }}>
                  {u}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <AppInput
          label={`Weight (${weightUnit})`}
          value={weightStr}
          onChangeText={setWeightStr}
          keyboardType="decimal-pad"
          error={errors.weight}
          placeholder={weightUnit === 'kg' ? '70' : '154'}
        />
      </AppCard>

      <AppCard style={{ marginTop: theme.spacing.md }}>
        <SegmentPicker
          label="Activity Level"
          options={ACTIVITIES}
          selected={activityLevel}
          onSelect={setActivityLevel}
        />
        <Text style={[styles.activityHint, { color: theme.colors.textDisabled }]}>
          {activityLevel === 'sedentary' && 'Little or no exercise, desk job'}
          {activityLevel === 'lightly_active' && 'Light exercise 1–3 days/week'}
          {activityLevel === 'moderately_active' && 'Moderate exercise 3–5 days/week'}
          {activityLevel === 'very_active' && 'Hard exercise 6–7 days/week'}
          {activityLevel === 'extra_active' && 'Very hard exercise + physical job'}
        </Text>
      </AppCard>

      {/* Appearance */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <View style={styles.themeRow}>
          <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Dark Mode</Text>
          <Switch
            value={isDark}
            onValueChange={() => dispatch(toggleTheme())}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </AppCard>

      <AppButton
        title="Save Profile"
        onPress={handleSave}
        loading={loading}
        style={{ marginTop: 24, marginBottom: 40 }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  label: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  unitToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityHint: { fontSize: 12, marginTop: -8, marginBottom: 4 },
});

export default ProfileScreen;
