import React from 'react';
import { ActivityIndicator, View, Text, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider, useStore } from './src/store';
import { colors } from './src/theme';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { JobsScreen } from './src/screens/JobsScreen';
import { CustomersScreen } from './src/screens/CustomersScreen';
import { JobFormScreen } from './src/screens/JobFormScreen';
import { CustomerFormScreen } from './src/screens/CustomerFormScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Simple emoji tab icons keep us free of an icon-font native dependency while
// still reading clearly in the field.
const tabIcon = (emoji: string) => ({ color }: { color: string }) =>
  <Text style={{ fontSize: 20, opacity: color === colors.primary ? 1 : 0.5 }}>{emoji}</Text>;

const Tabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
    }}
  >
    <Tab.Screen name="Home" component={DashboardScreen} options={{ tabBarIcon: tabIcon('🏠') }} />
    <Tab.Screen name="Schedule" component={ScheduleScreen} options={{ tabBarIcon: tabIcon('🗓️') }} />
    <Tab.Screen name="Jobs" component={JobsScreen} options={{ tabBarIcon: tabIcon('🧽') }} />
    <Tab.Screen name="Customers" component={CustomersScreen} options={{ tabBarIcon: tabIcon('👥') }} />
  </Tab.Navigator>
);

const Root = () => {
  const { ready } = useStore();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, presentation: 'modal' }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="JobForm" component={JobFormScreen} />
        <Stack.Screen name="CustomerForm" component={CustomerFormScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
