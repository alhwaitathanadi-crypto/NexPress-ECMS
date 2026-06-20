import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { colors } from '../theme/colors';
import { Bell, ChevronLeft, Inbox, Circle } from 'lucide-react-native';
import api from '../services/api';
import { format } from 'date-fns';

interface Notification {
  id: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  relatedArticleId?: string;
}

export default function NotificationsScreen({ navigation }: any) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity 
      style={[
        styles.notificationItem, 
        { backgroundColor: isDark ? '#1a1f2e' : '#fff' },
        !item.read && { borderLeftWidth: 4, borderLeftColor: colors.primary }
      ]}
      onPress={() => {
        markAsRead(item.id);
        if (item.relatedArticleId) {
          navigation.navigate('ArticleDetail', { id: item.relatedArticleId });
        }
      }}
    >
      <View style={styles.iconContainer}>
        <Bell size={20} color={item.read ? colors.textMuted : colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.message, { color: isDark ? '#fff' : '#000' }, !item.read && styles.unreadText]}>
          {item.message}
        </Text>
        <Text style={styles.date}>
          {format(new Date(item.createdAt), 'MMM d, h:mm a')}
        </Text>
      </View>
      {!item.read && <Circle size={8} color={colors.primary} fill={colors.primary} />}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.background : '#f8f9fa' }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.center}>
          <Inbox size={48} color={colors.textMuted} opacity={0.3} />
          <Text style={styles.emptyText}>No notifications yet</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backButton: { padding: 8 },
  title: { fontSize: 18, fontWeight: 'bold' },
  list: { padding: 16 },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: { flex: 1 },
  message: { fontSize: 14, lineHeight: 20 },
  unreadText: { fontWeight: 'bold' },
  date: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyText: { color: colors.textMuted, fontSize: 16 },
});
