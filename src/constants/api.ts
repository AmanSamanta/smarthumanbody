// ─────────────────────────────────────────────────────────────
//  API Endpoints & Config
// ─────────────────────────────────────────────────────────────

// Base URLs — swap MOCK_BASE_URL for a real API in production
export const API_BASE_URL = 'https://api.healthmetricsanalyzer.dev/v1';
export const MOCK_BASE_URL = 'https://jsonplaceholder.typicode.com'; // mock fallback
export const NUTRITION_API_URL = 'https://api.nutritionix.com/v1_1';
export const WORKOUT_API_URL = 'https://wger.de/api/v2';

export const API_TIMEOUT_MS = 10000; // 10 seconds

// ── Endpoints ─────────────────────────────────────────────────
export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',

  // User
  USER_PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile/update',

  // Health Records
  HEART_RATE: '/health/heart-rate',
  TEMPERATURE: '/health/temperature',
  BLOOD_PRESSURE: '/health/blood-pressure',
  BMI: '/health/bmi',

  // Nutrition (via wger/nutritionix mock)
  NUTRITION_SEARCH: '/nutrition/search',
  NUTRITION_DETAIL: '/nutrition/detail',

  // Activities
  ACTIVITIES: '/activities',
  ACTIVITY_LOG: '/activities/log',

  // Health Tips
  HEALTH_TIPS: '/tips',
} as const;

// ── Mock Nutrition Responses ──────────────────────────────────
export const MOCK_NUTRITION_FOODS = [
  {
    food_name: 'Apple',
    serving_qty: 1,
    serving_unit: 'medium',
    nf_calories: 95,
    nf_protein: 0.5,
    nf_total_carbohydrate: 25,
    nf_total_fat: 0.3,
  },
  {
    food_name: 'Boiled Egg',
    serving_qty: 1,
    serving_unit: 'large',
    nf_calories: 78,
    nf_protein: 6.3,
    nf_total_carbohydrate: 0.6,
    nf_total_fat: 5.3,
  },
  {
    food_name: 'Brown Rice',
    serving_qty: 1,
    serving_unit: 'cup cooked',
    nf_calories: 216,
    nf_protein: 5,
    nf_total_carbohydrate: 45,
    nf_total_fat: 1.8,
  },
  {
    food_name: 'Chicken Breast',
    serving_qty: 100,
    serving_unit: 'grams',
    nf_calories: 165,
    nf_protein: 31,
    nf_total_carbohydrate: 0,
    nf_total_fat: 3.6,
  },
  {
    food_name: 'Banana',
    serving_qty: 1,
    serving_unit: 'medium',
    nf_calories: 105,
    nf_protein: 1.3,
    nf_total_carbohydrate: 27,
    nf_total_fat: 0.4,
  },
];
