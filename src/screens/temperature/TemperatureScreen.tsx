// ─────────────────────────────────────────────────────────────
//  TemperatureScreen — manual input + history chart
// ─────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Toast from 'react-native-toast-message';

import { useTheme } from '../../hooks/useTheme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addTemperatureReading } from '../../store/slices/healthSlice';
import AppCard from '../../components/common/AppCard';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import SectionHeader from '../../components/common/SectionHeader';
import HealthTrendChart from '../../components/charts/HealthTrendChart';
import AIInsightCard from '../../components/common/AIInsightCard';
import {
  getTemperatureStatus,
  getTemperatureColor,
} from '../../utils/calculations';
import {
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  displayTemperature,
} from '../../utils/unitConverter';
import { validateTemperatureInput } from '../../utils/validators';
import { generateTemperatureSuggestion } from '../../utils/aiSuggestions';
import { formatDateTime, generateId } from '../../utils/helpers';
import { TemperatureUnit } from '../../types';

const TemperatureScreen: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.user.profile);
  const temperatureHistory = useAppSelector((s) => s.health.temperatureHistory);

  const [inputValue, setInputValue] = useState('');
  const [unit, setUnit] = useState<TemperatureUnit>('celsius');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Convert input to Celsius for storage
  const getValueInCelsius = (): number => {
    const v = parseFloat(inputValue);
    return unit === 'fahrenheit' ? fahrenheitToCelsius(v) : v;
  };

  const handleSave = async () => {
    const v = parseFloat(inputValue);
    if (isNaN(v)) {
      setError('Please enter a valid temperature.');
      return;
    }

    const celsius = unit === 'fahrenheit' ? fahrenheitToCelsius(v) : v;
    const validation = validateTemperatureInput(celsius);
    if (!validation.isValid) {
      setError(validation.errors.temperature ?? 'Invalid temperature.');
      return;
    }
    setError('');

    setSaving(true);
    await dispatch(
      addTemperatureReading({
        id: generateId(),
        value: celsius,
        unit: 'celsius',
        timestamp: new Date().toISOString(),
        note: '',
      }),
    );
    setSaving(false);
    setInputValue('');
    Toast.show({
      type: 'success',
      text1: 'Temperature Saved',
      text2: `${displayTemperature(celsius, unit)} recorded.`,
    });
  };

  // Chart data — last 7 readings in display unit
  const chartData = temperatureHistory
    .slice(0, 7)
    .reverse()
    .map((r) => (unit === 'fahrenheit' ? celsiusToFahrenheit(r.value) : r.value));

  const chartLabels = temperatureHistory
    .slice(0, 7)
    .reverse()
    .map((r) => {
      const d = new Date(r.timestamp);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    });

  const latestCelsius =
    temperatureHistory.length > 0 ? temperatureHistory[0].value : null;

  const suggestion =
    latestCelsius !== null
      ? generateTemperatureSuggestion(latestCelsius)
      : null;

  const NormalRange = () => (
    <View style={styles.rangeRow}>
      {[
        { label: 'Hypothermia', color: '#3B82F6', range: '< 36°C' },
        { label: 'Normal', color: '#22C55E', range: '36–37.4°C' },
        { label: 'Fever', color: '#F59E0B', range: '37.5–38.9°C' },
        { label: 'High Fever', color: '#EF4444', range: '≥ 39°C' },
      ].map((item) => (
        <View key={item.label} style={styles.rangeItem}>
          <View style={[styles.rangeDot, { backgroundColor: item.color }]} />
          <View>
            <Text style={[styles.rangeLabel, { color: theme.colors.textPrimary }]}>
              {item.label}
            </Text>
            <Text style={[styles.rangeValue, { color: theme.colors.textDisabled }]}>
              {item.range}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.container, { paddingHorizontal: theme.spacing.base }]}>
      <SectionHeader title="Body Temperature" />

      {/* Input Card */}
      <AppCard>
        {/* Unit Toggle */}
        <View style={styles.unitRow}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Unit</Text>
          <View style={styles.unitToggle}>
            {(['celsius', 'fahrenheit'] as TemperatureUnit[]).map((u) => (
              <TouchableOpacity
                key={u}
                onPress={() => {
                  // Convert current input when switching unit
                  if (inputValue && !isNaN(parseFloat(inputValue))) {
                    const val = parseFloat(inputValue);
                    if (u === 'fahrenheit' && unit === 'celsius') {
                      setInputValue(celsiusToFahrenheit(val).toFixed(1));
                    } else if (u === 'celsius' && unit === 'fahrenheit') {
                      setInputValue(fahrenheitToCelsius(val).toFixed(1));
                    }
                  }
                  setUnit(u);
                }}
                style={[
                  styles.unitBtn,
                  {
                    backgroundColor:
                      unit === u ? theme.colors.temperature : theme.colors.surface,
                    borderColor: unit === u ? theme.colors.temperature : theme.colors.border,
                  },
                ]}>
                <Text
                  style={{
                    color: unit === u ? '#fff' : theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: 13,
                  }}>
                  °{u === 'celsius' ? 'C' : 'F'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <AppInput
          label={`Temperature (°${unit === 'celsius' ? 'C' : 'F'})`}
          value={inputValue}
          onChangeText={(t) => {
            setInputValue(t);
            setError('');
          }}
          keyboardType="decimal-pad"
          error={error}
          placeholder={unit === 'celsius' ? '36.6' : '97.9'}
        />

        {/* Preview status when input is valid */}
        {inputValue.length > 0 && !isNaN(parseFloat(inputValue)) && (
          <View
            style={[
              styles.previewBadge,
              {
                backgroundColor: theme.colors.surface,
                borderColor: getTemperatureColor(getValueInCelsius()),
                borderWidth: 2,
              },
            ]}>
            <Text
              style={[
                styles.previewText,
                { color: getTemperatureColor(getValueInCelsius()) },
              ]}>
              {getTemperatureStatus(getValueInCelsius())}
            </Text>
          </View>
        )}

        <AppButton
          title="Save Reading"
          onPress={handleSave}
          loading={saving}
          style={{ marginTop: 16 }}
        />
      </AppCard>

      {/* Normal Ranges */}
      <AppCard style={{ marginTop: theme.spacing.md }}>
        <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
          Reference Ranges
        </Text>
        <NormalRange />
      </AppCard>

      {/* AI Suggestion */}
      {suggestion && <AIInsightCard suggestion={suggestion} style={{ marginTop: theme.spacing.md }} />}

      {/* History Chart */}
      {chartData.length > 1 && (
        <AppCard style={{ marginTop: theme.spacing.md }}>
          <HealthTrendChart
            title={`Temperature History (°${unit === 'celsius' ? 'C' : 'F'})`}
            labels={chartLabels}
            data={chartData}
            color={theme.colors.temperature}
            unit={unit === 'celsius' ? '°C' : '°F'}
            type="line"
          />
        </AppCard>
      )}

      {/* History List */}
      {temperatureHistory.length > 0 && (
        <>
          <SectionHeader title="Reading History" style={{ marginTop: theme.spacing.md }} />
          {temperatureHistory.slice(0, 10).map((r) => (
            <View
              key={r.id}
              style={[styles.historyRow, { borderBottomColor: theme.colors.divider }]}>
              <Text style={{ fontSize: 22 }}>🌡️</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={[
                    styles.historyValue,
                    { color: getTemperatureColor(r.value) },
                  ]}>
                  {displayTemperature(r.value, unit)}
                </Text>
                <Text style={[styles.historyTime, { color: theme.colors.textDisabled }]}>
                  {formatDateTime(r.timestamp)}
                </Text>
              </View>
              <View
                style={[
                  styles.statusTag,
                  {
                    backgroundColor:
                      getTemperatureStatus(r.value) === 'Normal'
                        ? theme.colors.successLight
                        : theme.colors.warningLight,
                  },
                ]}>
                <Text
                  style={{
                    fontSize: 11,
                    color: getTemperatureColor(r.value),
                    fontWeight: '600',
                  }}>
                  {getTemperatureStatus(r.value).toUpperCase()}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  label: { fontSize: 13, fontWeight: '500' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  unitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  unitToggle: { flexDirection: 'row', gap: 8 },
  unitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  previewBadge: { borderRadius: 10, padding: 10, alignItems: 'center', marginTop: 8 },
  previewText: { fontWeight: '700', fontSize: 15 },
  rangeRow: { gap: 10 },
  rangeItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rangeDot: { width: 12, height: 12, borderRadius: 6 },
  rangeLabel: { fontSize: 13, fontWeight: '500' },
  rangeValue: { fontSize: 11 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyValue: { fontSize: 16, fontWeight: '700' },
  historyTime: { fontSize: 12, marginTop: 2 },
  statusTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
});

export default TemperatureScreen;
