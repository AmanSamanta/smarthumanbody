// ─────────────────────────────────────────────────────────────
//  BloodPressureScreen — BP estimator with disclaimer
//  NOTE: All readings are ESTIMATED, not clinical measurements.
// ─────────────────────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Toast from 'react-native-toast-message';

import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addBloodPressureReading } from '../../store/slices/healthSlice';
import AppCard from '../../components/common/AppCard';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import SectionHeader from '../../components/common/SectionHeader';
import HealthTrendChart from '../../components/charts/HealthTrendChart';
import AIInsightCard from '../../components/common/AIInsightCard';
import {
  estimateBloodPressure,
  getBPCategory,
  getBPColor,
} from '../../utils/calculations';
import { generateBPSuggestion } from '../../utils/aiSuggestions';
import { formatDateTime, generateId } from '../../utils/helpers';
import { BP_DISCLAIMER } from '../../constants';
import { ActivityLevel } from '../../types';

const ACTIVITY_OPTIONS: { label: string; value: ActivityLevel }[] = [
  { label: 'Sedentary', value: 'sedentary' },
  { label: 'Lightly', value: 'lightly_active' },
  { label: 'Moderate', value: 'moderately_active' },
  { label: 'Very Active', value: 'very_active' },
];

const BloodPressureScreen: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.user.profile);
  const bpHistory = useAppSelector((s) => s.health.bloodPressureHistory);

  // Inputs — pre-fill from profile
  const [ageStr, setAgeStr] = useState(profile ? String(profile.age) : '');
  const [weightStr, setWeightStr] = useState(profile ? String(profile.weight) : '');
  const [hrStr, setHrStr] = useState('72');
  const [activity, setActivity] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'moderately_active',
  );
  const [saving, setSaving] = useState(false);

  // Real-time estimate
  const estimate = useMemo(() => {
    const age = parseInt(ageStr, 10);
    const weight = parseFloat(weightStr);
    const hr = parseInt(hrStr, 10);
    if (isNaN(age) || isNaN(weight) || isNaN(hr)) return null;
    return estimateBloodPressure(age, weight, hr, activity);
  }, [ageStr, weightStr, hrStr, activity]);

  const category = estimate ? getBPCategory(estimate.systolic, estimate.diastolic) : null;
  const bpColor = estimate ? getBPColor(category!) : theme.colors.textDisabled;
  const suggestion = estimate ? generateBPSuggestion(estimate.systolic, estimate.diastolic) : null;

  const handleSave = async () => {
    if (!estimate) {
      Toast.show({ type: 'error', text1: 'Fill all fields first.' });
      return;
    }
    setSaving(true);
    await dispatch(
      addBloodPressureReading({
        id: generateId(),
        systolic: estimate.systolic,
        diastolic: estimate.diastolic,
        pulse: parseInt(hrStr, 10),
        isEstimated: true,
        timestamp: new Date().toISOString(),
        note: 'Estimated via algorithm',
      }),
    );
    setSaving(false);
    Toast.show({
      type: 'success',
      text1: 'BP Estimate Saved',
      text2: `${estimate.systolic}/${estimate.diastolic} mmHg`,
    });
  };

  // Chart data
  const sysData = bpHistory.slice(0, 7).reverse().map((r) => r.systolic);
  const chartLabels = bpHistory
    .slice(0, 7)
    .reverse()
    .map((r) => {
      const d = new Date(r.timestamp);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="Blood Pressure Estimator" />

      {/* Disclaimer Banner */}
      <View style={[styles.disclaimer, { backgroundColor: theme.colors.warningLight }]}>
        <Text style={[styles.disclaimerIcon]}>⚠️</Text>
        <Text style={[styles.disclaimerText, { color: theme.colors.warning }]}>
          {BP_DISCLAIMER}
        </Text>
      </View>

      {/* Input Card */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <AppInput
          label="Age (years)"
          value={ageStr}
          onChangeText={setAgeStr}
          keyboardType="number-pad"
          placeholder="e.g. 30"
        />
        <AppInput
          label="Weight (kg)"
          value={weightStr}
          onChangeText={setWeightStr}
          keyboardType="decimal-pad"
          placeholder="e.g. 70"
        />
        <AppInput
          label="Resting Heart Rate (BPM)"
          value={hrStr}
          onChangeText={setHrStr}
          keyboardType="number-pad"
          placeholder="e.g. 72"
        />

        {/* Activity Level */}
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          Activity Level
        </Text>
        <View style={styles.activityRow}>
          {ACTIVITY_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setActivity(opt.value)}
              style={[
                styles.activityBtn,
                {
                  backgroundColor:
                    activity === opt.value ? theme.colors.primary : theme.colors.surface,
                  borderColor:
                    activity === opt.value ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: activity === opt.value ? '#fff' : theme.colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '600',
                }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </AppCard>

      {/* Result Display */}
      {estimate && (
        <AppCard style={{ marginTop: theme.spacing.md }}>
          <Text style={[styles.resultTitle, { color: theme.colors.textPrimary }]}>
            Estimated Reading
          </Text>
          <View style={styles.bpDisplay}>
            <View style={styles.bpNumber}>
              <Text style={[styles.bpValue, { color: bpColor }]}>
                {estimate.systolic}
              </Text>
              <Text style={[styles.bpLabel, { color: theme.colors.textDisabled }]}>
                SYSTOLIC
              </Text>
            </View>
            <Text style={[styles.bpSlash, { color: theme.colors.textDisabled }]}>/</Text>
            <View style={styles.bpNumber}>
              <Text style={[styles.bpValue, { color: bpColor }]}>
                {estimate.diastolic}
              </Text>
              <Text style={[styles.bpLabel, { color: theme.colors.textDisabled }]}>
                DIASTOLIC
              </Text>
            </View>
            <Text style={[styles.bpUnit, { color: theme.colors.textDisabled }]}>mmHg</Text>
          </View>

          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: bpColor + '22', borderColor: bpColor },
            ]}>
            <Text style={[styles.categoryText, { color: bpColor }]}>{category}</Text>
          </View>

          <AppButton
            title="Save This Estimate"
            onPress={handleSave}
            loading={saving}
            style={{ marginTop: 16 }}
          />
        </AppCard>
      )}

      {/* AI Suggestion */}
      {suggestion && (
        <AIInsightCard suggestion={suggestion} style={{ marginTop: theme.spacing.md }} />
      )}

      {/* Reference Ranges */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          BP Categories (mmHg)
        </Text>
        {[
          { label: 'Normal', range: '< 120/80', color: '#22C55E' },
          { label: 'Elevated', range: '120–129 / <80', color: '#F59E0B' },
          { label: 'Hypertension Stage 1', range: '130–139 / 80–89', color: '#EF4444' },
          { label: 'Hypertension Stage 2', range: '≥ 140 / ≥ 90', color: '#DC2626' },
          { label: 'Hypertensive Crisis', range: '> 180 / > 120', color: '#7F1D1D' },
        ].map((item) => (
          <View key={item.label} style={[styles.rangeRow, { borderBottomColor: theme.colors.divider }]}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={[styles.rangeLabel, { color: theme.colors.textPrimary }]}>
              {item.label}
            </Text>
            <Text style={[styles.rangeValue, { color: theme.colors.textDisabled }]}>
              {item.range}
            </Text>
          </View>
        ))}
      </AppCard>

      {/* History Chart */}
      {sysData.length > 1 && (
        <AppCard style={{ marginTop: theme.spacing.md }}>
          <HealthTrendChart
            title="Systolic BP History"
            labels={chartLabels}
            data={sysData}
            color={theme.colors.bloodPressure}
            unit=" mmHg"
            type="line"
          />
        </AppCard>
      )}

      {/* History List */}
      {bpHistory.length > 0 && (
        <>
          <SectionHeader title="Reading History" style={{ marginTop: theme.spacing.md }} />
          {bpHistory.slice(0, 8).map((r) => (
            <View
              key={r.id}
              style={[styles.histRow, { borderBottomColor: theme.colors.divider }]}>
              <Text style={{ fontSize: 22 }}>💊</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={[
                    styles.histValue,
                    { color: getBPColor(getBPCategory(r.systolic, r.diastolic)) },
                  ]}>
                  {r.systolic}/{r.diastolic} mmHg
                </Text>
                <Text style={[styles.histTime, { color: theme.colors.textDisabled }]}>
                  {formatDateTime(r.timestamp)}
                  {r.isEstimated ? '  (est.)' : ''}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  disclaimer: { borderRadius: 12, padding: 14, flexDirection: 'row', gap: 10 },
  disclaimerIcon: { fontSize: 18, marginTop: 1 },
  disclaimerText: { flex: 1, fontSize: 13, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: '500', marginBottom: 8 },
  activityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  activityBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  resultTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  bpDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  bpNumber: { alignItems: 'center' },
  bpValue: { fontSize: 52, fontWeight: '900', lineHeight: 56 },
  bpLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  bpSlash: { fontSize: 52, fontWeight: '300', lineHeight: 56 },
  bpUnit: { fontSize: 14, marginBottom: 8 },
  categoryBadge: {
    borderRadius: 10,
    borderWidth: 2,
    padding: 10,
    alignItems: 'center',
  },
  categoryText: { fontWeight: '700', fontSize: 15 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  rangeLabel: { flex: 1, fontSize: 13 },
  rangeValue: { fontSize: 12 },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  histValue: { fontSize: 16, fontWeight: '700' },
  histTime: { fontSize: 12, marginTop: 2 },
});

export default BloodPressureScreen;
