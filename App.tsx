// ─────────────────────────────────────────────────────────────
//  App.tsx — Health Metrics Analyzer root
// ─────────────────────────────────────────────────────────────

import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import Toast from 'react-native-toast-message';

import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { createNotificationChannels } from './src/services/notificationService';

const AppContent: React.FC = () => {
  const colorScheme = useColorScheme();

  useEffect(() => {
    createNotificationChannels().catch(() => {});
  }, []);

  return (
    <>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
      <Toast />
    </>
  );
};

const App: React.FC = () => (
  <Provider store={store}>
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  </Provider>
);

export default App;
