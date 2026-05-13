// ─────────────────────────────────────────────────────────────
//  TabNavigator — main bottom-tab navigation
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';

import DashboardScreen from '../screens/dashboard/DashboardScreen';
import HeartRateScreen from '../screens/heartrate/HeartRateScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import BMRScreen from '../screens/bmr/BMRScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import TemperatureScreen from '../screens/temperature/TemperatureScreen';
import BloodPressureScreen from '../screens/bloodpressure/BloodPressureScreen';
import { MainTabParamList } from '../types';
import { useTheme } from '../hooks/useTheme';

const Tab = createBottomTabNavigator<MainTabParamList>();
const DashStack = createNativeStackNavigator();

// ── Mini stack so Dashboard can navigate to detail screens ──
const DashboardStack: React.FC = () => {
  const theme = useTheme();
  return (
    <DashStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}>
      <DashStack.Screen
        name="DashboardMain"
        component={DashboardScreen}
        options={{ title: 'Health Dashboard' }}
      />
      <DashStack.Screen
        name="Temperature"
        component={TemperatureScreen}
        options={{ title: 'Temperature' }}
      />
      <DashStack.Screen
        name="BloodPressure"
        component={BloodPressureScreen}
        options={{ title: 'Blood Pressure' }}
      />
    </DashStack.Navigator>
  );
};

const TabIcon = (emoji: string, focused: boolean) => (
  <Text style={{ fontSize: focused ? 22 : 18, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
);

const TabNavigator: React.FC = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingBottom: 4,
          height: 62,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textDisabled,
        tabBarLabelStyle: { fontSize: 11, marginBottom: 3 },
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardStack}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => TabIcon('🏠', focused),
        }}
      />
      <Tab.Screen
        name="HeartRate"
        component={HeartRateScreen}
        options={{
          title: 'Heart Rate',
          tabBarLabel: 'Heart',
          tabBarIcon: ({ focused }) => TabIcon('❤️', focused),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          title: 'Analytics',
          tabBarLabel: 'Analytics',
          tabBarIcon: ({ focused }) => TabIcon('📊', focused),
        }}
      />
      <Tab.Screen
        name="BMR"
        component={BMRScreen}
        options={{
          title: 'BMR / BMI',
          tabBarLabel: 'BMR',
          tabBarIcon: ({ focused }) => TabIcon('🔥', focused),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'My Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => TabIcon('👤', focused),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
