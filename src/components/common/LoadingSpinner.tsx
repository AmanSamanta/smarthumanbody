// ─────────────────────────────────────────────────────────────
//  LoadingSpinner — centred activity indicator overlay
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface LoadingSpinnerProps {
  message?: string;
  overlay?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message,
  overlay = false,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        overlay && [styles.overlay, { backgroundColor: theme.colors.overlay }],
      ]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {message ? (
        <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  message: { fontSize: 14, textAlign: 'center' },
});

export default LoadingSpinner;
