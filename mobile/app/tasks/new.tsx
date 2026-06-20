import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, ScrollView, ActivityIndicator, 
  Alert, KeyboardAvoidingView, Platform, SafeAreaView 
} from 'react-native';
import { 
  ChevronRight, Send, User, Calendar, 
  AlertCircle, CheckCircle2, Clock
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import api from '../../src/services/api';
import PageHeader from '../../src/components/PageHeader';
import TaskService from '../../src/services/task.service';

export default function NewTaskScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [assigneeId, setAssigneeId] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/users');
        setUsers(data);
      } catch (err) {
        console.error('Fetch users error', err);
      }
    };
    fetchUsers();
  }, []);

  const handleCreateTask = async () => {
    if (!title) {
      Alert.alert('تنبيه', 'يرجى إدخال عنوان المهمة');
      return;
    }

    setLoading(true);
    try {
      await api.post('/tasks', {
        title,
        description,
        priority,
        assigneeId: assigneeId || undefined,
        status: 'TODO'
      });
      Alert.alert('نجاح', 'تم إنشاء المهمة بنجاح');
      router.back();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'فشل إنشاء المهمة';
      Alert.alert('خطأ', msg);
    } finally {
      setLoading(false);
    }
  };

  const priorities = [
    { label: 'عاجل', value: 'URGENT', color: '#ef4444' },
    { label: 'عالي', value: 'HIGH', color: '#f59e0b' },
    { label: 'عادي', value: 'NORMAL', color: '#6366f1' },
    { label: 'منخفض', value: 'LOW', color: '#94a3b8' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader 
        title="مهمة جديدة"
        subtitle="إضافة مهمة جديدة لفريق العمل"
        showBack
        onBack={() => router.back()}
      >
        <TouchableOpacity 
          onPress={handleCreateTask} 
          disabled={loading}
          style={[styles.saveButton, loading && { opacity: 0.6 }]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Send size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </PageHeader>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>عنوان المهمة</Text>
            <TextInput
              style={styles.input}
              placeholder="ما الذي يجب إنجازه؟"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>الوصف (اختياري)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="تفاصيل إضافية عن المهمة..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>الأولوية</Text>
            <View style={styles.priorityRow}>
              {priorities.map((p) => (
                <TouchableOpacity 
                  key={p.value}
                  onPress={() => setPriority(p.value)}
                  style={[
                    styles.priorityPill,
                    priority === p.value && { backgroundColor: p.color, borderColor: p.color }
                  ]}
                >
                  <Text style={[styles.priorityText, priority === p.value && { color: '#fff' }]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>المسؤول عن المهمة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.userList}>
              {users.map((u) => (
                <TouchableOpacity 
                  key={u.id}
                  onPress={() => setAssigneeId(u.id === assigneeId ? '' : u.id)}
                  style={[
                    styles.userCard,
                    assigneeId === u.id && { borderColor: colors.primary, backgroundColor: colors.primary + '10' }
                  ]}
                >
                  <View style={styles.userAvatar}>
                    <User size={16} color={assigneeId === u.id ? colors.primary : colors.textMuted} />
                  </View>
                  <Text style={[styles.userName, assigneeId === u.id && { color: colors.primary }]}>{u.fullName}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: typography.primary.bold,
    color: colors.text,
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
    color: colors.text,
    fontSize: 16,
    fontFamily: typography.primary.medium,
    textAlign: 'right',
  },
  textArea: {
    height: 120,
  },
  priorityRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    flexWrap: 'wrap',
  },
  priorityPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  priorityText: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: typography.primary.bold,
  },
  userList: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  userCard: {
    width: 100,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    gap: 8,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 10,
    color: colors.textMuted,
    fontFamily: typography.primary.medium,
    textAlign: 'center',
  },
});
