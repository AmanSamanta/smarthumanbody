// ─────────────────────────────────────────────────────────────
//  AIInsightCard — displays a single AI health suggestion
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { AISuggestion } from '../../types';

interface AIInsightCardProps {
  suggestion: AISuggestion;
}

const ICONS: Record<AISuggestion['type'], string> = {
  success: '✅',
  warning: '⚠️',
  info: 'ℹ️',
};

const AIInsightCard: React.FC<AIInsightCardProps> = ({ suggestion }) => {
  const theme = useTheme();

  const bgColor =
    suggestion.type === 'success'
      ? theme.colors.successLight
      : suggestion.type === 'warning'
      ? theme.colors.warningLight
      : theme.colors.infoLight;

  const textColor =
    suggestion.type === 'success'
      ? theme.colors.success
      : suggestion.type === 'warning'
      ? theme.colors.warning
      : theme.colors.info;

  return (
    <View style={[styles.card, { backgroundColor: bgColor, borderRadius: theme.radius.md }]}>
      <Text style={styles.icon}>{ICONS[suggestion.type]}</Text>
      <View style={styles.content}>
        <Text style={[styles.title, { color: textColor }]}>{suggestion.title}</Text>
        <Text style={[styles.message, { color: theme.colors.textPrimary }]}>
          {suggestion.message}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  icon: { fontSize: 20, marginTop: 1 },
  content: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  message: { fontSize: 13, lineHeight: 19 },
});

export default AIInsightCard;
