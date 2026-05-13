// ─────────────────────────────────────────────────────────────
//  Firebase Service — Auth & Firestore Cloud Sync
// ─────────────────────────────────────────────────────────────

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { UserProfile, HeartRateReading, TemperatureReading, BloodPressureReading } from '../types';

const COLLECTION = {
  USERS: 'users',
  HEALTH: 'health_records',
} as const;

// ── Authentication ────────────────────────────────────────────
export const signInWithEmail = async (
  email: string,
  password: string,
): Promise<string> => {
  const credential = await auth().signInWithEmailAndPassword(email, password);
  return credential.user.uid;
};

export const registerWithEmail = async (
  email: string,
  password: string,
): Promise<string> => {
  const credential = await auth().createUserWithEmailAndPassword(email, password);
  return credential.user.uid;
};

export const signOut = async (): Promise<void> => {
  await auth().signOut();
};

export const getCurrentUser = () => auth().currentUser;

/** Subscribe to auth state changes. Returns unsubscribe function. */
export const onAuthStateChange = (
  callback: (uid: string | null) => void,
): (() => void) => {
  return auth().onAuthStateChanged((user) => callback(user?.uid ?? null));
};

// ── Firestore — User Profile ──────────────────────────────────
export const syncUserProfile = async (profile: UserProfile): Promise<void> => {
  const uid = auth().currentUser?.uid;
  if (!uid) return;
  await firestore()
    .collection(COLLECTION.USERS)
    .doc(uid)
    .set(profile, { merge: true });
};

export const fetchUserProfile = async (): Promise<UserProfile | null> => {
  const uid = auth().currentUser?.uid;
  if (!uid) return null;
  const doc = await firestore().collection(COLLECTION.USERS).doc(uid).get();
  return doc.exists ? (doc.data() as UserProfile) : null;
};

// ── Firestore — Health Records ────────────────────────────────
type HealthRecord =
  | { type: 'heartRate'; data: HeartRateReading }
  | { type: 'temperature'; data: TemperatureReading }
  | { type: 'bloodPressure'; data: BloodPressureReading };

export const syncHealthRecord = async (record: HealthRecord): Promise<void> => {
  const uid = auth().currentUser?.uid;
  if (!uid) return;

  await firestore()
    .collection(COLLECTION.HEALTH)
    .doc(uid)
    .collection(record.type)
    .doc(record.data.id)
    .set(record.data);
};

export const fetchHealthHistory = async <T>(
  type: 'heartRate' | 'temperature' | 'bloodPressure',
  limit = 50,
): Promise<T[]> => {
  const uid = auth().currentUser?.uid;
  if (!uid) return [];

  const snapshot = await firestore()
    .collection(COLLECTION.HEALTH)
    .doc(uid)
    .collection(type)
    .orderBy('timestamp', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => doc.data() as T);
};
