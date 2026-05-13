// ─────────────────────────────────────────────────────────────
//  HeartRateChart — live & historical BPM line chart
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface HeartRateChartProps {
  /** Array of BPM values to plot (latest last) */
  data: number[];
  /** Labels for x-axis (time strings or empty strings) */
  labels?: string[];
  title?: string;
  height?: number;
}

const HeartRateChart: React.FC<HeartRateChartProps> = ({
  data,
  labels,
  title = 'Heart Rate',
  height = 180,
}) => {
  const theme = useTheme();

  // Need at least 2 points for a line chart
  const chartData = data.length < 2 ? [...data, ...data] : data;
  const chartLabels = labels
    ? labels.length < 2
      ? [...labels, ...labels]
      : labels
    : chartData.map(() => '');

  return (
    <View>
      {title ? (
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      ) : null}
      <LineChart
        data={{
          labels: chartLabels,
          datasets: [
            {
              data: chartData,
              color: (opacity = 1) => `rgba(255, 71, 87, ${opacity})`,
              strokeWidth: 2.5,
            },
          ],
        }}
        width={SCREEN_WIDTH - 48}
        height={height}
        chartConfig={{
          backgroundColor: theme.colors.card,
          backgroundGradientFrom: theme.colors.card,
          backgroundGradientTo: theme.colors.card,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(255, 71, 87, ${opacity})`,
          labelColor: () => theme.colors.textSecondary,
          style: { borderRadius: 12 },
          propsForDots: {
            r: '3',
            strokeWidth: '1',
            stroke: theme.colors.heartRate,
          },
          propsForBackgroundLines: {
            stroke: theme.colors.chartGrid,
            strokeDasharray: '4,4',
          },
        }}
        bezier
        style={{ borderRadius: 12 }}
        withDots
        withInnerLines
        withOuterLines={false}
        withShadow={false}
        fromZero={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '600', marginBottom: 10 },
});

export default HeartRateChart;
