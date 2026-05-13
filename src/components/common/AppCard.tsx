// ─────────────────────────────────────────────────────────────
//  AppCard — base card surface with shadow
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}

const AppCard: React.FC<CardProps> = ({ children, style, padded = true }) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderRadius: theme.radius.lg,
          ...theme.elevation.md,
        },
        padded && { padding: theme.spacing.base },
        style,
      ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
});

export default AppCard;
