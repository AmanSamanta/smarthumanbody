// ─────────────────────────────────────────────────────────────
//  SQLite Database — Schema & Helper Methods
//  Handles persistent local storage of health records
// ─────────────────────────────────────────────────────────────

import SQLite, { SQLiteDatabase, ResultSet } from 'react-native-sqlite-storage';
import {
  HeartRateReading,
  TemperatureReading,
  BloodPressureReading,
  UserProfile,
} from '../types';

// Enable promise-based API
SQLite.enablePromise(true);

const DB_NAME = 'HealthMetrics.db';
const DB_VERSION = '1.0';
const DB_DISPLAY_NAME = 'Health Metrics Database';
const DB_SIZE = 5 * 1024 * 1024; // 5 MB

let db: SQLiteDatabase | null = null;

// ── Open / Initialise ─────────────────────────────────────────
export const openDatabase = async (): Promise<SQLiteDatabase> => {
  if (db) return db;

  db = await SQLite.openDatabase(
    DB_NAME,
    DB_VERSION,
    DB_DISPLAY_NAME,
    DB_SIZE,
  );

  await createTables(db);
  return db;
};

// ── DDL ───────────────────────────────────────────────────────
const createTables = async (database: SQLiteDatabase): Promise<void> => {
  const queries = [
    // User profile (single row, identified by id)
    `CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      age INTEGER,
      gender TEXT,
      height REAL,
      weight REAL,
      activity_level TEXT,
      height_unit TEXT DEFAULT 'cm',
      weight_unit TEXT DEFAULT 'kg',
      avatar TEXT,
      created_at TEXT,
      updated_at TEXT
    )`,

    // Heart rate readings
    `CREATE TABLE IF NOT EXISTS heart_rate (
      id TEXT PRIMARY KEY,
      bpm INTEGER NOT NULL,
      quality TEXT DEFAULT 'good',
      timestamp TEXT NOT NULL
    )`,

    // Temperature readings
    `CREATE TABLE IF NOT EXISTS temperature (
      id TEXT PRIMARY KEY,
      value REAL NOT NULL,
      unit TEXT DEFAULT 'C',
      timestamp TEXT NOT NULL
    )`,

    // Blood pressure readings
    `CREATE TABLE IF NOT EXISTS blood_pressure (
      id TEXT PRIMARY KEY,
      systolic INTEGER NOT NULL,
      diastolic INTEGER NOT NULL,
      heart_rate INTEGER,
      is_estimated INTEGER DEFAULT 1,
      timestamp TEXT NOT NULL
    )`,
  ];

  for (const query of queries) {
    await database.executeSql(query);
  }
};

// ── Helper: execute a query returning rows ────────────────────
const execQuery = async (
  query: string,
  params: (string | number | null)[] = [],
): Promise<ResultSet> => {
  const database = await openDatabase();
  const [result] = await database.executeSql(query, params);
  return result;
};

// ── User Profile ──────────────────────────────────────────────
export const saveUserProfile = async (profile: UserProfile): Promise<void> => {
  await execQuery(
    `INSERT OR REPLACE INTO user_profile
     (id, name, email, age, gender, height, weight, activity_level,
      height_unit, weight_unit, avatar, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      profile.id,
      profile.name,
      profile.email || '',
      profile.age,
      profile.gender,
      profile.height,
      profile.weight,
      profile.activityLevel,
      profile.heightUnit,
      profile.weightUnit,
      profile.avatar || null,
      profile.createdAt,
      profile.updatedAt,
    ],
  );
};

export const loadUserProfile = async (): Promise<UserProfile | null> => {
  const result = await execQuery('SELECT * FROM user_profile LIMIT 1');
  if (result.rows.length === 0) return null;
  const row = result.rows.item(0);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    age: row.age,
    gender: row.gender,
    height: row.height,
    weight: row.weight,
    activityLevel: row.activity_level,
    heightUnit: row.height_unit,
    weightUnit: row.weight_unit,
    avatar: row.avatar,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// ── Heart Rate ────────────────────────────────────────────────
export const saveHeartRate = async (reading: HeartRateReading): Promise<void> => {
  await execQuery(
    'INSERT OR REPLACE INTO heart_rate (id, bpm, quality, timestamp) VALUES (?, ?, ?, ?)',
    [reading.id, reading.bpm, reading.quality, reading.timestamp],
  );
};

export const loadHeartRateHistory = async (limit = 50): Promise<HeartRateReading[]> => {
  const result = await execQuery(
    'SELECT * FROM heart_rate ORDER BY timestamp DESC LIMIT ?',
    [limit],
  );
  const rows: HeartRateReading[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    rows.push({ id: row.id, bpm: row.bpm, quality: row.quality, timestamp: row.timestamp });
  }
  return rows;
};

// ── Temperature ───────────────────────────────────────────────
export const saveTemperature = async (reading: TemperatureReading): Promise<void> => {
  await execQuery(
    'INSERT OR REPLACE INTO temperature (id, value, unit, timestamp) VALUES (?, ?, ?, ?)',
    [reading.id, reading.value, reading.unit, reading.timestamp],
  );
};

export const loadTemperatureHistory = async (limit = 50): Promise<TemperatureReading[]> => {
  const result = await execQuery(
    'SELECT * FROM temperature ORDER BY timestamp DESC LIMIT ?',
    [limit],
  );
  const rows: TemperatureReading[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    rows.push({ id: row.id, value: row.value, unit: row.unit, timestamp: row.timestamp });
  }
  return rows;
};

// ── Blood Pressure ────────────────────────────────────────────
export const saveBloodPressure = async (reading: BloodPressureReading): Promise<void> => {
  await execQuery(
    `INSERT OR REPLACE INTO blood_pressure
     (id, systolic, diastolic, heart_rate, is_estimated, timestamp)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      reading.id,
      reading.systolic,
      reading.diastolic,
      reading.heartRate ?? null,
      reading.isEstimated ? 1 : 0,
      reading.timestamp,
    ],
  );
};

export const loadBloodPressureHistory = async (limit = 50): Promise<BloodPressureReading[]> => {
  const result = await execQuery(
    'SELECT * FROM blood_pressure ORDER BY timestamp DESC LIMIT ?',
    [limit],
  );
  const rows: BloodPressureReading[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    const row = result.rows.item(i);
    rows.push({
      id: row.id,
      systolic: row.systolic,
      diastolic: row.diastolic,
      heartRate: row.heart_rate ?? undefined,
      isEstimated: row.is_estimated === 1,
      timestamp: row.timestamp,
    });
  }
  return rows;
};

// ── Cleanup ───────────────────────────────────────────────────
export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.close();
    db = null;
  }
};
