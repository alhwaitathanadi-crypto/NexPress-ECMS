import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  Platform
} from 'react-native';
import { colors } from '../../src/theme/colors';
import api from '../../src/services/api';
import PageHeader from '../../src/components/PageHeader';
import { User, Calendar, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { typography } from '../../src/theme/typography';

export default function FormEntriesScreen() {
  const router = useRouter();
  const { formId, formTitle } = useLocalSearchParams() as { formId: string, formTitle: string };
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchEntries = async () => {
    try {
      const { data } = await api.get(`/forms/${formId}/submissions`);
      setEntries(data);
    } catch (err) {
      console.error('Failed to fetch entries', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (formId) fetchEntries();
  }, [formId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedId === item.id;
    return (
      <View style={styles.entryCard}>
        <TouchableOpacity 
          style={styles.entryHeader}
          onPress={() => setExpandedId(isExpanded ? null : item.id)}
        >
          <View style={styles.userIcon}>
            <User size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.entryTitle}>{item.data.name || item.data.email || `مشترك #${item.id.substr(0, 8)}`}</Text>
            <Text style={styles.entryDate}>{new Date(item.createdAt).toLocaleString('ar-EG')}</Text>
          </View>
          {isExpanded ? <ChevronUp size={20} color={colors.textMuted} /> : <ChevronDown size={20} color={colors.textMuted} />}
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.entryDetails}>
            {Object.entries(item.data).map(([key, value]: [string, any]) => (
              <View key={key} style={styles.detailItem}>
                <Text style={styles.detailLabel}>{key}</Text>
                <Text style={styles.detailValue}>{String(value)}</Text>
              </View>
            ))}
            <View style={styles.metaDivider} />
            <Text style={styles.metaLabel}>بيانات النظام</Text>
            <Text style={styles.metaValue}>IP: {item.metadata?.ip || 'N/A'}</Text>
          </View>
        )}
      </View>
    );
  };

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
        title={formTitle || 'مدخلات النموذج'} 
        subtitle="طلبات واشتراكات المستخدمين" 
        showBack
        onBack={() => router.back()}
      />
      
      <FlatList
        data={entries}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Calendar size={48} color={colors.textMuted} style={{ opacity: 0.3, marginBottom: 16 }} />
            <Text style={styles.emptyText}>لا توجد مدخلات بعد</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: 20,
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  entryHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
  },
  userIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryTitle: {
    fontSize: 14,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  entryDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'right',
  },
  entryDetails: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  detailItem: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 10,
    fontFamily: typography.primary.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 4,
    textAlign: 'right',
  },
  detailValue: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'right',
  },
  metaDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 12,
  },
  metaLabel: {
    fontSize: 10,
    fontFamily: typography.primary.bold,
    color: 'rgba(255, 255, 255, 0.3)',
    textTransform: 'uppercase',
    marginBottom: 4,
    textAlign: 'right',
  },
  metaValue: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.3)',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'right',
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
