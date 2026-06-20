import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, RefreshControl, SafeAreaView
} from 'react-native';
import { Search, LogOut, User as UserIcon, Bell, Plus, Settings as SettingsIcon, Shield, Globe } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import CategoryPill from '../components/CategoryPill';
import TrendingNow from '../components/TrendingNow';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Platform, Image } from 'react-native';
import TaskService from '../services/task.service';
import { Task } from '../types/task';
import { format } from 'date-fns';
import { CheckCircle2, Clock as ClockIcon, ArrowRight } from 'lucide-react-native';
import { Article, Category } from '../types/api-types';

const HomeScreen = () => {
  const { user, signOut, activeSiteId } = useAuth();
  const navigation = useNavigation<StackNavigationProp<any>>();
  const [activeSite, setActiveSite] = useState<any>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<(Category | { id: string; name: string })[]>([{ id: 'all', name: 'الكل' }]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // Clear search when coming back to home
      setSearch('');
    }, [])
  );

  const fetchData = useCallback(async () => {
    try {
      const [artRes, catRes, trendRes, taskData] = await Promise.all([
        api.get('/articles', { 
          params: { 
            // Show all articles for monitoring, status badges will distinguish them
            categoryId: selectedCategory === 'all' ? undefined : selectedCategory,
            search: search || undefined
          } 
        }),
        api.get('/categories'),
        api.get('/recommendations/trending', { params: { limit: 5 } }),
        TaskService.getMyTasks(5)
      ]);
      
      setArticles(artRes.data.items || artRes.data);
      setCategories([{ id: 'all', name: 'الكل' }, ...catRes.data]);
      setTrendingArticles(trendRes.data);
      setTasks(taskData);

      // Fetch active site details
      if (activeSiteId) {
        const siteRes = await api.get(`/sites/${activeSiteId}`);
        setActiveSite(siteRes.data);
      }
    } catch (error) {
      console.error('Fetch error', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <TouchableOpacity style={styles.avatar}>
            <UserIcon size={20} color={colors.primary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.greeting}>مرحباً، {user?.fullName || 'مستخدم'}</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            onPress={() => (navigation as any).navigate('SiteSelector')} 
            style={[styles.iconButton, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.primary }}>{activeSite?.name || 'اختر موقع'}</Text>
              <Globe size={16} color={colors.primary} />
            </View>
          </TouchableOpacity>
          {user?.role === 'ADMIN' && (
            <TouchableOpacity onPress={() => (navigation as any).navigate('SystemSettings')} style={[styles.iconButton, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}>
              <Shield size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => (navigation as any).navigate('SiteSettings')} style={styles.iconButton}>
            <SettingsIcon size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color={colors.textMuted} />
          <TextInput
            placeholder="ابحث عن الأخبار..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        >
          {categories.map((cat) => (
            <CategoryPill
              key={cat.id}
              name={cat.name}
              selected={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {!loading && selectedCategory === 'all' && !search && (
        <TrendingNow />
      )}

      {!loading && tasks.length > 0 && selectedCategory === 'all' && !search && (
        <View style={styles.tasksSection}>
          <View style={styles.sectionHeader}>
            <TouchableOpacity onPress={() => (navigation as any).navigate('Tasks')} style={styles.viewAllBtn}>
              <Text style={styles.viewAllText}>عرض الكل</Text>
              <ArrowRight size={14} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>مهامي القادمة</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tasksList}>
            {tasks.map((task) => (
              <TouchableOpacity 
                key={task.id} 
                style={styles.taskCard}
                onPress={() => (navigation as any).navigate('Tasks', { taskId: task.id })}
              >
                <View style={styles.taskHeader}>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority) }]}>
                    <Text style={styles.priorityText}>{task.priority}</Text>
                  </View>
                  <CheckCircle2 size={16} color={task.status === 'DONE' ? colors.success : colors.textMuted} />
                </View>
                <Text style={styles.taskTitle} numberOfLines={2}>{task.title}</Text>
                <View style={styles.taskFooter}>
                  <ClockIcon size={12} color={colors.textMuted} />
                  <Text style={styles.taskDate}>
                    {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'بدون موعد'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NewsCard 
              article={item} 
              onPress={() => navigation.navigate('ArticleDetail', { id: item.id })} 
            />
          )}
          contentContainerStyle={styles.articlesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>لا توجد مقالات حالياً</Text>
            </View>
          }
        />
      )}

      {user?.role === 'ADMIN' || user?.role === 'EDITOR' ? (
        <TouchableOpacity 
          style={styles.fab} 
          onPress={() => (navigation as any).navigate('ArticleEditor')}
          activeOpacity={0.8}
        >
          <Plus size={32} color="#fff" />
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  greeting: {
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  date: {
    fontSize: 11,
    fontFamily: typography.secondary.regular,
    color: colors.textMuted,
    textAlign: 'right',
  },
  headerActions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    height: 54,
    backgroundColor: colors.surface,
    borderRadius: 20,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontFamily: typography.primary.medium,
    textAlign: 'right',
    marginRight: 12,
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesList: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
  },
  articlesList: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: typography.primary.medium,
  },
  trendingSection: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.primary.bold,
    color: colors.text,
    marginBottom: 12,
    textAlign: 'right',
  },
  trendingList: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  trendingCard: {
    width: 200,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 24,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trendingRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    fontSize: 10,
    fontFamily: typography.secondary.bold,
    color: colors.primary,
  },
  trendingTitle: {
    fontSize: 12,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  trendingViews: {
    fontSize: 10,
    fontFamily: typography.secondary.regular,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  tasksSection: {
    marginBottom: 24,
    paddingHorizontal: 0,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  viewAllBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 12,
    fontFamily: typography.primary.bold,
    color: colors.primary,
  },
  tasksList: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    gap: 12,
  },
  taskCard: {
    width: 160,
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 9,
    fontFamily: typography.secondary.bold,
    color: '#fff',
  },
  taskTitle: {
    fontSize: 13,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
    height: 36,
  },
  taskFooter: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  taskDate: {
    fontSize: 10,
    fontFamily: typography.secondary.regular,
    color: colors.textMuted,
  },
});

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT': return '#ef4444';
    case 'HIGH': return '#f59e0b';
    case 'NORMAL': return '#6366f1';
    default: return '#94a3b8';
  }
};

export default HomeScreen;
