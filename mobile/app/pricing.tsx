import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, CreditCard, Star, Check } from 'lucide-react-native';
import { colors } from '../src/theme/colors';
import { typography } from '../src/theme/typography';

export default function PricingScreen() {
  const router = useRouter();

  const plans = [
    {
      name: 'مجاني',
      price: '$0',
      features: ['الوصول للمقالات العامة', 'تنبيهات محدودة', 'وضع القراءة الأساسي'],
      recommended: false,
    },
    {
      name: 'بريميوم',
      price: '$9.99',
      features: ['وصول غير محدود', 'تحليل ذكي للمقالات', 'بدون إعلانات', 'دعم أولوية'],
      recommended: true,
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronRight size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>خطط الاشتراك</Text>
      </View>

      <View style={styles.content}>
        {plans.map((plan, index) => (
          <View key={index} style={[styles.planCard, plan.recommended && styles.recommendedCard]}>
            {plan.recommended && (
              <View style={styles.recommendedBadge}>
                <Text style={styles.recommendedText}>موصى به</Text>
              </View>
            )}
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planPrice}>{plan.price}<Text style={styles.month}>/شهر</Text></Text>
            
            <View style={styles.features}>
              {plan.features.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Check size={16} color={colors.primary} />
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={[styles.button, plan.recommended ? styles.buttonPrimary : styles.buttonSecondary]}>
              <Text style={[styles.buttonText, plan.recommended ? styles.buttonTextPrimary : styles.buttonTextSecondary]}>
                اشترك الآن
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: typography.primary.bold,
    color: colors.text,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  recommendedCard: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -12,
    right: 24,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recommendedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 18,
    fontFamily: typography.primary.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 32,
    fontFamily: typography.secondary.bold,
    color: colors.text,
    textAlign: 'right',
    marginBottom: 24,
  },
  month: {
    fontSize: 14,
    color: colors.textMuted,
  },
  features: {
    gap: 12,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'right',
    fontFamily: typography.primary.medium,
  },
  button: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextPrimary: {
    color: '#fff',
  },
  buttonTextSecondary: {
    color: colors.text,
  },
});
