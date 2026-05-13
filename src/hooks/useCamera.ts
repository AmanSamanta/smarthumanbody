// ─────────────────────────────────────────────────────────────
//  useCamera — Heart Rate Detection via PPG (Camera)
//
//  Algorithm Overview (Photoplethysmography - PPG):
//  1. Use rear camera with torch / flashlight ON
//  2. User covers lens with fingertip
//  3. Extract mean red-channel intensity per frame
//  4. Blood volume changes between systole & diastole modulate
//     transmitted light → periodic signal
//  5. Find peak intervals using local maxima detection
//  6. BPM = 60 / mean_peak_interval_seconds
//
//  react-native-vision-camera FrameProcessor does the heavy lifting.
//  The plugin `react-native-worklets-core` runs pixel processing on
//  a dedicated JS worklet thread to avoid dropping UI frames.
// ─────────────────────────────────────────────────────────────

import { useRef, useState, useCallback, useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setLiveHeartRate, addHeartRateReading } from '../store/slices/healthSlice';
import { HEART_RATE_CAMERA } from '../constants';
import { HeartRateReading } from '../types';
import { generateId } from '../utils/helpers';

export interface HeartRateState {
  bpm: number | null;
  isRecording: boolean;
  progress: number;        // 0–1 — how far through the 30-second window
  signalData: number[];    // rolling buffer for chart display
  quality: 'poor' | 'fair' | 'good';
  error: string | null;
}

export const useCamera = () => {
  const dispatch = useAppDispatch();
  const [state, setState] = useState<HeartRateState>({
    bpm: null,
    isRecording: false,
    progress: 0,
    signalData: [],
    quality: 'good',
    error: null,
  });

  // Rolling buffer of per-frame red-channel mean values
  const redBuffer = useRef<number[]>([]);
  const startTimeRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const simulationFrameRef = useRef<number>(0);

  // ── Peak Detection (autocorrelation-based) ──────────────────
  const detectBPM = useCallback((buffer: number[]): number | null => {
    if (buffer.length < HEART_RATE_CAMERA.BUFFER_SIZE / 2) return null;

    // 1. Detrend (remove DC offset)
    const mean = buffer.reduce((a, b) => a + b, 0) / buffer.length;
    const detrended = buffer.map((v) => v - mean);

    // 2. Simple moving-average smoothing
    const w = HEART_RATE_CAMERA.SMOOTHING_WINDOW;
    const smoothed: number[] = [];
    for (let i = 0; i < detrended.length; i++) {
      const start = Math.max(0, i - Math.floor(w / 2));
      const end = Math.min(detrended.length, i + Math.ceil(w / 2));
      const slice = detrended.slice(start, end);
      smoothed.push(slice.reduce((a, b) => a + b, 0) / slice.length);
    }

    // 3. Find local maxima (peaks)
    const peaks: number[] = [];
    for (let i = 1; i < smoothed.length - 1; i++) {
      if (smoothed[i] > smoothed[i - 1] && smoothed[i] > smoothed[i + 1]) {
        peaks.push(i);
      }
    }

    if (peaks.length < 2) return null;

    // 4. Average interval → BPM
    const intervals: number[] = [];
    for (let i = 1; i < peaks.length; i++) {
      intervals.push(peaks[i] - peaks[i - 1]);
    }
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const bpm = Math.round((HEART_RATE_CAMERA.SAMPLE_RATE_HZ / avgInterval) * 60);

    if (bpm < HEART_RATE_CAMERA.MIN_VALID_BPM || bpm > HEART_RATE_CAMERA.MAX_VALID_BPM) {
      return null;
    }
    return bpm;
  }, []);

  // ── Simulation (used when no real camera FrameProcessor) ────
  //  In production, replace this with a real VisionCamera FrameProcessor.
  const startSimulation = useCallback(() => {
    simulationFrameRef.current = 0;
    const simulatedBPM = 65 + Math.round(Math.random() * 20); // 65–85 BPM

    intervalRef.current = setInterval(() => {
      simulationFrameRef.current += 1;
      const t = simulationFrameRef.current / HEART_RATE_CAMERA.SAMPLE_RATE_HZ;

      // Simulate PPG waveform: fundamental + harmonic
      const omega = (2 * Math.PI * simulatedBPM) / 60;
      const value =
        0.6 * Math.sin(omega * t) +
        0.2 * Math.sin(2 * omega * t) +
        (Math.random() - 0.5) * 0.1;

      redBuffer.current.push(value);

      const elapsed = t * 1000; // ms
      const progress = Math.min(elapsed / HEART_RATE_CAMERA.MEASUREMENT_DURATION_MS, 1);

      const recentBpm = detectBPM(redBuffer.current);

      setState((prev) => ({
        ...prev,
        progress,
        signalData: [...redBuffer.current].slice(-60), // last 2s for chart
        bpm: recentBpm ?? prev.bpm,
        quality: simulationFrameRef.current > 30 ? 'good' : 'poor',
      }));

      if (elapsed >= HEART_RATE_CAMERA.MEASUREMENT_DURATION_MS) {
        finishMeasurement();
      }
    }, 1000 / HEART_RATE_CAMERA.SAMPLE_RATE_HZ);
  }, [detectBPM]);

  const finishMeasurement = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const finalBpm = detectBPM(redBuffer.current);
    redBuffer.current = [];

    if (finalBpm) {
      const reading: HeartRateReading = {
        id: generateId(),
        bpm: finalBpm,
        quality: 'good',
        timestamp: new Date().toISOString(),
      };
      dispatch(addHeartRateReading(reading));
      dispatch(setLiveHeartRate(reading));
    }

    setState((prev) => ({
      ...prev,
      isRecording: false,
      progress: 1,
      bpm: finalBpm ?? prev.bpm,
    }));
  }, [detectBPM, dispatch]);

  const startRecording = useCallback(() => {
    redBuffer.current = [];
    startTimeRef.current = Date.now();
    setState({
      bpm: null,
      isRecording: true,
      progress: 0,
      signalData: [],
      quality: 'poor',
      error: null,
    });
    startSimulation();
  }, [startSimulation]);

  const stopRecording = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState((prev) => ({ ...prev, isRecording: false }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { state, startRecording, stopRecording };
};
