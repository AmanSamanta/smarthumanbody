// ─────────────────────────────────────────────────────────────
//  Redux Slice — Health Metrics
// ─────────────────────────────────────────────────────────────

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  HealthState,
  HeartRateReading,
  TemperatureReading,
  BloodPressureReading,
  AISuggestion,
} from '../../types';
import {
  saveHeartRate,
  loadHeartRateHistory,
  saveTemperature,
  loadTemperatureHistory,
  saveBloodPressure,
  loadBloodPressureHistory,
} from '../../database';

// ── Async Thunks ──────────────────────────────────────────────

export const fetchAllHealthHistory = createAsyncThunk<
  {
    heartRate: HeartRateReading[];
    temperature: TemperatureReading[];
    bloodPressure: BloodPressureReading[];
  },
  void
>('health/fetchAll', async () => {
  const [heartRate, temperature, bloodPressure] = await Promise.all([
    loadHeartRateHistory(),
    loadTemperatureHistory(),
    loadBloodPressureHistory(),
  ]);
  return { heartRate, temperature, bloodPressure };
});

export const addHeartRateReading = createAsyncThunk<HeartRateReading, HeartRateReading>(
  'health/addHeartRate',
  async (reading) => {
    await saveHeartRate(reading);
    return reading;
  },
);

export const addTemperatureReading = createAsyncThunk<TemperatureReading, TemperatureReading>(
  'health/addTemperature',
  async (reading) => {
    await saveTemperature(reading);
    return reading;
  },
);

export const addBloodPressureReading = createAsyncThunk<
  BloodPressureReading,
  BloodPressureReading
>('health/addBloodPressure', async (reading) => {
  await saveBloodPressure(reading);
  return reading;
});

// ── Initial State ─────────────────────────────────────────────
const initialState: HealthState = {
  latestHeartRate: null,
  latestTemperature: null,
  latestBloodPressure: null,
  heartRateHistory: [],
  temperatureHistory: [],
  bloodPressureHistory: [],
  suggestions: [],
  loading: false,
  error: null,
};

// ── Slice ─────────────────────────────────────────────────────
const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {
    setLiveHeartRate(state, action: PayloadAction<HeartRateReading>) {
      // Called in real-time during camera measurement (no DB write)
      state.latestHeartRate = action.payload;
    },
    setSuggestions(state, action: PayloadAction<AISuggestion[]>) {
      state.suggestions = action.payload;
    },
    addSuggestion(state, action: PayloadAction<AISuggestion>) {
      // Prepend and keep last 20 suggestions
      state.suggestions = [action.payload, ...state.suggestions].slice(0, 20);
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchAll
    builder
      .addCase(fetchAllHealthHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllHealthHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.heartRateHistory = action.payload.heartRate;
        state.temperatureHistory = action.payload.temperature;
        state.bloodPressureHistory = action.payload.bloodPressure;
        // Set latest from history
        state.latestHeartRate = action.payload.heartRate[0] ?? null;
        state.latestTemperature = action.payload.temperature[0] ?? null;
        state.latestBloodPressure = action.payload.bloodPressure[0] ?? null;
      })
      .addCase(fetchAllHealthHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to load health history';
      });

    // addHeartRate
    builder.addCase(addHeartRateReading.fulfilled, (state, action) => {
      state.latestHeartRate = action.payload;
      state.heartRateHistory = [action.payload, ...state.heartRateHistory].slice(0, 100);
    });

    // addTemperature
    builder.addCase(addTemperatureReading.fulfilled, (state, action) => {
      state.latestTemperature = action.payload;
      state.temperatureHistory = [action.payload, ...state.temperatureHistory].slice(0, 100);
    });

    // addBloodPressure
    builder.addCase(addBloodPressureReading.fulfilled, (state, action) => {
      state.latestBloodPressure = action.payload;
      state.bloodPressureHistory = [action.payload, ...state.bloodPressureHistory].slice(0, 100);
    });
  },
});

export const { setLiveHeartRate, setSuggestions, addSuggestion, clearError } =
  healthSlice.actions;
export default healthSlice.reducer;
