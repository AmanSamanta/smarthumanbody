// ─────────────────────────────────────────────────────────────
//  HealthMetricCard — compact dashboard card for a single metric
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../hooks/useTheme';

interface HealthMetricCardProps {
  title: string;
  value: string;
  unit?: string;
  subtitle?: string;
  icon: React.ReactNode;
  gradientColors?: [string, string];
  accentColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

const HealthMetricCard: React.FC<HealthMetricCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  icon,
  gradientColors,
  accentColor,
  onPress,
  style,
}) => {
  const theme = useTheme();

  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.88}
      style={[styles.card, { backgroundColor: theme.colors.card, ...theme.elevation.md }, style]}>
      {/* Accent stripe */}
      <View
        style={[
          styles.stripe,
          { backgroundColor: accentColor ?? theme.colors.primary },
        ]}
      />

      {/* Icon container */}
      {gradientColors ? (
        <LinearGradient
          colors={gradientColors}
          style={styles.iconContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}>
          {icon}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: (accentColor ?? theme.colors.primary) + '22' },
          ]}>
          {icon}
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textSecondary }]}>{title}</Text>
        <View style={styles.valueRow}>
          <Text style={[styles.value, { color: theme.colors.textPrimary }]}>{value}</Text>
          {unit ? (
            <Text style={[styles.unit, { color: theme.colors.textSecondary }]}> {unit}</Text>
          ) : null}
        </View>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.colors.textDisabled }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 14,
    gap: 12,
  },
  stripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  title: { fontSize: 12, fontWeight: '500', marginBottom: 2, letterSpacing: 0.3 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline' },
  value: { fontSize: 22, fontWeight: '700' },
  unit: { fontSize: 13, fontWeight: '500' },
  subtitle: { fontSize: 11, marginTop: 2 },
});

export default HealthMetricCard;
