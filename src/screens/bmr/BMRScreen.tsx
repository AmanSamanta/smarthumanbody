// ─────────────────────────────────────────────────────────────
//  BMRScreen — BMR Calculator with real-time updates
//  Uses the Mifflin-St Jeor Equation
// ─────────────────────────────────────────────────────────────

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { useTheme } from '../../hooks/useTheme';
import { useAppSelector } from '../../store/hooks';
import AppCard from '../../components/common/AppCard';
import SectionHeader from '../../components/common/SectionHeader';
import HealthTrendChart from '../../components/charts/HealthTrendChart';
import {
  calculateBMI,
  calculateBMR,
  calculateTDEE,
  getBMICategory,
  getBMIColor,
} from '../../utils/calculations';
import { ACTIVITY_LABELS, ACTIVITY_MULTIPLIERS } from '../../constants';
import { displayHeight, displayWeight } from '../../utils/unitConverter';

const BMRScreen: React.FC = () => {
  const theme = useTheme();
  const profile = useAppSelector((s) => s.user.profile);

  const bmi = useMemo(
    () => (profile ? calculateBMI(profile.weight, profile.height) : 0),
    [profile],
  );

  const bmr = useMemo(
    () =>
      profile
        ? calculateBMR(profile.weight, profile.height, profile.age, profile.gender)
        : 0,
    [profile],
  );

  // TDEE across all activity levels for chart comparison
  const activityChartData = useMemo(
    () =>
      Object.entries(ACTIVITY_MULTIPLIERS).map(([, mult]) =>
        Math.round(bmr * mult),
      ),
    [bmr],
  );

  const activityLabels = ['Sed', 'Light', 'Mod', 'Very', 'Extra'];

  if (!profile) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textSecondary }}>
          Please set up your profile first.
        </Text>
      </View>
    );
  }

  const tdee = calculateTDEE(bmr, profile.activityLevel);
  const bmiCategory = getBMICategory(bmi);
  const bmiColor = getBMIColor(bmi);

  const MetricRow = ({
    label,
    value,
    detail,
    color,
  }: {
    label: string;
    value: string;
    detail?: string;
    color?: string;
  }) => (
    <View style={[styles.metricRow, { borderBottomColor: theme.colors.divider }]}>
      <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.metricValue, { color: color ?? theme.colors.textPrimary }]}>
          {value}
        </Text>
        {detail ? (
          <Text style={[styles.metricDetail, { color: theme.colors.textDisabled }]}>
            {detail}
          </Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="BMR & BMI Calculator" />

      {/* Profile Summary */}
      <AppCard>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Your Profile
        </Text>
        <MetricRow
          label="Height"
          value={displayHeight(profile.height, profile.heightUnit)}
        />
        <MetricRow
          label="Weight"
          value={displayWeight(profile.weight, profile.weightUnit)}
        />
        <MetricRow label="Age" value={`${profile.age} years`} />
        <MetricRow
          label="Gender"
          value={profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}
        />
        <MetricRow
          label="Activity Level"
          value={ACTIVITY_LABELS[profile.activityLevel]}
        />
      </AppCard>

      {/* BMI Card */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Body Mass Index (BMI)
        </Text>

        {/* BMI gauge visual */}
        <View style={styles.bmiContainer}>
          <Text style={[styles.bmiValue, { color: bmiColor }]}>{bmi.toFixed(1)}</Text>
          <Text style={[styles.bmiCategory, { color: bmiColor }]}>{bmiCategory}</Text>
        </View>

        {/* BMI Scale */}
        <View style={styles.bmiScale}>
          {[
            { label: 'Underweight', color: '#3B82F6', range: '< 18.5' },
            { label: 'Normal', color: '#22C55E', range: '18.5–24.9' },
            { label: 'Overweight', color: '#F59E0B', range: '25–29.9' },
            { label: 'Obese', color: '#EF4444', range: '≥ 30' },
          ].map((item) => (
            <View key={item.label} style={styles.scaleItem}>
              <View style={[styles.scaleDot, { backgroundColor: item.color }]} />
              <View>
                <Text style={[styles.scaleLabel, { color: theme.colors.textPrimary }]}>
                  {item.label}
                </Text>
                <Text style={[styles.scaleRange, { color: theme.colors.textDisabled }]}>
                  {item.range}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </AppCard>

      {/* BMR Card */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Basal Metabolic Rate (BMR)
        </Text>
        <Text style={[styles.formula, { color: theme.colors.textDisabled }]}>
          Mifflin-St Jeor Equation
        </Text>

        <View style={styles.bmrHighlight}>
          <Text style={[styles.bmrValue, { color: theme.colors.bmr }]}>
            {bmr.toLocaleString()}
          </Text>
          <Text style={[styles.bmrUnit, { color: theme.colors.textSecondary }]}>
            kcal / day
          </Text>
        </View>

        <Text style={[styles.bmrNote, { color: theme.colors.textDisabled }]}>
          Calories your body burns at complete rest to maintain vital functions.
        </Text>
      </AppCard>

      {/* TDEE Card */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Total Daily Energy Expenditure (TDEE)
        </Text>

        <View style={styles.bmrHighlight}>
          <Text style={[styles.bmrValue, { color: theme.colors.primary }]}>
            {tdee.toLocaleString()}
          </Text>
          <Text style={[styles.bmrUnit, { color: theme.colors.textSecondary }]}>
            kcal / day
          </Text>
        </View>

        <MetricRow
          label="Activity multiplier"
          value={`×${ACTIVITY_MULTIPLIERS[profile.activityLevel]}`}
        />

        <View style={{ marginTop: 16 }}>
          <HealthTrendChart
            title="TDEE by Activity Level"
            labels={activityLabels}
            data={activityChartData}
            color={theme.colors.primary}
            type="bar"
            unit=" kcal"
            height={160}
          />
        </View>

        {/* Macro breakdown */}
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary, marginTop: 16 }]}>
          Estimated Daily Macros
        </Text>
        {[
          {
            label: 'Protein (30%)',
            value: `${Math.round((tdee * 0.3) / 4)}g`,
            color: '#EF4444',
          },
          {
            label: 'Carbohydrates (45%)',
            value: `${Math.round((tdee * 0.45) / 4)}g`,
            color: '#F59E0B',
          },
          { label: 'Fat (25%)', value: `${Math.round((tdee * 0.25) / 9)}g`, color: '#22C55E' },
        ].map((m) => (
          <MetricRow key={m.label} label={m.label} value={m.value} color={m.color} />
        ))}
      </AppCard>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  metricLabel: { fontSize: 14 },
  metricValue: { fontSize: 15, fontWeight: '600' },
  metricDetail: { fontSize: 11 },
  bmiContainer: { alignItems: 'center', paddingVertical: 16 },
  bmiValue: { fontSize: 56, fontWeight: '800' },
  bmiCategory: { fontSize: 18, fontWeight: '600', marginTop: 4 },
  bmiScale: { gap: 8, marginTop: 8 },
  scaleItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  scaleDot: { width: 12, height: 12, borderRadius: 6 },
  scaleLabel: { fontSize: 13, fontWeight: '500' },
  scaleRange: { fontSize: 11 },
  formula: { fontSize: 12, marginBottom: 12, fontStyle: 'italic' },
  bmrHighlight: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 8 },
  bmrValue: { fontSize: 40, fontWeight: '800' },
  bmrUnit: { fontSize: 16, fontWeight: '500' },
  bmrNote: { fontSize: 12, fontStyle: 'italic' },
});

export default BMRScreen;
