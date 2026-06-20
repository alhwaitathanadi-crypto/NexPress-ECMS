import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  ActivityIndicator, RefreshControl, SafeAreaView, TextInput
} from 'react-native';
import { Search, FileText } from 'lucide-react-native';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import api from '../../src/services/api';
import NewsCard from '../../src/components/NewsCard';
import CategoryPill from '../../src/components/CategoryPill';
import { useRouter } from 'expo-router';

export default function ArticlesTab() {
  const router = useRouter();
  const [articles, setArticles] = useState<any[]>([]);
  const [categories, setCategories] = useState([{ id: 'all', name: 'الكل' }]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [artRes, catRes] = await Promise.all([
        api.get('/articles', { 
          params: { 
            categoryId: selectedCategory === 'all' ? undefined : selectedCategory,
            search: search || undefined
          } 
        }),
        api.get('/categories'),
      ]);
      
      setArticles(artRes.data.items || artRes.data);
      setCategories([{ id: 'all', name: 'الكل' }, ...catRes.data]);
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
        <Text style={styles.title}>المقالات</Text>
        <View style={styles.searchBar}>
          <Search size={20} color={colors.textMuted} />
          <TextInput
            placeholder="ابحث عن المقالات..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CategoryPill
              name={item.name}
              selected={selectedCategory === item.id}
              onPress={() => setSelectedCategory(item.id)}
            />
          )}
          contentContainerStyle={styles.categoriesList}
          style={{ maxHeight: 50 }}
        />
      </View>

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
              onPress={() => router.push(`/articles/${item.id}`)} 
            />
          )}
          contentContainerStyle={styles.articlesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>لا توجد مقالات تطابق هذا البحث</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 16,
  },
  searchBar: {
    height: 50,
    backgroundColor: colors.surface,
    borderRadius: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontFamily: typography.primary.medium,
    textAlign: 'right',
    marginRight: 10,
  },
  categoriesContainer: {
    marginBottom: 10,
  },
  categoriesList: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
  },
  articlesList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: typography.primary.medium,
  },
});
