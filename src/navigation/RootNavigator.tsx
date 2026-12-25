import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { AppTabs } from '@/navigation/AppTabs';
import { AuthStack } from '@/navigation/AuthStack';
import type { RootStackParamList } from '@/navigation/types';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { useFilterStore } from '@/store/useFilterStore';
import { useProfileStore } from '@/store/useProfileStore';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { session, loading: authLoading } = useAuth();
  const { colors, isDark } = useTheme();
  const filterHydrated = useFilterStore((state) => state.hasHydrated);
  const profileHydrated = useProfileStore((state) => state.hasHydrated);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.navy,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.badgeRed,
      },
    };
  }, [isDark, colors]);

  if (authLoading || !filterHydrated || !profileHydrated) {
    return (
      <>
        <StatusBar style="light" />
        <SplashScreen />
      </>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={session ? 'light' : isDark ? 'light' : 'dark'} />
      {session ? (
        <RootStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.navy },
            headerTintColor: colors.onNavy,
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <RootStack.Screen
            name="Tabs"
            component={AppTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
            options={{ title: 'Session Details' }}
          />
          <RootStack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{
              presentation: 'modal',
              title: 'Book Session',
            }}
          />
        </RootStack.Navigator>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
