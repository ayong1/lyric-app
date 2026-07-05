import React, { createContext, useContext, useState, useMemo } from 'react';

export type ThemeMode = 'dark' | 'light' | 'auto';

interface SettingsContextValue {
  theme: ThemeMode;
  setTheme: (v: ThemeMode) => void;
  isDark: boolean;
  colors: typeof DARK_COLORS;
  fontScale: number;
  setFontScale: (v: number) => void;
}

export const DARK_COLORS = {
  bg: '#121212',
  bgSecondary: '#1a1a1a',
  bgInput: '#2a2a2a',
  text: '#fff',
  textSecondary: '#999',
  textMuted: '#666',
  textDim: '#555',
  border: '#222',
  borderLight: '#333',
  accent: '#1DB954',
  favorite: '#e74c3c',
};

export const LIGHT_COLORS = {
  bg: '#f5f5f5',
  bgSecondary: '#fff',
  bgInput: '#e8e8e8',
  text: '#222',
  textSecondary: '#666',
  textMuted: '#999',
  textDim: '#bbb',
  border: '#e0e0e0',
  borderLight: '#ddd',
  accent: '#1DB954',
  favorite: '#e74c3c',
};

const SettingsContext = createContext<SettingsContextValue>({
  theme: 'dark',
  setTheme: () => {},
  isDark: true,
  colors: DARK_COLORS,
  fontScale: 1.0,
  setFontScale: () => {},
});

export const FONT_SCALE_MIN = 0.7;
export const FONT_SCALE_MAX = 1.6;
export const FONT_SCALE_STEP = 0.05;

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [fontScale, setFontScale] = useState(1.0);

  const isDark = useMemo(() => {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    const hour = new Date().getHours();
    return hour < 6 || hour >= 18;
  }, [theme]);

  const colors = useMemo(() => (isDark ? DARK_COLORS : LIGHT_COLORS), [isDark]);

  return (
    <SettingsContext.Provider value={{ theme, setTheme, isDark, colors, fontScale, setFontScale }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
