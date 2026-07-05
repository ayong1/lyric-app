import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSettings, ThemeMode } from '../contexts/SettingsContext';

const THEME_OPTIONS: { key: ThemeMode; label: string; desc: string }[] = [
  { key: 'dark', label: '深色', desc: '始终使用深色主题' },
  { key: 'light', label: '浅色', desc: '始终使用浅色主题' },
  { key: 'auto', label: '自动', desc: '06:00-18:00 浅色，其余深色' },
];

export default function SettingsScreen() {
  const { theme, setTheme, colors } = useSettings();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* 主题设置 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>主题模式</Text>
        {THEME_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.optionRow, { borderBottomColor: colors.border }]}
            onPress={() => setTheme(opt.key)}
            activeOpacity={0.6}
          >
            <View style={styles.optionInfo}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>{opt.label}</Text>
              <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>{opt.desc}</Text>
            </View>
            <View
              style={[
                styles.radio,
                { borderColor: colors.borderLight },
                theme === opt.key && { borderColor: colors.accent },
              ]}
            >
              {theme === opt.key && (
                <View style={[styles.radioFill, { backgroundColor: colors.accent }]} />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionInfo: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  optionDesc: {
    fontSize: 12,
    marginTop: 3,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
