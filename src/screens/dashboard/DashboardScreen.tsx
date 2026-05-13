// ─────────────────────────────────────────────────────────────
//  DashboardScreen — main health overview
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAllHealthHistory } from '../../store/slices/healthSlice';
import { setSuggestions } from '../../store/slices/healthSlice';
import HealthMetricCard from '../../components/common/HealthMetricCard';
import AIInsightCard from '../../components/common/AIInsightCard';
import SectionHeader from '../../components/common/SectionHeader';
import AppCard from '../../components/common/AppCard';
import HeartRateChart from '../../components/charts/HeartRateChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { calculateBMI, calculateBMRResult, getBMICategory } from '../../utils/calculations';
import { generateAllSuggestions } from '../../utils/aiSuggestions';
import { displayWeight, displayHeight, formatBMI } from '../../utils/unitConverter';
import { formatTime } from '../../utils/helpers';
import { CHART_CONFIG } from '../../constants';

const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  const profile = useAppSelector((s) => s.user.profile);
  const {
    loading,
    latestHeartRate,
    latestTemperature,
    latestBloodPressure,
    heartRateHistory,
    suggestions,
  } = useAppSelector((s) => s.health);

  const bmi = profile ? calculateBMI(profile.weight, profile.height) : 0;
  const bmrResult = profile ? calculateBMRResult(profile) : null;

  // ── Load history on mount ─────────────────────────────────
  const load = useCallback(() => {
    dispatch(fetchAllHealthHistory());
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  // ── Regenerate AI suggestions when metrics change ─────────
  useEffect(() => {
    if (!profile) return;
    const sug = generateAllSuggestions(
      profile,
      bmi,
      latestHeartRate?.bpm,
      latestTemperature?.value,
      latestBloodPressure?.systolic,
      latestBloodPressure?.diastolic,
    );
    dispatch(setSuggestions(sug));
  }, [profile, bmi, latestHeartRate, latestTemperature, latestBloodPressure, dispatch]);

  // ── Heart rate chart data (last N readings) ────────────────
  const hrChartData = heartRateHistory
    .slice(0, CHART_CONFIG.MAX_HISTORY_POINTS)
    .reverse()
    .map((r) => r.bpm);
  const hrChartLabels = heartRateHistory
    .slice(0, CHART_CONFIG.MAX_HISTORY_POINTS)
    .reverse()
    .map((r) => formatTime(r.timestamp));

  if (!profile) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textSecondary }}>
          Please complete your profile to see metrics.
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Text style={{ color: theme.colors.primary, marginTop: 8, fontWeight: '600' }}>
            Set Up Profile →
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={load}
          tintColor={theme.colors.primary}
        />
      }>
      {/* ── Greeting Header ─── */}
      <LinearGradient
        colors={theme.colors.gradientPrimary}
        style={[styles.greeting, { borderRadius: theme.radius.xl }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View>
          <Text style={styles.greetingSmall}>Good day 👋</Text>
          <Text style={styles.greetingName}>{profile.name}</Text>
          <Text style={styles.greetingSub}>
            {displayWeight(profile.weight, profile.weightUnit)} ·{' '}
            {displayHeight(profile.height, profile.heightUnit)} · Age {profile.age}
          </Text>
        </View>
        <Text style={styles.greetingEmoji}>💓</Text>
      </LinearGradient>

      {/* ── Key Metrics Row ─── */}
      <SectionHeader title="Today's Metrics" />
      <View style={styles.metricsGrid}>
        <HealthMetricCard
          title="BMI"
          value={formatBMI(bmi)}
          subtitle={getBMICategory(bmi)}
          icon={<Text style={styles.metricIcon}>⚖️</Text>}
          accentColor={theme.colors.bmi}
          onPress={() => navigation.navigate('BMR')}
          style={styles.metricCard}
        />
        <HealthMetricCard
          title="BMR"
          value={bmrResult ? bmrResult.bmr.toLocaleString() : '—'}
          unit="kcal"
          subtitle="Basal Metabolic Rate"
          icon={<Text style={styles.metricIcon}>🔥</Text>}
          accentColor={theme.colors.bmr}
          onPress={() => navigation.navigate('BMR')}
          style={styles.metricCard}
        />
        <HealthMetricCard
          title="Heart Rate"
          value={latestHeartRate ? String(latestHeartRate.bpm) : '—'}
          unit="BPM"
          subtitle={latestHeartRate ? 'Last reading' : 'No data'}
          icon={<Text style={styles.metricIcon}>❤️</Text>}
          accentColor={theme.colors.heartRate}
          onPress={() => navigation.navigate('HeartRate')}
          style={styles.metricCard}
        />
        <HealthMetricCard
          title="Temperature"
          value={
            latestTemperature
              ? `${latestTemperature.value.toFixed(1)}°C`
              : '—'
          }
          subtitle={latestTemperature ? 'Last reading' : 'No data'}
          icon={<Text style={styles.metricIcon}>🌡️</Text>}
          accentColor={theme.colors.temperature}
          onPress={() => navigation.navigate('Temperature' as any)}
          style={styles.metricCard}
        />
        <HealthMetricCard
          title="Blood Pressure"
          value={
            latestBloodPressure
              ? `${latestBloodPressure.systolic}/${latestBloodPressure.diastolic}`
              : '—'
          }
          unit="mmHg"
          subtitle="Estimated"
          icon={<Text style={styles.metricIcon}>💊</Text>}
          accentColor={theme.colors.bloodPressure}
          onPress={() => navigation.navigate('BloodPressure' as any)}
          style={styles.metricCard}
        />
        <HealthMetricCard
          title="TDEE"
          value={bmrResult ? bmrResult.tdee.toLocaleString() : '—'}
          unit="kcal"
          subtitle="Daily energy need"
          icon={<Text style={styles.metricIcon}>⚡</Text>}
          accentColor={theme.colors.secondary}
          style={styles.metricCard}
        />
      </View>

      {/* ── Heart Rate Chart ─── */}
      {hrChartData.length > 0 && (
        <AppCard style={{ marginBottom: theme.spacing.base }}>
          <HeartRateChart
            data={hrChartData}
            labels={hrChartLabels}
            title="Heart Rate History"
          />
        </AppCard>
      )}

      {/* ── AI Suggestions ─── */}
      {suggestions.length > 0 && (
        <>
          <SectionHeader
            title="AI Health Insights"
            actionLabel="Analytics →"
            onAction={() => navigation.navigate('Analytics')}
          />
          {suggestions.slice(0, 3).map((s) => (
            <AIInsightCard key={s.id} suggestion={s} />
          ))}
        </>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greeting: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  greetingSmall: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  greetingName: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 2 },
  greetingSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 },
  greetingEmoji: { fontSize: 40 },
  metricsGrid: { gap: 10, marginBottom: 20 },
  metricCard: { marginBottom: 0 },
  metricIcon: { fontSize: 22 },
});

export default DashboardScreen;
