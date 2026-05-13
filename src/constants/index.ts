// ─────────────────────────────────────────────────────────────
//  App-wide Constants
// ─────────────────────────────────────────────────────────────

export const APP_NAME = 'Health Metrics Analyzer';
export const APP_VERSION = '1.0.0';

// ── Storage Keys ──────────────────────────────────────────────
export const STORAGE_KEYS = {
  USER_PROFILE: '@hma_user_profile',
  HEART_RATE_HISTORY: '@hma_heart_rate_history',
  TEMPERATURE_HISTORY: '@hma_temperature_history',
  BP_HISTORY: '@hma_bp_history',
  THEME: '@hma_theme',
  ONBOARDING_DONE: '@hma_onboarding_done',
  AUTH_TOKEN: '@hma_auth_token',
} as const;

// ── Health Thresholds ─────────────────────────────────────────
export const BMI_RANGES = {
  UNDERWEIGHT: 18.5,
  NORMAL_MAX: 24.9,
  OVERWEIGHT_MAX: 29.9,
} as const;

export const HEART_RATE_RANGES = {
  LOW: 60,
  NORMAL_MAX: 100,
  HIGH: 120,
} as const;

export const TEMPERATURE_RANGES = {
  LOW_CELSIUS: 36.0,
  NORMAL_MIN: 36.1,
  NORMAL_MAX: 37.2,
  FEVER: 37.3,
  HIGH_FEVER: 38.5,
} as const;

export const BLOOD_PRESSURE_RANGES = {
  SYSTOLIC_LOW: 90,
  SYSTOLIC_NORMAL_MAX: 120,
  SYSTOLIC_ELEVATED_MAX: 129,
  SYSTOLIC_STAGE1_MAX: 139,
  DIASTOLIC_LOW: 60,
  DIASTOLIC_NORMAL_MAX: 80,
  DIASTOLIC_STAGE1_MAX: 89,
} as const;

// ── Activity Level Multipliers (Harris-Benedict) ──────────────
export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,          // Little or no exercise
  lightly_active: 1.375,   // Exercise 1–3 days/week
  moderately_active: 1.55, // Exercise 3–5 days/week
  very_active: 1.725,      // Hard exercise 6–7 days/week
  extra_active: 1.9,       // Very hard exercise & physical job
} as const;

export const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary',
  lightly_active: 'Lightly Active',
  moderately_active: 'Moderately Active',
  very_active: 'Very Active',
  extra_active: 'Extra Active',
};

// ── Unit Conversions ──────────────────────────────────────────
export const CONVERSION = {
  KG_TO_LB: 2.20462,
  LB_TO_KG: 0.453592,
  CM_TO_INCH: 0.393701,
  INCH_TO_CM: 2.54,
  C_TO_F_MULT: 9 / 5,
  C_TO_F_ADD: 32,
} as const;

// ── Camera Heart Rate Config ──────────────────────────────────
export const HEART_RATE_CAMERA = {
  MEASUREMENT_DURATION_MS: 30000, // 30 seconds
  SAMPLE_RATE_HZ: 30,
  MIN_VALID_BPM: 40,
  MAX_VALID_BPM: 200,
  BUFFER_SIZE: 256,
  SMOOTHING_WINDOW: 5,
} as const;

// ── Chart Config ──────────────────────────────────────────────
export const CHART_CONFIG = {
  MAX_HISTORY_POINTS: 10,
  ANIMATION_DURATION: 500,
} as const;

// ── Notification IDs ──────────────────────────────────────────
export const NOTIFICATION_IDS = {
  DAILY_REMINDER: 'daily_health_checkup',
  HIGH_HR: 'high_heart_rate',
  HIGH_TEMP: 'high_temperature',
  HIGH_BP: 'high_blood_pressure',
} as const;

// ── BP Estimation Disclaimer ──────────────────────────────────
export const BP_DISCLAIMER =
  '⚠️ This is an algorithmic estimate only, NOT a medical-grade blood pressure reading. ' +
  'Consult a healthcare professional for accurate measurements. ' +
  'Do not use this for medical decision-making.';

// ── Dummy Fitness Activities ──────────────────────────────────
export const DUMMY_ACTIVITIES = [
  { id: '1', name: 'Walking', caloriesBurnedPerHour: 280, category: 'Cardio' },
  { id: '2', name: 'Running', caloriesBurnedPerHour: 600, category: 'Cardio' },
  { id: '3', name: 'Cycling', caloriesBurnedPerHour: 500, category: 'Cardio' },
  { id: '4', name: 'Swimming', caloriesBurnedPerHour: 400, category: 'Cardio' },
  { id: '5', name: 'Weight Training', caloriesBurnedPerHour: 350, category: 'Strength' },
  { id: '6', name: 'Yoga', caloriesBurnedPerHour: 200, category: 'Flexibility' },
  { id: '7', name: 'HIIT', caloriesBurnedPerHour: 750, category: 'Cardio' },
  { id: '8', name: 'Basketball', caloriesBurnedPerHour: 450, category: 'Sport' },
];

export const DUMMY_HEALTH_TIPS = [
  {
    id: '1',
    title: 'Stay Hydrated',
    description: 'Drink at least 8 glasses (2 litres) of water per day to maintain optimal health.',
    category: 'hydration',
    icon: 'water',
  },
  {
    id: '2',
    title: 'Get Enough Sleep',
    description: 'Adults need 7–9 hours of sleep per night for proper recovery and cognitive function.',
    category: 'sleep',
    icon: 'bed',
  },
  {
    id: '3',
    title: '10,000 Steps Daily',
    description: 'Walking 10,000 steps a day can significantly reduce the risk of heart disease.',
    category: 'exercise',
    icon: 'walk',
  },
  {
    id: '4',
    title: 'Eat More Vegetables',
    description: 'Aim for at least 5 servings of vegetables and fruits daily for essential micronutrients.',
    category: 'nutrition',
    icon: 'food-apple',
  },
];
