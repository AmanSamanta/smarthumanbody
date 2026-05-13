// ─────────────────────────────────────────────────────────────
//  AI-Based Health Suggestions
//  Generates plain-language recommendations from health metrics
// ─────────────────────────────────────────────────────────────

import { AISuggestion, UserProfile } from '../types';
import {
  BMI_RANGES,
  HEART_RATE_RANGES,
  TEMPERATURE_RANGES,
  BLOOD_PRESSURE_RANGES,
} from '../constants';
import { getBMICategory, getBPCategory } from './calculations';

let suggestionCounter = 0;
const makeId = () => `sug_${Date.now()}_${++suggestionCounter}`;

// ── Individual Metric Suggestions ─────────────────────────────
export const generateHeartRateSuggestion = (bpm: number): AISuggestion | null => {
  if (bpm > HEART_RATE_RANGES.NORMAL_MAX) {
    return {
      id: makeId(),
      type: 'warning',
      title: 'Elevated Heart Rate',
      message:
        'Your heart rate is higher than normal. Consider resting, staying hydrated, and avoiding caffeine. ' +
        'If this persists, consult a healthcare professional.',
      metric: 'heartRate',
      timestamp: new Date().toISOString(),
    };
  }
  if (bpm < HEART_RATE_RANGES.LOW) {
    return {
      id: makeId(),
      type: 'warning',
      title: 'Low Heart Rate',
      message:
        'Your resting heart rate appears low. This can be normal for athletes, but if you feel dizzy ' +
        'or fatigued, speak with your doctor.',
      metric: 'heartRate',
      timestamp: new Date().toISOString(),
    };
  }
  return {
    id: makeId(),
    type: 'success',
    title: 'Heart Rate Normal',
    message: `Great! Your heart rate of ${bpm} BPM is within the healthy range of 60–100 BPM. Keep up your healthy lifestyle!`,
    metric: 'heartRate',
    timestamp: new Date().toISOString(),
  };
};

export const generateTemperatureSuggestion = (tempCelsius: number): AISuggestion | null => {
  if (tempCelsius >= TEMPERATURE_RANGES.HIGH_FEVER) {
    return {
      id: makeId(),
      type: 'warning',
      title: 'High Fever Detected',
      message:
        'Your temperature is significantly elevated. Rest immediately, drink plenty of fluids, ' +
        'and seek medical attention if fever exceeds 39.5°C.',
      metric: 'temperature',
      timestamp: new Date().toISOString(),
    };
  }
  if (tempCelsius >= TEMPERATURE_RANGES.FEVER) {
    return {
      id: makeId(),
      type: 'warning',
      title: 'Mild Fever',
      message:
        'You have a low-grade fever. Stay hydrated, rest well, and monitor your temperature every few hours.',
      metric: 'temperature',
      timestamp: new Date().toISOString(),
    };
  }
  if (tempCelsius < TEMPERATURE_RANGES.LOW_CELSIUS) {
    return {
      id: makeId(),
      type: 'info',
      title: 'Low Body Temperature',
      message:
        'Your body temperature is below normal range. Keep yourself warm and consult a doctor if you feel unwell.',
      metric: 'temperature',
      timestamp: new Date().toISOString(),
    };
  }
  return null; // Normal — no alert needed
};

export const generateBMISuggestion = (bmi: number, profile: UserProfile): AISuggestion | null => {
  const category = getBMICategory(bmi);
  if (category === 'Underweight') {
    return {
      id: makeId(),
      type: 'warning',
      title: 'Underweight',
      message:
        `Your BMI of ${bmi} is below the healthy range. Consider increasing your calorie intake ` +
        'with nutrient-dense foods, and consult a nutritionist if needed.',
      metric: 'bmi',
      timestamp: new Date().toISOString(),
    };
  }
  if (category === 'Overweight') {
    return {
      id: makeId(),
      type: 'info',
      title: 'Slightly Overweight',
      message:
        `Your BMI of ${bmi} is slightly above the healthy range. Regular exercise (150 min/week) ` +
        'and a balanced diet can help you reach your ideal weight.',
      metric: 'bmi',
      timestamp: new Date().toISOString(),
    };
  }
  if (category === 'Obese') {
    return {
      id: makeId(),
      type: 'warning',
      title: 'High BMI',
      message:
        `Your BMI of ${bmi} indicates obesity, which is associated with increased health risks. ` +
        'Consult your healthcare provider for a personalised weight-management plan.',
      metric: 'bmi',
      timestamp: new Date().toISOString(),
    };
  }
  return {
    id: makeId(),
    type: 'success',
    title: 'Healthy BMI',
    message: `Excellent! Your BMI of ${bmi} is in the healthy range (18.5–24.9). Keep maintaining your balanced diet and active lifestyle.`,
    metric: 'bmi',
    timestamp: new Date().toISOString(),
  };
};

export const generateBPSuggestion = (
  systolic: number,
  diastolic: number,
): AISuggestion | null => {
  const category = getBPCategory(systolic, diastolic);
  if (category === 'Stage 2 Hypertension') {
    return {
      id: makeId(),
      type: 'warning',
      title: 'High Blood Pressure Estimate',
      message:
        'Your estimated blood pressure falls in Stage 2 Hypertension range. ' +
        'Please consult a healthcare professional and measure with a clinical device.',
      metric: 'bloodPressure',
      timestamp: new Date().toISOString(),
    };
  }
  if (category === 'Elevated' || category === 'Stage 1 Hypertension') {
    return {
      id: makeId(),
      type: 'info',
      title: 'Slightly Elevated BP Estimate',
      message:
        'Your estimated blood pressure is slightly elevated. Reduce sodium intake, exercise regularly, ' +
        'and manage stress. Verify with a clinical device.',
      metric: 'bloodPressure',
      timestamp: new Date().toISOString(),
    };
  }
  return null;
};

// ── Aggregate All Suggestions ─────────────────────────────────
export const generateAllSuggestions = (
  profile: UserProfile,
  bmi: number,
  heartRateBPM?: number,
  tempCelsius?: number,
  bpSystolic?: number,
  bpDiastolic?: number,
): AISuggestion[] => {
  const suggestions: AISuggestion[] = [];

  const bmiSug = generateBMISuggestion(bmi, profile);
  if (bmiSug) suggestions.push(bmiSug);

  if (heartRateBPM !== undefined) {
    const hrSug = generateHeartRateSuggestion(heartRateBPM);
    if (hrSug) suggestions.push(hrSug);
  }

  if (tempCelsius !== undefined) {
    const tempSug = generateTemperatureSuggestion(tempCelsius);
    if (tempSug) suggestions.push(tempSug);
  }

  if (bpSystolic !== undefined && bpDiastolic !== undefined) {
    const bpSug = generateBPSuggestion(bpSystolic, bpDiastolic);
    if (bpSug) suggestions.push(bpSug);
  }

  // General tips — always included
  suggestions.push({
    id: makeId(),
    type: 'info',
    title: 'Daily Water Intake',
    message: `For your weight of ${profile.weight.toFixed(0)} kg, aim for at least ${Math.round(profile.weight * 0.033)} litres of water per day.`,
    metric: 'bmr',
    timestamp: new Date().toISOString(),
  });

  return suggestions;
};
