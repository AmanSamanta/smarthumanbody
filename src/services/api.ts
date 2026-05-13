// ─────────────────────────────────────────────────────────────
//  Axios API Service
//  Centralised HTTP client with interceptors & error handling
// ─────────────────────────────────────────────────────────────

import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, API_TIMEOUT_MS, MOCK_NUTRITION_FOODS } from '../constants/api';
import { STORAGE_KEYS } from '../constants';
import { NutritionData } from '../types';

// ── Create instance ───────────────────────────────────────────
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Request Interceptor — attach auth token ───────────────────
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor — normalise errors ───────────────────
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (!error.response) {
      // Network / timeout error
      return Promise.reject(new Error('Network error. Please check your internet connection.'));
    }
    const { status, data } = error.response;
    const message =
      (data as Record<string, string>)?.message ??
      `Server error (${status}). Please try again later.`;
    return Promise.reject(new Error(message));
  },
);

export default apiClient;

// ── Health Tips API ───────────────────────────────────────────
export const fetchHealthTips = async () => {
  try {
    const response = await apiClient.get('/tips');
    return response.data;
  } catch {
    // Return mock data when server is unreachable
    return { tips: [] };
  }
};

// ── Nutrition Search (mock) ───────────────────────────────────
/**
 * Search nutrition data for a food item.
 * Falls back to local mock data when the API is unavailable.
 */
export const searchNutrition = async (query: string): Promise<NutritionData | null> => {
  try {
    const response = await apiClient.get(`/nutrition/search?q=${encodeURIComponent(query)}`);
    return response.data;
  } catch {
    // Fuzzy match against local mock
    const lower = query.toLowerCase();
    const found = MOCK_NUTRITION_FOODS.find((f) =>
      f.food_name.toLowerCase().includes(lower),
    );
    if (!found) return null;
    return {
      calories: found.nf_calories,
      protein: found.nf_protein,
      carbs: found.nf_total_carbohydrate,
      fat: found.nf_total_fat,
    };
  }
};

// ── Activity Lookup (mock via wger) ───────────────────────────
export const fetchActivities = async () => {
  try {
    const response = await axios.get('https://wger.de/api/v2/exercise/?format=json&language=2&limit=20');
    return response.data.results ?? [];
  } catch {
    return [];
  }
};
