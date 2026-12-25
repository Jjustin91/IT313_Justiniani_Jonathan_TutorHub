import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import type { AppTabParamList } from '@/navigation/types';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';

const Tab = createBottomTabNavigator<AppTabParamList>();

export function AppTabs() {
  const { colors } = useTheme();
  const { data: bookings = [] } = useBookings();
  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: colors.navy,
        },
        headerTintColor: colors.onNavy,
        headerTitleStyle: {
          fontWeight: '700',
        },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'people-outline';

          if (route.name === 'Sessions') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'MyBookings') {
            iconName = focused
              ? 'checkmark-circle'
              : 'checkmark-circle-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          title: 'TutorHub',
          tabBarLabel: 'Sessions',
        }}
      />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarLabel: 'My Bookings',
          tabBarBadge: bookingCount > 0 ? bookingCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.badgeRed,
            color: '#FFFFFF',
          },
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}
