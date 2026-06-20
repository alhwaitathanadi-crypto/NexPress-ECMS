import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity
} from 'react-native';
import { colors } from '../theme/colors';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { User, Calendar, ChevronDown, ChevronUp } from 'lucide-react-native';

interface FormEntry {
  id: string;
  data: Record<string, any>;
  metadata?: {
    ip?: string;
    userAgent?: string;
  };
  createdAt: string;
}

const FormEntriesScreen = ({ route }: { route: any }) => {
  const { formId, formTitle } = route.params as { formId: string; formTitle: string };
  const [entries, setEntries] = useState<FormEntry[]>([]);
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
    fetchEntries();
  }, [formId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const renderItem = ({ item }: { item: FormEntry }) => {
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
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.entryTitle}>{item.data.name || item.data.email || `Entry #${item.id.substr(0, 8)}`}</Text>
            <Text style={styles.entryDate}>{new Date(item.createdAt).toLocaleString()}</Text>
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
            <Text style={styles.metaLabel}>System Metadata</Text>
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
    <View style={styles.container}>
      <PageHeader title={formTitle} subtitle="Form Submissions" />
      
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
            <Text style={styles.emptyText}>No entries yet</Text>
          </View>
        }
      />
    </View>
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
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  entryHeader: {
    flexDirection: 'row',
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
    fontWeight: 'bold',
    color: colors.text,
  },
  entryDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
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
    fontWeight: 'bold',
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: colors.text,
  },
  metaDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 12,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.3)',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.3)',
    fontFamily: 'Courier',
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
  },
});

export default FormEntriesScreen;
