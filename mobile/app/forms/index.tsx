import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import api from '../../src/services/api';
import PageHeader from '../../src/components/PageHeader';
import { ClipboardList, ChevronRight, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const FormsScreen = () => {
  const router = useRouter();
  const [forms, setForms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchForms = async () => {
    try {
      const { data } = await api.get('/forms');
      setForms(data);
    } catch (err) {
      console.error('Failed to fetch forms', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchForms();
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push({
        pathname: `/forms/${item.id}`,
        params: { formTitle: item.title }
      })}
    >
      <View style={styles.cardIcon}>
        <ClipboardList size={24} color={colors.primary} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSubtitle} numberOfLines={1}>{item.description || 'No description'}</Text>
        <div className="flex-row items-center gap-1.5 mt-2">
          <FileText size={14} color={colors.textMuted} />
          <Text style={styles.entriesText}>{item.submissionsCount || 0} Entries</Text>
        </div>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader 
        title="إدارة النماذج" 
        subtitle="إدارة النماذج المخصصة الخاصة بك"
        showBack
        onBack={() => router.back()}
      />
      
      <FlatList
        data={forms}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <ClipboardList size={48} color={colors.textMuted} style={{ opacity: 0.3, marginBottom: 16 }} />
            <Text style={styles.emptyText}>لم يتم العثور على نماذج</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
    marginBottom: 4,
    textAlign: 'right',
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 8,
    textAlign: 'right',
  },
  entriesText: {
    fontSize: 11,
    fontFamily: typography.primary.bold,
    color: colors.textMuted,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  empty: {
    marginTop: 100,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: typography.primary.medium,
  },
});

export default FormsScreen;
