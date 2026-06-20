import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';

const AnalyticsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [productivity, setProductivity] = useState<any[]>([]);
  const [seo, setSeo] = useState<any>(null);
  const [engagement, setEngagement] = useState<any[]>([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [prodRes, seoRes, engRes] = await Promise.all([
          api.get('/articles/stats/productivity'),
          api.get('/articles/stats/seo-insights'),
          api.get('/articles/stats/engagement-hours'),
        ]);
        setProductivity(prodRes.data);
        setSeo(seoRes.data);
        setEngagement(engRes.data);
      } catch (err) {
        console.error('Fetch analytics error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>نظرة عامة على الأداء</Text>
      
      {/* SEO Health Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>صحة SEO للموقع</Text>
        <View style={styles.seoRow}>
           <View style={styles.seoStat}>
             <Text style={styles.seoValue}>{seo?.seoHealth?.toFixed(1) || 0}%</Text>
             <Text style={styles.seoLabel}>مكتمل</Text>
           </View>
           <View style={styles.seoBarContainer}>
             <View style={[styles.seoBar, { width: `${seo?.seoHealth || 0}%` }]} />
           </View>
        </View>
        <View style={styles.seoFooter}>
          <Text style={styles.seoFooterText}>إجمالي المقالات: {seo?.total || 0}</Text>
          <Text style={styles.seoFooterText}>بكلمات مفتاحية: {seo?.withKeywords || 0}</Text>
        </View>
      </View>

      {/* Productivity Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>إنتاجية المحررين (الأعلى مشاهدة)</Text>
        {productivity.slice(0, 5).map((item, index) => (
          <View key={index} style={styles.prodRow}>
            <Text style={styles.prodName}>{item.name}</Text>
            <View style={styles.prodStats}>
              <Text style={styles.prodCount}>{item.articles} مقال</Text>
              <View style={styles.prodViewsContainer}>
                <Text style={styles.prodViews}>{item.views.toLocaleString()} مشاهدة</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Engagement Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>توزيع التفاعل على مدار اليوم</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chartRow}>
            {engagement.map((item, index) => (
              <View key={index} style={styles.chartBarCol}>
                <View 
                  style={[
                    styles.chartBar, 
                    { height: Math.max(5, Math.min(item.views / 100, 80)) }
                  ]} 
                />
                <Text style={styles.chartBarLabel}>{item.hour}</Text>
              </View>
            ))}
            {engagement.length === 0 && (
              <Text style={styles.emptyChartText}>لا توجد بيانات تفاعل بعد</Text>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  loadingContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.primary.bold,
    color: colors.text,
    marginBottom: 16,
    textAlign: 'right',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 13,
    fontFamily: typography.primary.bold,
    color: colors.textMuted,
    marginBottom: 20,
    textAlign: 'right',
  },
  seoRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  seoStat: {
    alignItems: 'center',
    width: 60,
  },
  seoValue: {
    fontSize: 22,
    fontFamily: typography.primary.bold,
    color: colors.primary,
  },
  seoLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: -2,
  },
  seoBarContainer: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  seoBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  seoFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  seoFooterText: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: typography.secondary.regular,
  },
  prodRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  prodName: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontFamily: typography.primary.medium,
    textAlign: 'right',
  },
  prodStats: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  prodCount: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: typography.secondary.regular,
  },
  prodViewsContainer: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  prodViews: {
    fontSize: 10,
    color: colors.success,
    fontFamily: typography.secondary.bold,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    height: 100,
    paddingBottom: 10,
  },
  chartBarCol: {
    alignItems: 'center',
    width: 24,
  },
  chartBar: {
    width: 8,
    backgroundColor: colors.primary,
    borderRadius: 4,
    opacity: 0.8,
  },
  chartBarLabel: {
    fontSize: 8,
    color: colors.textMuted,
    marginTop: 6,
    fontFamily: typography.secondary.regular,
  },
  emptyChartText: {
    color: colors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
    paddingHorizontal: 20,
  },
});

export default AnalyticsDashboard;
