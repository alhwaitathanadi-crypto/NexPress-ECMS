import React, { useEffect, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { I18nManager, View } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
  Tajawal_900Black
} from '@expo-google-fonts/tajawal';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Regular,
  Inter_700Bold
} from '@expo-google-fonts/inter';
import * as Notifications from 'expo-notifications';
import { registerForPushNotificationsAsync, updatePushTokenOnBackend } from './src/services/notifications';
// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Ensure RTL is supported for Arabic
I18nManager.allowRTL(true);
// In a real app, you would check the user's language and forceRTL if necessary
// but allowRTL is a good baseline for Expo to respect system settings.

export default function App() {
  const [fontsLoaded] = useFonts({
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Tajawal_900Black,
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) updatePushTokenOnBackend(token);
    });

    const notificationListener = Notifications.addNotificationReceivedListener((notification: any) => {
      console.log('Notification received:', notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener((response: any) => {
      console.log('Notification clicked:', response);
      // Handle navigation here if needed
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemeWrapper />
      </AuthProvider>
    </ThemeProvider>
  );
}

function ThemeWrapper() {
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <AppNavigator />
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}
