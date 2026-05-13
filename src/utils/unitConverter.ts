// ─────────────────────────────────────────────────────────────
//  Unit Conversion Utilities
// ─────────────────────────────────────────────────────────────

import { CONVERSION } from '../constants';
import { HeightUnit, WeightUnit, TemperatureUnit } from '../types';

// ── Weight ────────────────────────────────────────────────────
export const kgToLb = (kg: number): number =>
  Math.round(kg * CONVERSION.KG_TO_LB * 10) / 10;

export const lbToKg = (lb: number): number =>
  Math.round(lb * CONVERSION.LB_TO_KG * 100) / 100;

export const displayWeight = (kg: number, unit: WeightUnit): string => {
  if (unit === 'lb') return `${kgToLb(kg).toFixed(1)} lb`;
  return `${kg.toFixed(1)} kg`;
};

/** Parse user input (in chosen unit) to kg for internal storage */
export const toKg = (value: number, unit: WeightUnit): number =>
  unit === 'lb' ? lbToKg(value) : value;

// ── Height ────────────────────────────────────────────────────
export const cmToInch = (cm: number): number =>
  Math.round(cm * CONVERSION.CM_TO_INCH * 10) / 10;

export const inchToCm = (inch: number): number =>
  Math.round(inch * CONVERSION.INCH_TO_CM * 10) / 10;

export const displayHeight = (cm: number, unit: HeightUnit): string => {
  if (unit === 'inch') {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}"`;
  }
  return `${cm.toFixed(0)} cm`;
};

/** Parse user input (in chosen unit) to cm for internal storage */
export const toCm = (value: number, unit: HeightUnit): number =>
  unit === 'inch' ? inchToCm(value) : value;

// ── Temperature ───────────────────────────────────────────────
export const celsiusToFahrenheit = (celsius: number): number =>
  Math.round(((celsius * CONVERSION.C_TO_F_MULT) + CONVERSION.C_TO_F_ADD) * 10) / 10;

export const fahrenheitToCelsius = (fahrenheit: number): number =>
  Math.round(((fahrenheit - 32) / CONVERSION.C_TO_F_MULT) * 10) / 10;

export const displayTemperature = (celsius: number, unit: TemperatureUnit): string => {
  if (unit === 'F') return `${celsiusToFahrenheit(celsius).toFixed(1)}°F`;
  return `${celsius.toFixed(1)}°C`;
};

/** Parse user input (in chosen unit) to Celsius for internal storage */
export const toCelsius = (value: number, unit: TemperatureUnit): number =>
  unit === 'F' ? fahrenheitToCelsius(value) : value;

// ── BMI Display ───────────────────────────────────────────────
export const formatBMI = (bmi: number): string => bmi.toFixed(1);

// ── Calories ──────────────────────────────────────────────────
export const formatCalories = (kcal: number): string =>
  `${Math.round(kcal).toLocaleString()} kcal`;
