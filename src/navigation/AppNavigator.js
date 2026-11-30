import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';

import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RestrictedAccessScreen from '../screens/auth/RestrictedAccessScreen';
import RoleTabNavigator from './RoleTabNavigator';
import ProjectDetailScreen from '../screens/projects/ProjectDetailScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isInitializing, isAuthenticated, isRoleSupported } = useAuth();

  if (isInitializing) {
    return <SplashScreen statusText="Verifying your session..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : !isRoleSupported ? (
          <Stack.Screen
            name="RestrictedAccess"
            component={RestrictedAccessScreen}
          />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={RoleTabNavigator} />
            <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
