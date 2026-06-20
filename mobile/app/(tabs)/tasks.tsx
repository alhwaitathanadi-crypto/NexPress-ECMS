import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  TouchableOpacity, ActivityIndicator, 
  RefreshControl, SafeAreaView, Platform
} from 'react-native';
import { ChevronRight, Filter, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import TaskService from '../../src/services/task.service';
import { Task, TaskStatus } from '../../src/types/task';
import { format } from 'date-fns';

const TasksScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const fetchTasks = useCallback(async () => {
    try {
      const data = await TaskService.getAllTasks();
      setTasks(data);
    } catch (error) {
      console.error('Fetch tasks error', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTasks();
  };

  const filteredTasks = selectedStatus === 'ALL' 
    ? tasks 
    : tasks.filter(t => t.status === selectedStatus);

  const renderTaskItem = ({ item }: { item: Task }) => (
    <TouchableOpacity 
      style={styles.taskCard} 
      activeOpacity={0.7}
      onPress={() => router.push(`/tasks/${item.id}`)}
    >
      <View style={styles.taskMain}>
        <View style={styles.statusCol}>
          <TouchableOpacity 
            onPress={async () => {
              const newStatus = item.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
              await TaskService.updateTaskStatus(item.id, newStatus);
              fetchTasks();
            }}
          >
            <CheckCircle2 
              size={24} 
              color={item.status === TaskStatus.DONE ? colors.success : colors.border} 
              fill={item.status === TaskStatus.DONE ? colors.success + '20' : 'transparent'}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.contentCol}>
          <Text style={[
            styles.taskTitle,
            item.status === TaskStatus.DONE && styles.completedText
          ]}>
            {item.title}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Clock size={12} color={colors.textMuted} />
              <Text style={styles.metaText}>
                {item.dueDate ? format(new Date(item.dueDate), 'MMM d, yyyy') : 'بدون موعد'}
              </Text>
            </View>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
              <Text style={styles.priorityText}>{item.priority}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronRight size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>مركز المهام</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Filter size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[
                styles.filterPill,
                selectedStatus === item && styles.filterPillActive
              ]}
              onPress={() => setSelectedStatus(item)}
            >
              <Text style={[
                styles.filterText,
                selectedStatus === item && styles.filterTextActive
              ]}>
                {item === 'ALL' ? 'الكل' : item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTaskItem}
          contentContainerStyle={styles.tasksList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AlertCircle size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>لا توجد مهام حالياً</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/tasks/new')}>
        <Plus size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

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
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: typography.primary.bold,
    color: colors.text,
  },
  iconButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterList: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    gap: 10,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontFamily: typography.primary.bold,
    color: colors.textMuted,
  },
  filterTextActive: {
    color: '#fff',
  },
  tasksList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  taskCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  taskMain: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 12,
  },
  statusCol: {
    paddingTop: 2,
  },
  contentCol: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 8,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontFamily: typography.secondary.regular,
    color: colors.textMuted,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 9,
    fontFamily: typography.secondary.bold,
    color: '#fff',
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    gap: 12,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: typography.primary.medium,
  },
});

export default TasksScreen;
