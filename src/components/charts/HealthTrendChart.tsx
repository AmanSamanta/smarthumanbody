// ─────────────────────────────────────────────────────────────
//  HealthTrendChart — weekly multi-metric bar/line chart
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '../../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ChartType = 'line' | 'bar';

interface HealthTrendChartProps {
  title?: string;
  labels: string[];
  data: number[];
  color?: string;
  type?: ChartType;
  unit?: string;
  height?: number;
}

const HealthTrendChart: React.FC<HealthTrendChartProps> = ({
  title,
  labels,
  data,
  color,
  type = 'line',
  unit = '',
  height = 160,
}) => {
  const theme = useTheme();
  const chartColor = color ?? theme.colors.primary;

  // Ensure at least 2 data points
  const safeData = data.length < 2 ? [...data, ...data] : data;
  const safeLabels = labels.length < 2 ? [...labels, ...labels] : labels;

  const chartConfig = {
    backgroundColor: theme.colors.card,
    backgroundGradientFrom: theme.colors.card,
    backgroundGradientTo: theme.colors.card,
    decimalPlaces: 1,
    color: (opacity = 1) => {
      const r = parseInt(chartColor.slice(1, 3), 16);
      const g = parseInt(chartColor.slice(3, 5), 16);
      const b = parseInt(chartColor.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${opacity})`;
    },
    labelColor: () => theme.colors.textSecondary,
    propsForBackgroundLines: {
      stroke: theme.colors.chartGrid,
      strokeDasharray: '4,4',
    },
    barPercentage: 0.6,
  };

  return (
    <View>
      {title ? (
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      ) : null}
      {type === 'bar' ? (
        <BarChart
          data={{ labels: safeLabels, datasets: [{ data: safeData }] }}
          width={SCREEN_WIDTH - 48}
          height={height}
          chartConfig={chartConfig}
          style={{ borderRadius: 12 }}
          showValuesOnTopOfBars
          fromZero={false}
          yAxisLabel=""
          yAxisSuffix={unit}
          withInnerLines
        />
      ) : (
        <LineChart
          data={{
            labels: safeLabels,
            datasets: [
              {
                data: safeData,
                color: (opacity = 1) => chartConfig.color(opacity),
                strokeWidth: 2,
              },
            ],
          }}
          width={SCREEN_WIDTH - 48}
          height={height}
          chartConfig={chartConfig}
          bezier
          style={{ borderRadius: 12 }}
          withDots
          withInnerLines
          withOuterLines={false}
          withShadow={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '600', marginBottom: 10 },
});

export default HealthTrendChart;
