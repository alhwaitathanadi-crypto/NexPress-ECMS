import React, { useEffect, useState } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  TouchableOpacity, Share, ActivityIndicator, 
  Dimensions, useWindowDimensions 
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { ChevronRight, Share2, Calendar, User, Clock, Star, Lock, Edit3 } from 'lucide-react-native';
import RenderHtml, { MixedStyleDeclaration } from 'react-native-render-html';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import TaskService from '../services/task.service';
import { Task } from '../types/task';
import { CheckCircle2, ListTodo } from 'lucide-react-native';
import { Article } from '../types/api-types';

const ArticleDetail = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params as { id: string };
  const { width } = useWindowDimensions();
  
  const [article, setArticle] = useState<Article | null>(null);
  const [similarArticles, setSimilarArticles] = useState<Article[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const [artRes, simRes, taskRes] = await Promise.all([
          api.get(`/articles/${id}`),
          api.get(`/recommendations/similar/${id}`, { params: { limit: 4 } }),
          TaskService.getArticleTasks(id)
        ]);
        setArticle(artRes.data);
        setSimilarArticles(simRes.data);
        setTasks(taskRes);
        
        // Track view for recommendation engine
        api.post(`/articles/${id}/view`).catch(() => {});
      } catch (error) {
        console.error('Fetch article detail error', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  const handleShare = async () => {
    if (!article) return;
    try {
      await Share.share({
        message: `${article.title}\nاقرأ المزيد على AI News Dashboard`,
        url: `https://yourdomain.com/articles/${article.slug}`,
      });
    } catch (error) {
      console.error('Share error', error);
    }
  };

  if (loading || !article) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const imageUrl = article.featuredImage 
    ? (article.featuredImage.startsWith('http') 
        ? article.featuredImage 
        : `http://localhost:3000${article.featuredImage}`)
    : null;

  const htmlSource = {
    html: article.content || '<p></p>'
  };

  const tagsStyles: Record<string, MixedStyleDeclaration> = {
    p: {
      color: colors.text,
      fontSize: 16,
      lineHeight: 26,
      textAlign: 'right',
      fontFamily: typography.primary.medium,
      marginBottom: 16,
    },
    h1: { color: colors.primary, textAlign: 'right', fontFamily: typography.primary.bold },
    h2: { color: colors.primary, textAlign: 'right', fontFamily: typography.primary.bold },
    h3: { color: colors.primary, textAlign: 'right', fontFamily: typography.primary.bold },
    strong: { color: colors.primary, fontFamily: typography.primary.bold },
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusBar} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronRight size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('ArticleEditor', { id })} 
            style={styles.editButton}
          >
            <Edit3 size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Share2 size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {imageUrl && (
          <Image source={{ uri: imageUrl }} style={styles.featuredImage} />
        )}

        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: article.category?.color || colors.primary }]}>
            <Text style={styles.badgeText}>{article.category?.name || 'خبر'}</Text>
          </View>
          <Text style={styles.title}>{article.title}</Text>
          
          <View style={styles.authorRow}>
            <View style={styles.authorInfo}>
              <View style={styles.authorAvatar}>
                <User size={16} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.authorName}>{article.author?.fullName}</Text>
                <View style={styles.dateRow}>
                  <Calendar size={12} color={colors.textMuted} />
                  <Text style={styles.dateText}>
                    {new Date(article.createdAt).toLocaleDateString('en-GB')}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.body}>
          <RenderHtml
            contentWidth={width - 40}
            source={{ html: article.content }}
            tagsStyles={tagsStyles}
          />
        </View>

        {article.isLocked && (
          <View style={styles.paywallContainer}>
            <LinearGradient
              colors={['transparent', 'rgba(15, 23, 42, 0.9)', 'rgba(15, 23, 42, 1)']}
              style={styles.paywallGradient}
            />
            <View style={styles.paywallCard}>
              <View style={styles.paywallIconContainer}>
                <Star size={32} color="#fbbf24" fill="#fbbf24" />
              </View>
              <Text style={styles.paywallTitle}>اشترك لقراءة القصة كاملة</Text>
              <Text style={styles.paywallSubtitle}>
                هذا المقال مخصص للمشتركين فقط. اشترك الآن للوصول غير المحدود.
              </Text>
              <TouchableOpacity 
                style={styles.subscribeButton}
                onPress={() => (navigation as any).navigate('Pricing')}
              >
                <Text style={styles.subscribeButtonText}>عرض خطط الاشتراك</Text>
                <Star size={16} color="#000" fill="#000" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {!loading && tasks.length > 0 && (
          <View style={styles.tasksSection}>
            <View style={styles.sectionHeader}>
              <ListTodo size={20} color={colors.primary} />
              <Text style={styles.sectionTitle}>المهام المرتبطة</Text>
            </View>
            {tasks.map((task) => (
              <View key={task.id} style={styles.taskItem}>
                <TouchableOpacity 
                   onPress={async () => {
                     const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
                     await TaskService.updateTaskStatus(task.id, newStatus);
                     const updated = await TaskService.getArticleTasks(id);
                     setTasks(updated);
                   }}
                >
                  <CheckCircle2 
                    size={22} 
                    color={task.status === 'DONE' ? colors.success : colors.border} 
                  />
                </TouchableOpacity>
                <View style={styles.taskInfo}>
                  <Text style={[styles.taskText, task.status === 'DONE' && styles.completedText]}>
                    {task.title}
                  </Text>
                  <Text style={styles.taskMeta}>
                    {task.assignee?.fullName || 'غير مسند'} • {task.priority}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {!loading && similarArticles.length > 0 && (
          <View style={styles.similarSection}>
            <Text style={styles.similarTitle}>قصص مشابهة قد تهمك</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similarList}>
              {similarArticles.map((item) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.similarCard}
                  onPress={() => (navigation as any).navigate('ArticleDetail', { id: item.id })}
                >
                  <Image 
                    source={{ uri: item.featuredImage ? (item.featuredImage.startsWith('http') ? item.featuredImage : `http://localhost:3000${item.featuredImage}`) : 'https://via.placeholder.com/150' }} 
                    style={styles.similarImage} 
                  />
                  <Text style={styles.similarCardTitle} numberOfLines={2}>{item.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statusBar: {
    height: 50,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  headerActions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  shareButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  featuredImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  meta: {
    padding: 20,
  },
  badge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    lineHeight: 34,
    textAlign: 'right',
    marginBottom: 20,
  },
  authorRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  authorName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  dateRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  paywallContainer: {
    paddingHorizontal: 20,
    marginTop: -100,
    paddingBottom: 40,
  },
  paywallGradient: {
    height: 150,
    width: '100%',
  },
  paywallCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  paywallIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  paywallTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  paywallSubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  subscribeButton: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: '100%',
  },
  subscribeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  similarSection: {
    marginTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  similarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'right',
  },
  similarList: {
    flexDirection: 'row-reverse',
    gap: 16,
  },
  similarCard: {
    width: 160,
  },
  similarImage: {
    width: 160,
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
  },
  similarCardTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'right',
    lineHeight: 18,
  },
  tasksSection: {
    marginTop: 20,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    paddingVertical: 20,
    borderRadius: 24,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.primary?.bold || 'System',
    color: colors.text,
  },
  taskItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  taskInfo: {
    flex: 1,
  },
  taskText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'right',
    fontFamily: typography.primary?.medium || 'System',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  taskMeta: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 2,
  },
});

export default ArticleDetail;
