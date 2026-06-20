import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TouchableOpacity, ActivityIndicator, 
  SafeAreaView, Alert, Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { 
  ChevronRight, Clock, User, AlertCircle, 
  CheckCircle2, MessageSquare, Sparkles, 
  ListTodo, History 
} from 'lucide-react-native';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import api from '../../src/services/api';
import TaskService from '../../src/services/task.service';
import { Task, TaskStatus } from '../../src/types/task';
import { format } from 'date-fns';

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams() as { id: string };
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [sumLoading, setSumLoading] = useState(false);
  const [summary, setSummary] = useState<string>('');

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const data = await TaskService.getTaskById(id);
        setTask(data);
      } catch (err) {
        console.error('Fetch task detail error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  const handleSummarize = async () => {
    if (!task?.activities || task.activities.length === 0) {
      Alert.alert('تنبيه', 'لا يوجد سجل أنشطة لتلخيصه');
      return;
    }

    setSumLoading(true);
    try {
      const res = await api.post('/articles/ai/summarize-activity', { 
        activities: task.activities 
      });
      setSummary(res.data);
    } catch (err) {
      console.error('Summarize error', err);
      Alert.alert('خطأ', 'فشل تلخيص الأنشطة');
    } finally {
      setSumLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: TaskStatus) => {
    try {
      await TaskService.updateTaskStatus(id, newStatus);
      const updated = await TaskService.getTaskById(id);
      setTask(updated);
    } catch (err) {
      Alert.alert('خطأ', 'فشل تحديث الحالة');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!task) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronRight size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل المهمة</Text>
        <div style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.priorityRow}>
             <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority) }]}>
               <Text style={styles.priorityText}>{task.priority}</Text>
             </View>
             <Text style={styles.statusText}>{task.status}</Text>
          </View>
          
          <Text style={styles.title}>{task.title}</Text>
          <Text style={styles.description}>{task.description || 'لا يوجد وصف لهذه المهمة'}</Text>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <User size={16} color={colors.textMuted} />
              <View>
                <Text style={styles.metaLabel}>المسؤول</Text>
                <Text style={styles.metaValue}>{task.assignee?.fullName || 'غير مسند'}</Text>
              </View>
            </View>
            <View style={styles.metaItem}>
              <Clock size={16} color={colors.textMuted} />
              <View>
                <Text style={styles.metaLabel}>تاريخ الاستحقاق</Text>
                <Text style={styles.metaValue}>
                  {task.dueDate ? format(new Date(task.dueDate), 'yyyy/MM/dd') : 'غير محدد'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sparkles size={18} color={colors.primary} />
            <Text style={styles.sectionTitle}>التلخيص الذكي للنشاط</Text>
            <TouchableOpacity 
              style={styles.aiButton} 
              onPress={handleSummarize}
              disabled={sumLoading}
            >
              {sumLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.aiButtonText}>تلخيص</Text>
              )}
            </TouchableOpacity>
          </View>
          
          <View style={styles.summaryContainer}>
            {summary ? (
              <Text style={styles.summaryText}>{summary}</Text>
            ) : (
              <Text style={styles.summaryPlaceholder}>اضغط على تلخيص للحصول على موجز ذكي للتحركات الأخيرة في هذه المهمة.</Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <History size={18} color={colors.primary} />
            <Text style={styles.sectionTitle}>سجل الأنشطة</Text>
          </View>
          
          {task.activities && task.activities.length > 0 ? (
            task.activities.map((act, i) => (
              <View key={act.id} style={styles.activityItem}>
                <View style={styles.activityDot} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>
                    <Text style={{ fontWeight: 'bold' }}>{act.user?.fullName}</Text> {act.action}
                  </Text>
                  <Text style={styles.activityTime}>{format(new Date(act.createdAt), 'HH:mm - yyyy/MM/dd')}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>لا توجد أنشطة مسجلة بعد</Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.statusButton, task.status === TaskStatus.DONE && styles.statusButtonActive]}
          onPress={() => handleStatusUpdate(task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE)}
        >
          <CheckCircle2 size={20} color={task.status === TaskStatus.DONE ? '#fff' : colors.primary} />
          <Text style={[styles.statusButtonText, task.status === TaskStatus.DONE && { color: '#fff' }]}>
            {task.status === TaskStatus.DONE ? 'تم الإنجاز' : 'إكمال المهمة'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT': return '#ef4444';
    case 'HIGH': return '#f59e0b';
    case 'NORMAL': return '#6366f1';
    default: return '#94a3b8';
  }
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
    padding: 20,
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: typography.primary.bold,
    color: colors.text,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  priorityRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusText: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: typography.secondary.bold,
  },
  title: {
    fontSize: 22,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'right',
    lineHeight: 22,
    marginBottom: 24,
  },
  metaGrid: {
    flexDirection: 'row-reverse',
    gap: 32,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 20,
  },
  metaItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  metaLabel: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'right',
  },
  metaValue: {
    fontSize: 13,
    color: colors.text,
    fontFamily: typography.primary.bold,
    textAlign: 'right',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  aiButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  summaryContainer: {
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  summaryText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
    textAlign: 'right',
  },
  summaryPlaceholder: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  activityItem: {
    flexDirection: 'row-reverse',
    gap: 16,
    marginBottom: 20,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'right',
  },
  activityTime: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusButton: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  statusButtonActive: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  statusButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 14,
  },
});
