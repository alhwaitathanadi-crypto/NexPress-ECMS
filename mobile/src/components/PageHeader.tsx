import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  action?: {
    icon: LucideIcon;
    onClick: () => void;
  };
  children?: React.ReactNode;
  isRtl?: boolean;
}

const PageHeader: React.FC<PageHeaderProps> = ({ 
  title, 
  subtitle, 
  showBack, 
  onBack, 
  action, 
  children,
  isRtl = true 
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.topRow, isRtl && { flexDirection: 'row-reverse' }]}>
        <View style={[styles.titleContainer, isRtl && { alignItems: 'flex-end' }]}>
          <View style={[styles.titleRow, isRtl && { flexDirection: 'row-reverse' }]}>
            {showBack && (
              <TouchableOpacity onPress={onBack} style={styles.backButton}>
                <ChevronRight size={28} color={colors.text} style={isRtl ? {} : { transform: [{ rotate: '180deg' }] }} />
              </TouchableOpacity>
            )}
            <Text style={[styles.title, { color: colors.text }, isRtl && { textAlign: 'right' }]}>{title}</Text>
          </View>
          {subtitle && (
            <Text style={[styles.subtitle, { color: colors.textMuted }, isRtl && { textAlign: 'right' }]}>{subtitle}</Text>
          )}
        </View>

        <View style={[styles.actions, isRtl && { flexDirection: 'row-reverse' }]}>
          {action && (
            <TouchableOpacity onPress={action.onClick} style={[styles.iconButton, { borderColor: colors.border }]}>
              <action.icon size={22} color={colors.text} />
            </TouchableOpacity>
          )}
          <ThemeToggle />
          {children}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontFamily: typography.primary.black,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: typography.primary.medium,
    marginTop: 4,
    lineHeight: 22,
  },
  backButton: {
    padding: 4,
    marginRight: -4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 12,
  },
  iconButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
});

export default PageHeader;
