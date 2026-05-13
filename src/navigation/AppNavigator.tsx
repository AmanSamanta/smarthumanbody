// ─────────────────────────────────────────────────────────────
//  AppNavigator — root navigator checks auth state
// ─────────────────────────────────────────────────────────────

import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProfile } from '../store/slices/userSlice';
import { fetchAllHealthHistory } from '../store/slices/healthSlice';
import { scheduleDailyReminder } from '../services/notificationService';
import { onAuthStateChange } from '../services/firebaseService';
import { setAuthenticated } from '../store/slices/userSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Root = createNativeStackNavigator();

const AppNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((s) => s.user.isAuthenticated);
  const loading = useAppSelector((s) => s.user.loading);

  // ── Bootstrap on mount ─────────────────────────────────────
  useEffect(() => {
    // Load cached profile from SQLite/AsyncStorage
    dispatch(loadProfile());

    // Load all health history
    dispatch(fetchAllHealthHistory());

    // Schedule daily reminder (9:00 AM)
    scheduleDailyReminder(9, 0).catch(() => {});

    // Listen for Firebase auth state (may be null if offline)
    const unsubscribe = onAuthStateChange((uid) => {
      if (uid) {
        dispatch(setAuthenticated(true));
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [dispatch]);

  if (loading) {
    return <LoadingSpinner overlay />;
  }

  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Root.Screen name="Main" component={TabNavigator} />
      ) : (
        <Root.Screen name="Auth" component={AuthNavigator} />
      )}
    </Root.Navigator>
  );
};

export default AppNavigator;
