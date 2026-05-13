// ─────────────────────────────────────────────────────────────
//  AnalyticsScreen — weekly trends, all AI suggestions, stats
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
import AIInsightCard from '../../components/common/AIInsightCard';
import { getHeartRateColor, getTemperatureColor } from '../../utils/calculations';
import { celsiusToFahrenheit } from '../../utils/unitConverter';

const AnalyticsScreen: React.FC = () => {
  const theme = useTheme();
  const profile = useAppSelector((s) => s.user.profile);
  const { heartRateHistory, temperatureHistory, bloodPressureHistory, suggestions } =
    useAppSelector((s) => s.health);

  // ── Build weekly chart data (last 7 entries each) ─────────
  const hrData = useMemo(
    () =>
      heartRateHistory
        .slice(0, 7)
        .reverse()
        .map((r) => r.bpm),
    [heartRateHistory],
  );
  const hrLabels = useMemo(
    () =>
      heartRateHistory
        .slice(0, 7)
        .reverse()
        .map((r) => {
          const d = new Date(r.timestamp);
          return `${d.getDate()}/${d.getMonth() + 1}`;
        }),
    [heartRateHistory],
  );

  const tempData = useMemo(
    () =>
      temperatureHistory
        .slice(0, 7)
        .reverse()
        .map((r) =>
          profile?.heightUnit === 'inch' ? celsiusToFahrenheit(r.value) : r.value,
        ),
    [temperatureHistory, profile],
  );
  const tempLabels = useMemo(
    () =>
      temperatureHistory
        .slice(0, 7)
        .reverse()
        .map((r) => {
          const d = new Date(r.timestamp);
          return `${d.getDate()}/${d.getMonth() + 1}`;
        }),
    [temperatureHistory],
  );

  const sysData = useMemo(
    () =>
      bloodPressureHistory
        .slice(0, 7)
        .reverse()
        .map((r) => r.systolic),
    [bloodPressureHistory],
  );
  const diaData = useMemo(
    () =>
      bloodPressureHistory
        .slice(0, 7)
        .reverse()
        .map((r) => r.diastolic),
    [bloodPressureHistory],
  );
  const bpLabels = useMemo(
    () =>
      bloodPressureHistory
        .slice(0, 7)
        .reverse()
        .map((r) => {
          const d = new Date(r.timestamp);
          return `${d.getDate()}/${d.getMonth() + 1}`;
        }),
    [bloodPressureHistory],
  );

  // ── Summary stats ─────────────────────────────────────────
  const hrAvg = hrData.length
    ? Math.round(hrData.reduce((a, b) => a + b, 0) / hrData.length)
    : null;
  const hrMin = hrData.length ? Math.min(...hrData) : null;
  const hrMax = hrData.length ? Math.max(...hrData) : null;

  const tempAvg = tempData.length
    ? (tempData.reduce((a, b) => a + b, 0) / tempData.length).toFixed(1)
    : null;

  const sysAvg = sysData.length
    ? Math.round(sysData.reduce((a, b) => a + b, 0) / sysData.length)
    : null;
  const diaAvg = diaData.length
    ? Math.round(diaData.reduce((a, b) => a + b, 0) / diaData.length)
    : null;

  const StatCard = ({
    label,
    avg,
    min,
    max,
    unit,
    color,
    icon,
  }: {
    label: string;
    avg: number | string | null;
    min?: number | null;
    max?: number | null;
    unit: string;
    color: string;
    icon: string;
  }) => (
    <View style={[styles.statCard, { backgroundColor: color + '18', borderColor: color }]}>
      <Text style={{ fontSize: 24, marginBottom: 4 }}>{icon}</Text>
      <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.statAvg, { color }]}>
        {avg !== null ? `${avg}${unit}` : '—'}
      </Text>
      {min !== undefined && max !== undefined && min !== null && max !== null && (
        <Text style={[styles.statMinMax, { color: theme.colors.textDisabled }]}>
          {min}{unit} – {max}{unit}
        </Text>
      )}
    </View>
  );

  const hasAnyData =
    hrData.length > 0 || tempData.length > 0 || sysData.length > 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="Health Analytics" />

      {!hasAnyData ? (
        <AppCard>
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📊</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
              No data yet
            </Text>
            <Text style={[styles.emptyMsg, { color: theme.colors.textSecondary }]}>
              Take heart rate measurements, log your temperature and blood pressure to see
              your trends here.
            </Text>
          </View>
        </AppCard>
      ) : (
        <>
          {/* Summary Stats */}
          <SectionHeader title="7-Day Summary" />
          <View style={styles.statsRow}>
            <StatCard
              label="Heart Rate"
              avg={hrAvg}
              min={hrMin}
              max={hrMax}
              unit=" BPM"
              color={theme.colors.heartRate}
              icon="❤️"
            />
            <StatCard
              label="Temperature"
              avg={tempAvg}
              unit="°C"
              color={theme.colors.temperature}
              icon="🌡️"
            />
            <StatCard
              label="Systolic BP"
              avg={sysAvg}
              unit=" mmHg"
              color={theme.colors.bloodPressure}
              icon="💊"
            />
          </View>

          {/* Heart Rate Chart */}
          {hrData.length > 1 && (
            <AppCard style={{ marginTop: theme.spacing.md }}>
              <HealthTrendChart
                title="Heart Rate (BPM)"
                labels={hrLabels}
                data={hrData}
                color={theme.colors.heartRate}
                unit=" BPM"
                type="line"
              />
            </AppCard>
          )}

          {/* Temperature Chart */}
          {tempData.length > 1 && (
            <AppCard style={{ marginTop: theme.spacing.md }}>
              <HealthTrendChart
                title="Body Temperature (°C)"
                labels={tempLabels}
                data={tempData}
                color={theme.colors.temperature}
                unit="°C"
                type="line"
              />
            </AppCard>
          )}

          {/* Blood Pressure Chart */}
          {sysData.length > 1 && (
            <AppCard style={{ marginTop: theme.spacing.md }}>
              <HealthTrendChart
                title="Systolic Blood Pressure"
                labels={bpLabels}
                data={sysData}
                color={theme.colors.bloodPressure}
                unit=" mmHg"
                type="bar"
              />
            </AppCard>
          )}

          {/* Diastolic chart */}
          {diaData.length > 1 && (
            <AppCard style={{ marginTop: theme.spacing.md }}>
              <HealthTrendChart
                title="Diastolic Blood Pressure"
                labels={bpLabels}
                data={diaData}
                color="#8B5CF6"
                unit=" mmHg"
                type="bar"
              />
            </AppCard>
          )}
        </>
      )}

      {/* All AI Suggestions */}
      {suggestions.length > 0 && (
        <>
          <SectionHeader
            title="All Health Insights"
            style={{ marginTop: theme.spacing.lg }}
          />
          {suggestions.map((s) => (
            <AIInsightCard key={s.id} suggestion={s} style={{ marginBottom: theme.spacing.sm }} />
          ))}
        </>
      )}

      {/* Reading counts */}
      <AppCard style={{ marginTop: theme.spacing.lg }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Reading Counts
        </Text>
        {[
          { label: 'Heart Rate Readings', count: heartRateHistory.length, icon: '❤️' },
          { label: 'Temperature Readings', count: temperatureHistory.length, icon: '🌡️' },
          { label: 'Blood Pressure Estimates', count: bloodPressureHistory.length, icon: '💊' },
        ].map((item) => (
          <View
            key={item.label}
            style={[styles.countRow, { borderBottomColor: theme.colors.divider }]}>
            <Text style={{ fontSize: 20 }}>{item.icon}</Text>
            <Text style={[styles.countLabel, { color: theme.colors.textPrimary }]}>
              {item.label}
            </Text>
            <Text style={[styles.countValue, { color: theme.colors.primary }]}>
              {item.count}
            </Text>
          </View>
        ))}
      </AppCard>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  emptyState: { alignItems: 'center', paddingVertical: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyMsg: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: { fontSize: 11, fontWeight: '500', marginBottom: 4 },
  statAvg: { fontSize: 18, fontWeight: '800' },
  statMinMax: { fontSize: 10, marginTop: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  countLabel: { flex: 1, fontSize: 14 },
  countValue: { fontSize: 18, fontWeight: '800' },
});

export default AnalyticsScreen;
