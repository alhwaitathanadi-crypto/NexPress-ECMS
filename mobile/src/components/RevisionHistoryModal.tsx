import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  TouchableOpacity, Modal, ActivityIndicator, 
  SafeAreaView, Alert
} from 'react-native';
import { X, History, RotateCcw, User, Clock } from 'lucide-react-native';
import { colors } from '../theme/colors';
import api from '../services/api';

import { Article } from '../types/api-types';

interface Revision {
  id: string;
  title: string;
  createdAt: string;
  author: {
    fullName: string;
  };
}

interface Props {
  visible: boolean;
  onClose: () => void;
  articleId: string;
  onRestore: (revision: Article) => void;
}

const RevisionHistoryModal = ({ visible, onClose, articleId, onRestore }: Props) => {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRevisions = async () => {
    if (!articleId) return;
    setLoading(true);
    try {
      const res = await api.get(`/articles/${articleId}/revisions`);
      setRevisions(res.data);
    } catch (err) {
      console.error('Fetch revisions error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible && articleId) {
      fetchRevisions();
    }
  }, [visible, articleId]);

  const handleRestore = async (revId: string) => {
    Alert.alert(
      'تأكيد استعادة النسخة',
      'هل أنت متأكد من استعادة هذه النسخة؟ سيتم استبدال المحتوى الحالي بالمحتوى القديم.',
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'استعادة', 
          onPress: async () => {
            try {
              const res = await api.post(`/articles/${articleId}/restore/${revId}`);
              onRestore(res.data);
              onClose();
            } catch (err) {
              Alert.alert('خطأ', 'فشل استعادة النسخة');
            }
          }
        }
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <History size={20} color={colors.primary} />
            <Text style={styles.title}>سجل التعديلات</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={revisions}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.revisionCard}>
                <View style={styles.revisionInfo}>
                  <Text style={styles.revisionTitle} numberOfLines={1}>{item.title}</Text>
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <User size={12} color={colors.textMuted} />
                      <Text style={styles.metaText}>{item.author?.fullName}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Clock size={12} color={colors.textMuted} />
                      <Text style={styles.metaText}>
                        {new Date(item.createdAt).toLocaleString('ar-EG')}
                      </Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.restoreButton}
                  onPress={() => handleRestore(item.id)}
                >
                  <RotateCcw size={18} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.emptyText}>لا توجد نسخ سابقة لهذا المقال</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 8,
  },
  list: {
    padding: 20,
    gap: 16,
  },
  revisionCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  revisionInfo: {
    flex: 1,
    gap: 8,
  },
  revisionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'right',
  },
  metaRow: {
    flexDirection: 'row-reverse',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  restoreButton: {
    padding: 10,
    backgroundColor: colors.primary + '10',
    borderRadius: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

export default RevisionHistoryModal;
