// ─────────────────────────────────────────────────────────────
//  Health Metrics Analyzer — Core TypeScript Types
// ─────────────────────────────────────────────────────────────

// ── User ─────────────────────────────────────────────────────
export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active'
  | 'extra_active';

export type Gender = 'male' | 'female' | 'other';
export type HeightUnit = 'cm' | 'inch';
export type WeightUnit = 'kg' | 'lb';
export type TemperatureUnit = 'C' | 'F';
export type Theme = 'light' | 'dark' | 'system';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: Gender;
  height: number;       // stored as cm internally
  weight: number;       // stored as kg internally
  activityLevel: ActivityLevel;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Health Readings ───────────────────────────────────────────
export interface HeartRateReading {
  id: string;
  bpm: number;
  quality: 'poor' | 'fair' | 'good';
  timestamp: string;
}

export interface TemperatureReading {
  id: string;
  value: number;        // stored in Celsius internally
  unit: TemperatureUnit;
  timestamp: string;
}

export interface BloodPressureReading {
  id: string;
  systolic: number;
  diastolic: number;
  heartRate?: number;
  timestamp: string;
  isEstimated: boolean; // always true for this app
}

export interface BMIRecord {
  id: string;
  bmi: number;
  category: BMICategory;
  timestamp: string;
}

export type BMICategory =
  | 'Underweight'
  | 'Normal weight'
  | 'Overweight'
  | 'Obese';

// ── Calculated Metrics ────────────────────────────────────────
export interface BMRResult {
  bmr: number;          // Mifflin-St Jeor basal metabolic rate
  tdee: number;         // Total Daily Energy Expenditure
  activityLevel: ActivityLevel;
}

export interface BloodPressureEstimate {
  systolic: number;
  diastolic: number;
  category: BPCategory;
  disclaimer: string;
}

export type BPCategory =
  | 'Normal'
  | 'Elevated'
  | 'Stage 1 Hypertension'
  | 'Stage 2 Hypertension'
  | 'Hypotension';

// ── API / Nutrition ───────────────────────────────────────────
export interface NutritionData {
  calories: number;
  protein: number;      // grams
  carbs: number;        // grams
  fat: number;          // grams
  fiber?: number;
  sugar?: number;
}

export interface FitnessActivity {
  id: string;
  name: string;
  caloriesBurnedPerHour: number;
  category: string;
}

export interface HealthTip {
  id: string;
  title: string;
  description: string;
  category: 'nutrition' | 'exercise' | 'sleep' | 'mental' | 'hydration';
  icon: string;
}

// ── AI Suggestions ────────────────────────────────────────────
export interface AISuggestion {
  id: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  metric: 'heartRate' | 'temperature' | 'bmi' | 'bmr' | 'bloodPressure';
  timestamp: string;
}

// ── Redux State Slices ────────────────────────────────────────
export interface UserState {
  profile: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface HealthState {
  latestHeartRate: HeartRateReading | null;
  latestTemperature: TemperatureReading | null;
  latestBloodPressure: BloodPressureReading | null;
  heartRateHistory: HeartRateReading[];
  temperatureHistory: TemperatureReading[];
  bloodPressureHistory: BloodPressureReading[];
  suggestions: AISuggestion[];
  loading: boolean;
  error: string | null;
}

export interface ThemeState {
  mode: Theme;
  isDark: boolean;
}

// ── Navigation ────────────────────────────────────────────────
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Profile: undefined;
  HeartRate: undefined;
  Analytics: undefined;
  BMR: undefined;
};

export type HealthStackParamList = {
  HealthHome: undefined;
  Temperature: undefined;
  BloodPressure: undefined;
};

// ── Chart Data ────────────────────────────────────────────────
export interface ChartDataPoint {
  x: string;            // label
  y: number;            // value
}

export interface LineChartData {
  labels: string[];
  datasets: Array<{
    data: number[];
    color?: (opacity: number) => string;
    strokeWidth?: number;
  }>;
}

// ── Form Validation ───────────────────────────────────────────
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

// ── Toast ─────────────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastConfig {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}
