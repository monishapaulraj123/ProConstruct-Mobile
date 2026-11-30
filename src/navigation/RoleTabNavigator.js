import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows, typography } from '../theme';
import { useAuth } from '../context/AuthContext';
import { ROLE_TAB_CONFIG } from './roleNavConfig';

const Tab = createBottomTabNavigator();

export default function RoleTabNavigator() {
  const { role } = useAuth();
  const insets = useSafeAreaInsets();
  const tabs = role ? ROLE_TAB_CONFIG[role] : null;

  if (!tabs || tabs.length === 0) {
    return null;
  }

  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 8 : 10
  );

  return (
    <Tab.Navigator
      key={role}
      screenOptions={({ route }) => {
        const tabSpec = tabs.find((t) => t.name === route.name);
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontSize: typography.sizes.xs,
            fontWeight: typography.weights.semibold,
            marginTop: -2,
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 58 + bottomPadding,
            paddingTop: 6,
            paddingBottom: bottomPadding,
            ...shadows.tabBar,
          },
          tabBarIcon: ({ focused, color }) => {
            const iconName = focused
              ? tabSpec?.activeIcon || 'ellipse'
              : tabSpec?.icon || 'ellipse-outline';
            return <Ionicons name={iconName} size={22} color={color} />;
          },
        };
      }}
    >
      {tabs.map((tab) => (
        <Tab.Screen
          key={`${role}-${tab.name}`}
          name={tab.name}
          component={tab.component}
          initialParams={tab.initialParams}
          options={{ tabBarLabel: tab.label }}
        />
      ))}
    </Tab.Navigator>
  );
}
