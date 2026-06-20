import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ArticleDetail from '../screens/ArticleDetail';
import ArticleEditorScreen from '../screens/ArticleEditorScreen';
import SiteSettingsScreen from '../screens/SiteSettingsScreen';
import SystemSettingsScreen from '../screens/SystemSettingsScreen';
import FormsScreen from '../screens/FormsScreen';
import FormEntriesScreen from '../screens/FormEntriesScreen';
import TasksScreen from '../screens/TasksScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import SiteSelectorScreen from '../screens/SiteSelectorScreen';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '../theme/colors';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="ArticleDetail" component={ArticleDetail} />
          <Stack.Screen name="ArticleEditor" component={ArticleEditorScreen} />
          <Stack.Screen name="SiteSettings" component={SiteSettingsScreen} />
          <Stack.Screen name="SystemSettings" component={SystemSettingsScreen} />
          <Stack.Screen name="Forms" component={FormsScreen} />
          <Stack.Screen name="FormEntries" component={FormEntriesScreen} />
          <Stack.Screen name="Tasks" component={TasksScreen} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen 
            name="SiteSelector" 
            component={SiteSelectorScreen} 
            options={{ presentation: 'modal' }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
