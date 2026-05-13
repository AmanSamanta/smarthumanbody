// ─────────────────────────────────────────────────────────────
//  Color Palette — Light & Dark
// ─────────────────────────────────────────────────────────────

export const lightColors = {
  // Brand
  primary: '#1A73E8',
  primaryLight: '#4A90D9',
  primaryDark: '#0D47A1',
  secondary: '#00BCD4',
  accent: '#FF6F61',

  // Backgrounds
  background: '#F5F7FA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  modal: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.45)',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textDisabled: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Borders
  border: '#E5E7EB',
  divider: '#F3F4F6',

  // Status
  success: '#22C55E',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Health Metric Colors
  heartRate: '#FF4757',
  heartRateLight: '#FFE8EA',
  temperature: '#FF7F50',
  temperatureLight: '#FFE8DF',
  bloodPressure: '#8B5CF6',
  bloodPressureLight: '#EDE9FE',
  bmi: '#06B6D4',
  bmiLight: '#CFFAFE',
  bmr: '#10B981',
  bmrLight: '#D1FAE5',

  // Chart Colors
  chartLine: '#1A73E8',
  chartFill: 'rgba(26, 115, 232, 0.15)',
  chartGrid: '#E5E7EB',

  // Navigation
  tabBar: '#FFFFFF',
  tabBarActive: '#1A73E8',
  tabBarInactive: '#9CA3AF',

  // Shadow
  shadow: 'rgba(0, 0, 0, 0.08)',

  // Gradient pairs [start, end]
  gradientPrimary: ['#1A73E8', '#0D47A1'] as [string, string],
  gradientHealth: ['#FF4757', '#FF6B81'] as [string, string],
  gradientSuccess: ['#22C55E', '#16A34A'] as [string, string],
  gradientWarm: ['#FF7F50', '#FF4500'] as [string, string],
};

export const darkColors: typeof lightColors = {
  // Brand
  primary: '#4A90D9',
  primaryLight: '#60A5FA',
  primaryDark: '#1D4ED8',
  secondary: '#22D3EE',
  accent: '#FF8A7A',

  // Backgrounds
  background: '#0F172A',
  surface: '#1E293B',
  card: '#1E293B',
  modal: '#1E293B',
  overlay: 'rgba(0,0,0,0.65)',

  // Text
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textDisabled: '#475569',
  textInverse: '#0F172A',

  // Borders
  border: '#334155',
  divider: '#1E293B',

  // Status
  success: '#4ADE80',
  successLight: '#14532D',
  warning: '#FBBF24',
  warningLight: '#713F12',
  error: '#F87171',
  errorLight: '#7F1D1D',
  info: '#60A5FA',
  infoLight: '#1E3A5F',

  // Health Metric Colors
  heartRate: '#FF6B81',
  heartRateLight: '#4A1520',
  temperature: '#FF9A7A',
  temperatureLight: '#4A2010',
  bloodPressure: '#A78BFA',
  bloodPressureLight: '#2D1B69',
  bmi: '#22D3EE',
  bmiLight: '#0C3547',
  bmr: '#34D399',
  bmrLight: '#064E3B',

  // Chart Colors
  chartLine: '#4A90D9',
  chartFill: 'rgba(74, 144, 217, 0.20)',
  chartGrid: '#334155',

  // Navigation
  tabBar: '#1E293B',
  tabBarActive: '#4A90D9',
  tabBarInactive: '#475569',

  // Shadow
  shadow: 'rgba(0, 0, 0, 0.35)',

  // Gradient pairs
  gradientPrimary: ['#1D4ED8', '#1E40AF'] as [string, string],
  gradientHealth: ['#FF6B81', '#C0392B'] as [string, string],
  gradientSuccess: ['#4ADE80', '#16A34A'] as [string, string],
  gradientWarm: ['#FF9A7A', '#E64A19'] as [string, string],
};

export type AppColors = typeof lightColors;
