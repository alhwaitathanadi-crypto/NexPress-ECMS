import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { User, LogOut, Settings, Bell, Shield, ArrowLeft } from 'lucide-react-native';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useAuth } from '../../src/context/AuthContext';
import { useRouter } from 'expo-router';

export default function ProfileTab() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const menuItems = [
    { id: 'settings', title: 'إعدادات الموقع', icon: Settings, onPress: () => router.push('/settings/site') },
    { id: 'notifications', title: 'التنبيهات', icon: Bell, onPress: () => {} },
  ];

  if (user?.role === 'ADMIN') {
    menuItems.push({ id: 'system', title: 'إعدادات النظام', icon: Shield, onPress: () => router.push('/settings/system') });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <User size={40} color={colors.primary} />
          </View>
          <Text style={styles.name}>{user?.fullName}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role}</Text>
          </View>
        </View>

        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity key={item.id} style={styles.menuItem} onPress={item.onPress}>
              <View style={styles.menuIcon}>
                <item.icon size={20} color={colors.text} />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <ArrowLeft size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={[styles.menuItem, styles.logoutBtn]} onPress={signOut}>
            <View style={[styles.menuIcon, styles.logoutIcon]}>
              <LogOut size={20} color={colors.error} />
            </View>
            <Text style={[styles.menuTitle, styles.logoutText]}>تسجيل الخروج</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginVertical: 30,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontFamily: typography.primary.bold,
    color: colors.text,
    marginBottom: 4,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleText: {
    fontSize: 12,
    fontFamily: typography.secondary.bold,
    color: colors.primary,
  },
  menu: {
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: typography.primary.medium,
    color: colors.text,
    textAlign: 'right',
  },
  logoutBtn: {
    marginTop: 20,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutIcon: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutText: {
    color: colors.error,
  },
});
