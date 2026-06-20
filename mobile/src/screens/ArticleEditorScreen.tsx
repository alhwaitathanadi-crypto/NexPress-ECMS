import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, ScrollView, Image, ActivityIndicator, 
  Alert, KeyboardAvoidingView, Platform, SafeAreaView 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { 
  ChevronRight, Camera, Image as ImageIcon, 
  Send, X, Sparkles, Brain, Clock, Hash, History 
} from 'lucide-react-native';
import MediaLibraryPicker from '../components/MediaLibraryPicker';
import RevisionHistoryModal from '../components/RevisionHistoryModal';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import { Article, Category } from '../types/api-types';

interface AIAnalysis {
  sentiment: string;
  readingTime: string;
}

const ArticleEditorScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = (route.params as { id?: string }) || {};
  const isEditing = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await api.get('/categories');
        setCategories(catRes.data);

        if (isEditing) {
          const artRes = await api.get(`/articles/${id}`);
          const art = artRes.data;
          setTitle(art.title);
          // Convert HTML to simple text for mobile editor (very basic)
          setContent(art.content.replace(/<[^>]*>/g, ''));
          setCategoryId(art.category?.id || art.categoryId);
          setImage(art.featuredImage);
          setTags(art.tags || []);
        }
      } catch (err) {
        console.error('Fetch editor data error', err);
      }
    };
    fetchData();
  }, [id]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleAIAnalysis = async () => {
    if (!content || content.length < 50) {
      Alert.alert('تنبيه', 'يرجى كتابة نص كافٍ للتحليل (أكثر من 50 حرف)');
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.post('/ai/analyze', { content });
      setAnalysis(res.data);
      
      // Automatically generate SEO tags too
      const seoRes = await api.post('/ai/generate-seo', { content });
      setTags(seoRes.data.tags || []);
      
      Alert.alert('نجاح', 'تم تحليل المقال واقتراح الكلمات الدلالية بنجاح');
    } catch (err) {
      console.error('AI Analysis error', err);
      Alert.alert('خطأ', 'فشل تحليل المقال بالذكاء الاصطناعي');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title || !content || !categoryId) {
      Alert.alert('تنبيه', 'يرجى ملء جميع الحقول الأساسية');
      return;
    }

    setLoading(true);
    try {
      let featuredImage = image;
      
      // 1. Upload image if selected and is a local URI
      if (image && image.startsWith('file://')) {
        const formData = new FormData();
        const filename = image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename || '');
        const type = match ? `image/${match[1]}` : `image`;

        formData.append('file', { 
          uri: image, 
          name: filename, 
          type 
        } as unknown as Blob);

        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        featuredImage = uploadRes.data.url;
      }

      // 2. Create or Update article
      const data = {
        title,
        content: content.includes('<p>') ? content : `<p>${content.replace(/\n/g, '</p><p>')}</p>`,
        categoryId,
        featuredImage,
        status: isEditing ? undefined : 'DRAFT',
      };

      if (isEditing) {
        await api.patch(`/articles/${id}`, data);
        Alert.alert('نجاح', 'تم تحديث المقال بنجاح');
      } else {
        await api.post('/articles', data);
        Alert.alert('نجاح', 'تم حفظ المقال كمسودة بنجاح');
      }
      
      navigation.goBack();
    } catch (error: unknown) {
      const msg = (error as any).response?.data?.message || 'فشل حفظ المقال';
      Alert.alert('خطأ', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader 
        title={isEditing ? 'تعديل مقال' : 'مقال جديد'}
        showBack
        onBack={() => navigation.goBack()}
        action={isEditing ? {
          icon: History,
          onClick: () => setShowHistory(true)
        } : undefined}
      >
        <TouchableOpacity 
          onPress={handleSave} 
          disabled={loading}
          style={[styles.publishButton, loading && { opacity: 0.6 }]}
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
          <View style={styles.imagePickerContainer}>
            <TouchableOpacity 
              style={styles.imagePicker} 
              onPress={pickImage}
              activeOpacity={0.7}
            >
              {image ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: image }} style={styles.imagePreview} />
                  <TouchableOpacity style={styles.removeImage} onPress={() => setImage(null)}>
                    <X size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.placeholder}>
                  <Camera size={32} color={colors.primary} />
                  <Text style={styles.placeholderText}>اضغط لإضافة صورة بارزة</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.libraryButton}
              onPress={() => setShowMediaLibrary(true)}
            >
              <ImageIcon size={16} color={colors.primary} />
              <Text style={styles.libraryButtonText}>اختر من المكتبة</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>عنوان المقال</Text>
            <TextInput
              style={styles.input}
              placeholder="اكتب العنوان هنا..."
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>التصنيف</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroller}>
              {categories.map((cat) => (
                <TouchableOpacity 
                  key={cat.id} 
                  onPress={() => setCategoryId(cat.id)}
                  style={[
                    styles.catPill,
                    categoryId === cat.id && { backgroundColor: colors.primary, borderColor: colors.primary }
                  ]}
                >
                  <Text style={[styles.catText, categoryId === cat.id && { color: '#fff' }]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>محتوى المقال</Text>
            <View style={styles.contentContainer}>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="ابدأ الكتابة..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={10}
                value={content}
                onChangeText={setContent}
                textAlignVertical="top"
              />
              <TouchableOpacity 
                style={styles.aiButton} 
                onPress={handleAIAnalysis}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Sparkles size={16} color="#fff" />
                    <Text style={styles.aiButtonText}>تحليل ذكي</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {analysis && (
            <View style={styles.analysisCard}>
              <View style={styles.analysisRow}>
                <View style={styles.analysisItem}>
                  <Brain size={16} color={colors.primary} />
                  <Text style={styles.analysisText}>{analysis.sentiment}</Text>
                </View>
                <View style={styles.analysisItem}>
                  <Clock size={16} color={colors.primary} />
                  <Text style={styles.analysisText}>{analysis.readingTime}</Text>
                </View>
              </View>
              {tags.length > 0 && (
                <View style={styles.tagContainer}>
                  {tags.map((tag, i) => (
                    <View key={i} style={styles.tag}>
                      <Hash size={10} color={colors.primary} />
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <MediaLibraryPicker 
        visible={showMediaLibrary}
        onClose={() => setShowMediaLibrary(false)}
        onSelect={(url) => setImage(url)}
      />
      <RevisionHistoryModal
        visible={showHistory}
        articleId={id || ''}
        onClose={() => setShowHistory(false)}
        onRestore={(rev) => {
          setTitle(rev.title);
          setContent(rev.content.replace(/<[^>]*>/g, ''));
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  publishButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    flex: 1,
    padding: 20,
  },
  imagePickerContainer: {
    marginBottom: 24,
  },
  imagePicker: {
    width: '100%',
    height: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 12,
    overflow: 'hidden',
  },
  libraryButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  libraryButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontFamily: typography.primary.bold,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: typography.primary.medium,
  },
  imagePreviewContainer: {
    flex: 1,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeImage: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 6,
    borderRadius: 10,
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
    height: 300,
    paddingBottom: 60,
  },
  contentContainer: {
    position: 'relative',
  },
  aiButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: typography.primary.bold,
  },
  analysisCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: colors.border,
  },
  analysisRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  analysisItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  analysisText: {
    fontSize: 12,
    color: colors.text,
    fontFamily: typography.primary.bold,
  },
  tagContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  tag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary + '10',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary + '20',
  },
  tagText: {
    fontSize: 10,
    color: colors.primary,
    fontFamily: typography.primary.bold,
  },
  categoryScroller: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  catText: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: typography.primary.bold,
  },
});

export default ArticleEditorScreen;
