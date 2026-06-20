import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar, Eye, User, Star } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

import { Article } from '../types/api-types';

interface NewsCardProps {
  article: Article & { isPremium?: boolean };
  onPress: () => void;
}

const NewsCard: React.FC<NewsCardProps> = ({ article, onPress }) => {
  const imageUrl = article.featuredImage 
    ? (article.featuredImage.startsWith('http') 
        ? article.featuredImage 
        : `http://localhost:3000${article.featuredImage}`)
    : null;

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return { label: 'منشور', color: '#10b981' };
      case 'PENDING_REVIEW': return { label: 'قيد المراجعة', color: '#f59e0b' };
      case 'APPROVED': return { label: 'معتمد', color: '#14b8a6' };
      case 'REJECTED': return { label: 'مرفوض', color: '#ef4444' };
      default: return { label: 'مسودة', color: '#3b82f6' };
    }
  };

  const statusInfo = getStatusInfo(article.status);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>AI News</Text>
          </View>
        )}
        
        {/* Top Badges Row */}
        <View style={styles.badgesWrapper}>
          <View style={[styles.badge, { backgroundColor: statusInfo.color }]}>
            <Text style={styles.badgeText}>{statusInfo.label}</Text>
          </View>
          
          {article.category && (
            <View style={[styles.badge, { backgroundColor: 'rgba(0,0,0,0.6)', borderLeftWidth: 3, borderLeftColor: article.category.color || colors.primary }]}>
              <Text style={styles.badgeText}>{article.category.name}</Text>
            </View>
          )}

          {article.scheduledFor && article.status !== 'PUBLISHED' && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>مجدول</Text>
            </View>
          )}
        </View>

        {article.isPremium && (
          <View style={[styles.premiumBadge]}>
            <Star size={10} color="#000" fill="#000" />
            <Text style={styles.premiumText}>PREMIUM</Text>
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{article.title}</Text>
        
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <User size={12} color={colors.textMuted} />
            <Text style={styles.footerText}>{article.author?.fullName || 'كاتب'}</Text>
          </View>
          <View style={styles.footerItem}>
            <Calendar size={12} color={colors.textMuted} />
            <Text style={styles.footerText}>
              {new Date(article.createdAt).toLocaleDateString('en-US')}
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Eye size={12} color={colors.textMuted} />
            <Text style={styles.footerText}>{article.views.toLocaleString('en-US')}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageContainer: {
    height: 180,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: colors.textMuted,
    fontFamily: typography.primary.bold,
  },
  badgesWrapper: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: typography.primary.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  premiumBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fbbf24',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  premiumText: {
    color: '#000',
    fontSize: 10,
    fontFamily: typography.primary.bold,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 12,
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  footerItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 11,
    fontFamily: typography.secondary.medium,
    color: colors.textMuted,
  },
});

export default NewsCard;
