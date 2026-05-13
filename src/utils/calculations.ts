// ─────────────────────────────────────────────────────────────
//  Health Calculation Utilities
//  BMI, BMR (Mifflin-St Jeor), TDEE, BP Estimation
// ─────────────────────────────────────────────────────────────

import {
  UserProfile,
  BMRResult,
  BloodPressureEstimate,
  BMICategory,
  BPCategory,
  ActivityLevel,
} from '../types';
import {
  ACTIVITY_MULTIPLIERS,
  BMI_RANGES,
  BLOOD_PRESSURE_RANGES,
  BP_DISCLAIMER,
} from '../constants';

// ── BMI ───────────────────────────────────────────────────────
/**
 * Calculate Body Mass Index.
 * @param weightKg  Weight in kilograms
 * @param heightCm  Height in centimetres
 * @returns BMI value rounded to 1 decimal place
 */
export const calculateBMI = (weightKg: number, heightCm: number): number => {
  if (heightCm <= 0 || weightKg <= 0) return 0;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
};

export const getBMICategory = (bmi: number): BMICategory => {
  if (bmi < BMI_RANGES.UNDERWEIGHT) return 'Underweight';
  if (bmi <= BMI_RANGES.NORMAL_MAX) return 'Normal weight';
  if (bmi <= BMI_RANGES.OVERWEIGHT_MAX) return 'Overweight';
  return 'Obese';
};

/** Returns a colour string matching the BMI category */
export const getBMIColor = (bmi: number): string => {
  const category = getBMICategory(bmi);
  switch (category) {
    case 'Underweight': return '#3B82F6';      // blue
    case 'Normal weight': return '#22C55E';    // green
    case 'Overweight': return '#F59E0B';       // amber
    case 'Obese': return '#EF4444';            // red
    default: return '#6B7280';
  }
};

// ── BMR (Mifflin-St Jeor) ─────────────────────────────────────
/**
 * Calculate Basal Metabolic Rate using the Mifflin-St Jeor equation.
 *
 * Men   : BMR = 10×weight(kg) + 6.25×height(cm) − 5×age + 5
 * Women : BMR = 10×weight(kg) + 6.25×height(cm) − 5×age − 161
 */
export const calculateBMR = (
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'male' | 'female' | 'other',
): number => {
  if (weightKg <= 0 || heightCm <= 0 || age <= 0) return 0;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const adjustment = gender === 'male' ? 5 : -161;
  return Math.round(base + adjustment);
};

/** Calculate Total Daily Energy Expenditure */
export const calculateTDEE = (bmr: number, activityLevel: ActivityLevel): number => {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
};

export const calculateBMRResult = (profile: UserProfile): BMRResult => {
  const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  return { bmr, tdee, activityLevel: profile.activityLevel };
};

// ── Blood Pressure Estimation ─────────────────────────────────
/**
 * Algorithmic BP estimation — NOT medically validated.
 * Uses age, weight, resting heart rate and activity level
 * as rough predictors consistent with published reference ranges.
 *
 * Disclaimer must always be surfaced to the user.
 */
export const estimateBloodPressure = (
  age: number,
  weightKg: number,
  heartRateBPM: number,
  activityLevel: ActivityLevel,
): BloodPressureEstimate => {
  // Baseline from population averages
  let baseSystolic = 110;
  let baseDiastolic = 70;

  // Age adjustment (BP tends to rise with age)
  baseSystolic += Math.round((age - 25) * 0.5);
  baseDiastolic += Math.round((age - 25) * 0.3);

  // Weight / BMI proxy (higher weight → higher BP tendency)
  const bmiProxy = weightKg / 70; // normalised around 70 kg
  baseSystolic += Math.round((bmiProxy - 1) * 8);
  baseDiastolic += Math.round((bmiProxy - 1) * 5);

  // Heart rate contribution
  if (heartRateBPM > 90) {
    baseSystolic += Math.round((heartRateBPM - 90) * 0.3);
    baseDiastolic += Math.round((heartRateBPM - 90) * 0.2);
  }

  // Activity — regular exercise lowers resting BP
  const activityOffsets: Record<ActivityLevel, number> = {
    sedentary: 6,
    lightly_active: 3,
    moderately_active: 0,
    very_active: -3,
    extra_active: -6,
  };
  baseSystolic += activityOffsets[activityLevel];
  baseDiastolic += Math.round(activityOffsets[activityLevel] * 0.6);

  // Clamp to physiologically plausible range
  const systolic = Math.max(85, Math.min(baseSystolic, 200));
  const diastolic = Math.max(55, Math.min(baseDiastolic, 120));

  return {
    systolic,
    diastolic,
    category: getBPCategory(systolic, diastolic),
    disclaimer: BP_DISCLAIMER,
  };
};

export const getBPCategory = (systolic: number, diastolic: number): BPCategory => {
  const { SYSTOLIC_LOW, SYSTOLIC_NORMAL_MAX, SYSTOLIC_ELEVATED_MAX, SYSTOLIC_STAGE1_MAX,
          DIASTOLIC_LOW, DIASTOLIC_NORMAL_MAX, DIASTOLIC_STAGE1_MAX } = BLOOD_PRESSURE_RANGES;

  if (systolic < SYSTOLIC_LOW || diastolic < DIASTOLIC_LOW) return 'Hypotension';
  if (systolic <= SYSTOLIC_NORMAL_MAX && diastolic <= DIASTOLIC_NORMAL_MAX) return 'Normal';
  if (systolic <= SYSTOLIC_ELEVATED_MAX && diastolic <= DIASTOLIC_NORMAL_MAX) return 'Elevated';
  if (systolic <= SYSTOLIC_STAGE1_MAX || diastolic <= DIASTOLIC_STAGE1_MAX)
    return 'Stage 1 Hypertension';
  return 'Stage 2 Hypertension';
};

export const getBPColor = (category: BPCategory): string => {
  switch (category) {
    case 'Hypotension': return '#3B82F6';
    case 'Normal': return '#22C55E';
    case 'Elevated': return '#F59E0B';
    case 'Stage 1 Hypertension': return '#F97316';
    case 'Stage 2 Hypertension': return '#EF4444';
    default: return '#6B7280';
  }
};

// ── Heart Rate ────────────────────────────────────────────────
export const getHeartRateStatus = (bpm: number): string => {
  if (bpm < 40) return 'Critically Low';
  if (bpm < 60) return 'Low (Bradycardia)';
  if (bpm <= 100) return 'Normal';
  if (bpm <= 120) return 'Elevated';
  return 'High (Tachycardia)';
};

export const getHeartRateColor = (bpm: number): string => {
  if (bpm < 60 || bpm > 120) return '#EF4444';
  if (bpm > 100) return '#F59E0B';
  return '#22C55E';
};

// ── Temperature ───────────────────────────────────────────────
export const getTemperatureStatus = (tempCelsius: number): string => {
  if (tempCelsius < 36.0) return 'Low (Hypothermia risk)';
  if (tempCelsius <= 37.2) return 'Normal';
  if (tempCelsius <= 38.4) return 'Low-grade Fever';
  if (tempCelsius <= 40.0) return 'Fever';
  return 'High Fever';
};

export const getTemperatureColor = (tempCelsius: number): string => {
  if (tempCelsius < 36.0) return '#3B82F6';
  if (tempCelsius <= 37.2) return '#22C55E';
  if (tempCelsius <= 38.4) return '#F59E0B';
  return '#EF4444';
};

// ── Ideal Weight (Devine formula) ────────────────────────────
export const getIdealWeightKg = (heightCm: number, gender: 'male' | 'female' | 'other'): number => {
  const heightInches = heightCm / 2.54;
  const base = gender === 'male' ? 50 : 45.5;
  return Math.round(base + 2.3 * (heightInches - 60));
};
