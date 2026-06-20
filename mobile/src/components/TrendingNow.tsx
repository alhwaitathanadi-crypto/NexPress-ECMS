import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TouchableOpacity, ActivityIndicator, 
  LayoutAnimation, Platform, UIManager
} from 'react-native';
import { TrendingUp, RefreshCw, Globe, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react-native';
import { colors as staticColors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Suggestion {
  title: string;
  hook: string;
  suggestedCategory: string;
}

interface Trend {
  id: string;
  topic: string;
  source: string;
  countryCode: string;
  volume: number;
  suggestions: Suggestion[];
}

const TrendingNow = () => {
  const { colors, isDark } = useTheme();
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [country, setCountry] = useState('WORLD');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchTrends = async (c = country) => {
    setLoading(true);
    try {
      const response = await api.get(`/trends?country=${c}`);
      setTrends(response.data);
    } catch (error) {
      console.error('Fetch trends error', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await api.post(`/trends/refresh?country=${country}`);
      await fetchTrends();
    } catch (error) {
      console.error('Refresh trends error', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, [country]);

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const countries = [
    { code: 'WORLD', name: 'العالم' },
    { code: 'SA', name: 'السعودية' },
    { code: 'EG', name: 'مصر' },
    { code: 'AE', name: 'الإمارات' },
    { code: 'QA', name: 'قطر' },
    { code: 'KW', name: 'الكويت' },
    { code: 'BH', name: 'البحرين' },
    { code: 'OM', name: 'عمان' },
    { code: 'JO', name: 'الأردن' },
    { code: 'LB', name: 'لبنان' },
    { code: 'PS', name: 'فلسطين' },
    { code: 'IQ', name: 'العراق' },
    { code: 'SY', name: 'سوريا' },
    { code: 'YE', name: 'اليمن' },
    { code: 'LY', name: 'ليبيا' },
    { code: 'TN', name: 'تونس' },
    { code: 'DZ', name: 'الجزائر' },
    { code: 'MA', name: 'المغرب' },
    { code: 'SD', name: 'السودان' },
    { code: 'SO', name: 'الصومال' },
    { code: 'DJ', name: 'جيبوتي' },
    { code: 'KM', name: 'جزر القمر' },
    { code: 'MR', name: 'موريتانيا' },
    { code: 'US', name: 'أمريكا' },
    { code: 'UK', name: 'بريطانيا' },
  ];

  if (loading && !refreshing && trends.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <TrendingUp size={18} color={colors.primary} />
          <Text style={styles.title}>المواضيع الرائجة الآن</Text>
        </View>
        <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
          <RefreshCw size={16} color={colors.textMuted} style={refreshing ? { opacity: 0.5 } : {}} />
        </TouchableOpacity>
      </View>

      <View style={styles.countryPicker}>
        {countries.map((c) => (
          <TouchableOpacity 
            key={c.code}
            style={[styles.countryBadge, country === c.code && styles.countryBadgeActive]}
            onPress={() => setCountry(c.code)}
          >
            <Text style={[styles.countryText, country === c.code && styles.countryTextActive]}>
              {c.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.list}
      >
        {trends.map((item) => (
          <View key={item.id} style={[styles.card, expandedId === item.id && styles.cardExpanded]}>
            <TouchableOpacity 
              activeOpacity={0.7} 
              onPress={() => toggleExpand(item.id)}
              style={styles.cardHeader}
            >
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>{(trends.indexOf(item) + 1).toLocaleString('en-US')}</Text>
              </View>
              <View style={styles.topicInfo}>
                <Text style={styles.topicName} numberOfLines={1}>{item.topic}</Text>
                <View style={styles.sourceInfo}>
                  <Globe size={10} color={colors.textMuted} />
                  <Text style={styles.sourceText}>{item.source.toUpperCase()} • {item.volume.toLocaleString('en-US')}</Text>
                </View>
              </View>
              <View style={styles.suggestionIndicator}>
                {expandedId === item.id ? (
                  <ChevronUp size={14} color={colors.textMuted} />
                ) : (
                  <View style={styles.badgeRow}>
                    {!item.suggestions || item.suggestions.length === 0 ? (
                      <View style={styles.analyzingBadge}>
                        <ActivityIndicator size="small" color={colors.primary} style={{ transform: [{ scale: 0.6 }] }} />
                      </View>
                    ) : (
                      <View style={styles.aiBadge}>
                        <Text style={styles.aiBadgeText}>AI</Text>
                      </View>
                    )}
                    <ChevronDown size={14} color={colors.textMuted} />
                  </View>
                )}
              </View>
            </TouchableOpacity>

            {expandedId === item.id && (
              <View style={styles.suggestionsContainer}>
                {(!item.suggestions || item.suggestions.length === 0) ? (
                  <View style={styles.suggestionLoading}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.suggestionLoadingText}>جاري تحليل الذكاء الاصطناعي...</Text>
                  </View>
                ) : (
                  item.suggestions.map((s, idx) => (
                    <View key={idx} style={styles.suggestionItem}>
                      <Text style={styles.suggestionTitle} numberOfLines={2}>{s.title}</Text>
                      <Text style={styles.suggestionHook} numberOfLines={2}>{s.hook}</Text>
                      <TouchableOpacity style={styles.addButton}>
                        <PlusCircle size={14} color={colors.primary} />
                        <Text style={styles.addButtonText}>كتابة مقال</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
  },
  countryPicker: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginBottom: 16,
  },
  countryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  countryBadgeActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  countryText: {
    fontSize: 12,
    fontFamily: typography.primary.bold,
    color: colors.textMuted,
  },
  countryTextActive: {
    color: '#fff',
  },
  list: {
    flexDirection: 'row-reverse',
    gap: 12,
    paddingBottom: 10,
  },
  card: {
    width: 200,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    alignSelf: 'flex-start',
  },
  cardExpanded: {
    width: 240,
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    fontSize: 10,
    fontFamily: typography.secondary.bold,
    color: colors.primary,
  },
  topicInfo: {
    flex: 1,
  },
  topicName: {
    fontSize: 14,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  sourceInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sourceText: {
    fontSize: 10,
    fontFamily: typography.secondary.medium,
    color: colors.textMuted,
  },
  suggestionIndicator: {
    marginLeft: 4,
  },
  suggestionsContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    gap: 12,
  },
  suggestionItem: {
    gap: 4,
  },
  suggestionTitle: {
    fontSize: 12,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
  },
  suggestionHook: {
    fontSize: 10,
    fontFamily: typography.secondary.regular,
    color: colors.textMuted,
    textAlign: 'right',
    fontStyle: 'italic',
  },
  },
  badgeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  aiBadge: {
    backgroundColor: '#3b82f620',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  aiBadgeText: {
    fontSize: 8,
    fontFamily: typography.secondary.bold,
    color: '#3b82f6',
  },
  analyzingBadge: {
    padding: 2,
  },
  suggestionLoading: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  suggestionLoadingText: {
    fontSize: 10,
    fontFamily: typography.primary.medium,
    color: colors.textMuted,
  },
  addButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary + '15',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  addButtonText: {
    fontSize: 10,
    fontFamily: typography.primary.bold,
    color: colors.primary,
  },
});

export default TrendingNow;
