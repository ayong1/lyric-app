import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { SettingsProvider, useSettings } from './src/contexts/SettingsContext';
import SettingsScreen from './src/screens/SettingsScreen';
import SearchScreen from './src/screens/SearchScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import LyricScreen from './src/screens/LyricScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function getNavigationTheme(isDark: boolean) {
  return isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          primary: '#1DB954',
          background: '#121212',
          card: '#1a1a1a',
          text: '#fff',
          border: '#333',
          notification: '#1DB954',
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: '#1DB954',
          background: '#f5f5f5',
          card: '#fff',
          text: '#222',
          border: '#e0e0e0',
          notification: '#1DB954',
        },
      };
}

function SearchTab() {
  const { colors } = useSettings();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSecondary },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' as const },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen
        name="SearchHome"
        component={SearchScreen}
        options={{ title: '搜索歌词' }}
      />
      <Stack.Screen
        name="Lyric"
        component={LyricScreen}
        options={{ title: '歌词' }}
      />
    </Stack.Navigator>
  );
}

function FavoritesTab() {
  const { colors } = useSettings();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSecondary },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' as const },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen
        name="FavoritesHome"
        component={FavoritesScreen}
        options={{ title: '我的收藏' }}
      />
      <Stack.Screen
        name="Lyric"
        component={LyricScreen}
        options={{ title: '歌词' }}
      />
    </Stack.Navigator>
  );
}

function MainApp() {
  const { isDark, colors } = useSettings();
  const navTheme = getNavigationTheme(isDark);

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.bgSecondary,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
        }}
      >
        <Tab.Screen
          name="SearchTab"
          component={SearchTab}
          options={{
            title: '搜索',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>🔍</Text>
            ),
          }}
        />
        <Tab.Screen
          name="FavoritesTab"
          component={FavoritesTab}
          options={{
            title: '收藏',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>★</Text>
            ),
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            title: '设置',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>⚙</Text>
            ),
          }}
        />
      </Tab.Navigator>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <MainApp />
    </SettingsProvider>
  );
}
