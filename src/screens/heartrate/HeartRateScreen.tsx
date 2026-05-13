// ─────────────────────────────────────────────────────────────
//  HeartRateScreen — camera-based PPG heart rate measurement
// ─────────────────────────────────────────────────────────────

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Toast from 'react-native-toast-message';

import { useTheme } from '../../hooks/useTheme';
import { useCamera } from '../../hooks/useCamera';
import { useAppSelector } from '../../store/hooks';
import AppCard from '../../components/common/AppCard';
import AppButton from '../../components/common/AppButton';
import SectionHeader from '../../components/common/SectionHeader';
import HeartRateChart from '../../components/charts/HeartRateChart';
import { requestCameraPermission } from '../../utils/permissions';
import { getHeartRateStatus, getHeartRateColor } from '../../utils/calculations';
import { formatDateTime } from '../../utils/helpers';
import { HEART_RATE_CAMERA } from '../../constants';

const HeartRateScreen: React.FC = () => {
  const theme = useTheme();
  const { state, startRecording, stopRecording } = useCamera();
  const heartRateHistory = useAppSelector((s) => s.health.heartRateHistory);

  // Pulse animation
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const pulseLoop = React.useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (state.isRecording) {
      pulseLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      );
      pulseLoop.current.start();
    } else {
      pulseLoop.current?.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    }
  }, [state.isRecording, pulseAnim]);

  const handleStart = async () => {
    const granted = await requestCameraPermission();
    if (!granted) {
      Alert.alert(
        'Camera Permission Required',
        'Camera access is needed to measure your heart rate using the flashlight sensor.',
      );
      return;
    }
    startRecording();
    Toast.show({
      type: 'info',
      text1: 'Measuring Heart Rate',
      text2: 'Cover the rear camera with your fingertip and keep still.',
    });
  };

  const handleStop = () => {
    stopRecording();
  };

  const progressPercent = Math.round(state.progress * 100);
  const bpmColor = state.bpm ? getHeartRateColor(state.bpm) : theme.colors.textDisabled;
  const bpmStatus = state.bpm ? getHeartRateStatus(state.bpm) : '';

  // Recent history chart data
  const recentData = heartRateHistory.slice(0, 8).reverse().map((r) => r.bpm);
  const recentLabels = heartRateHistory.slice(0, 8).reverse().map((r) => {
    const d = new Date(r.timestamp);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="Heart Rate Monitor" />

      {/* Measurement Card */}
      <AppCard>
        {/* PPG Info Banner */}
        {!state.isRecording && !state.bpm && (
          <View style={[styles.infoBanner, { backgroundColor: theme.colors.infoLight }]}>
            <Text style={[styles.infoText, { color: theme.colors.info }]}>
              📸 Place your fingertip gently over the rear camera lens. The flashlight will
              illuminate your skin to detect blood flow changes (PPG).
            </Text>
          </View>
        )}

        {/* BPM Display */}
        <View style={styles.bpmContainer}>
          <Animated.Text
            style={[
              styles.heartIcon,
              { transform: [{ scale: pulseAnim }] },
            ]}>
            ❤️
          </Animated.Text>
          <Text style={[styles.bpmValue, { color: bpmColor }]}>
            {state.bpm ?? '—'}
          </Text>
          <Text style={[styles.bpmUnit, { color: theme.colors.textSecondary }]}>BPM</Text>
          {bpmStatus ? (
            <Text style={[styles.bpmStatus, { color: bpmColor }]}>{bpmStatus}</Text>
          ) : null}
        </View>

        {/* Progress Bar */}
        {state.isRecording && (
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: theme.colors.border },
              ]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor: theme.colors.heartRate,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>
              {progressPercent}% — {Math.round(HEART_RATE_CAMERA.MEASUREMENT_DURATION_MS / 1000 - (state.progress * HEART_RATE_CAMERA.MEASUREMENT_DURATION_MS / 1000))}s remaining
            </Text>
          </View>
        )}

        {/* Signal quality */}
        {state.isRecording && (
          <View style={[styles.qualityBadge, { backgroundColor: theme.colors.successLight }]}>
            <Text style={{ color: theme.colors.success, fontSize: 12, fontWeight: '600' }}>
              Signal Quality: {state.quality.toUpperCase()}
            </Text>
          </View>
        )}

        {/* Live signal chart */}
        {state.signalData.length > 2 && (
          <View style={{ marginTop: 12 }}>
            <HeartRateChart
              data={state.signalData}
              title="Live Signal"
              height={120}
            />
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          {!state.isRecording ? (
            <AppButton
              title="Start Measurement"
              onPress={handleStart}
              icon={<Text>📸</Text>}
            />
          ) : (
            <AppButton
              title="Stop"
              onPress={handleStop}
              variant="danger"
            />
          )}
        </View>
      </AppCard>

      {/* History */}
      {heartRateHistory.length > 0 && (
        <>
          <SectionHeader title="Recent Readings" />
          {recentData.length > 1 && (
            <AppCard style={{ marginBottom: theme.spacing.md }}>
              <HeartRateChart
                data={recentData}
                labels={recentLabels}
                title="Heart Rate Trend"
              />
            </AppCard>
          )}

          {heartRateHistory.slice(0, 10).map((reading) => (
            <View
              key={reading.id}
              style={[
                styles.historyRow,
                { borderBottomColor: theme.colors.divider },
              ]}>
              <Text style={{ fontSize: 20 }}>❤️</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.historyBpm, { color: getHeartRateColor(reading.bpm) }]}>
                  {reading.bpm} BPM
                </Text>
                <Text style={[styles.historyTime, { color: theme.colors.textDisabled }]}>
                  {formatDateTime(reading.timestamp)}
                </Text>
              </View>
              <View
                style={[
                  styles.qualityTag,
                  {
                    backgroundColor:
                      reading.quality === 'good'
                        ? theme.colors.successLight
                        : theme.colors.warningLight,
                  },
                ]}>
                <Text
                  style={{
                    fontSize: 11,
                    color: reading.quality === 'good' ? theme.colors.success : theme.colors.warning,
                    fontWeight: '600',
                  }}>
                  {reading.quality.toUpperCase()}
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
  infoBanner: { borderRadius: 10, padding: 12, marginBottom: 16 },
  infoText: { fontSize: 13, lineHeight: 19 },
  bpmContainer: { alignItems: 'center', paddingVertical: 20 },
  heartIcon: { fontSize: 40, marginBottom: 8 },
  bpmValue: { fontSize: 72, fontWeight: '900', lineHeight: 80 },
  bpmUnit: { fontSize: 18, fontWeight: '500', marginTop: 4 },
  bpmStatus: { fontSize: 14, fontWeight: '600', marginTop: 6 },
  progressContainer: { marginTop: 12, gap: 6 },
  progressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
  progressText: { fontSize: 12, textAlign: 'center' },
  qualityBadge: { borderRadius: 8, padding: 8, alignItems: 'center', marginTop: 10 },
  controls: { marginTop: 20 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyBpm: { fontSize: 16, fontWeight: '700' },
  historyTime: { fontSize: 12, marginTop: 2 },
  qualityTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
});

export default HeartRateScreen;
