import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { colors } from '../theme/colors';
import api from '../services/api';
import { Site } from '../types/api-types';

const SiteSelectorScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { activeSiteId, switchSite } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      const res = await api.get('/sites');
      setSites(res.data);
    } catch (err) {
      setError('فشل تحميل قائمة المواقع');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSite = async (siteId: string) => {
    await switchSite(siteId);
    navigation.goBack();
  };

  const renderSiteItem = ({ item }: { item: Site }) => {
    const isSelected = item.id === activeSiteId;
    return (
      <TouchableOpacity
        style={[
          styles.siteItem,
          { backgroundColor: theme === 'dark' ? '#1e293b' : '#f8fafc' },
          isSelected && styles.selectedItem,
        ]}
        onPress={() => handleSelectSite(item.id)}
      >
        <View style={styles.siteInfo}>
          <View style={[styles.siteIcon, { backgroundColor: isSelected ? colors.primary : '#94a3b8' }]}>
            <Text style={styles.siteIconText}>{item.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={[styles.siteName, { color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }]}>
              {item.name}
            </Text>
            <Text style={styles.siteDomain}>{item.domain}</Text>
          </View>
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff' }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={28} color={theme === 'dark' ? '#ffffff' : '#000000'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme === 'dark' ? '#ffffff' : '#000000' }]}>
          تبديل الموقع
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchSites} style={styles.retryButton}>
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={sites}
          renderItem={renderSiteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.errorText}>لا توجد مواقع متاحة</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    fontFamily: 'Tajawal_900Black',
  },
  listContent: {
    padding: 20,
  },
  siteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedItem: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  siteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  siteIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  siteIconText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  siteName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Tajawal_700Bold',
  },
  siteDomain: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
    fontFamily: 'Tajawal_500Medium',
  },
  retryButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default SiteSelectorScreen;
