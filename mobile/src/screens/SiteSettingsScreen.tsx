import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TextInput, TouchableOpacity, ActivityIndicator, 
  Alert, SafeAreaView, KeyboardAvoidingView, Platform
} from 'react-native';
import { ChevronRight, Save, Globe, Hash, Code, Share2 } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

interface SiteSettings {
  id: string;
  googleAnalyticsId?: string;
  socialLinks?: {
    x?: string;
    facebook?: string;
    instagram?: string;
  };
  customHeaderScripts?: string;
}

const SiteSettingsScreen = ({ navigation }: { navigation: any }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [site, setSite] = useState<SiteSettings | null>(null);

  // Form Fields
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState('');
  const [xLink, setXLink] = useState('');
  const [facebookLink, setFacebookLink] = useState('');
  const [instagramLink, setInstagramLink] = useState('');
  const [customHeaderScripts, setCustomHeaderScripts] = useState('');

  useEffect(() => {
    fetchSiteSettings();
  }, []);

  const fetchSiteSettings = async () => {
    try {
      // Assuming we get the first site for simplicity, or have a site context
      const res = await api.get('/sites');
      if (res.data.length > 0) {
        const s = res.data[0];
        setSite(s);
        setGoogleAnalyticsId(s.googleAnalyticsId || '');
        setXLink(s.socialLinks?.x || '');
        setFacebookLink(s.socialLinks?.facebook || '');
        setInstagramLink(s.socialLinks?.instagram || '');
        setCustomHeaderScripts(s.customHeaderScripts || '');
      }
    } catch (err) {
      console.error('Fetch site settings error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!site) return;
    setSaving(true);
    try {
      await api.patch(`/sites/${site.id}`, {
        googleAnalyticsId,
        socialLinks: {
          x: xLink,
          facebook: facebookLink,
          instagram: instagramLink,
        },
        customHeaderScripts,
      });
      Alert.alert('نجاح', 'تم حفظ الإعدادات بنجاح');
    } catch (err) {
      console.error('Save site settings error', err);
      Alert.alert('خطأ', 'فشل حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader 
        title="إعدادات الموقع"
        showBack
        onBack={() => navigation.goBack()}
      >
        <TouchableOpacity 
          onPress={handleSave} 
          disabled={saving}
          style={[styles.saveButton, saving && { opacity: 0.6 }]}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Save size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </PageHeader>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Globe size={18} color={colors.primary} />
              <Text style={styles.sectionTitle}>التحليلات والتتبع</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Google Analytics ID</Text>
              <TextInput
                style={styles.input}
                placeholder="UA-XXXXXXXXX-X"
                placeholderTextColor={colors.textMuted}
                value={googleAnalyticsId}
                onChangeText={setGoogleAnalyticsId}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Share2 size={18} color={colors.primary} />
              <Text style={styles.sectionTitle}>روابط التواصل الاجتماعي</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>رابط X (تويتر)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://x.com/your-page"
                placeholderTextColor={colors.textMuted}
                value={xLink}
                onChangeText={setXLink}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>رابط فيسبوك</Text>
              <TextInput
                style={styles.input}
                placeholder="https://facebook.com/your-page"
                placeholderTextColor={colors.textMuted}
                value={facebookLink}
                onChangeText={setFacebookLink}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>رابط انستقرام</Text>
              <TextInput
                style={styles.input}
                placeholder="https://instagram.com/your-page"
                placeholderTextColor={colors.textMuted}
                value={instagramLink}
                onChangeText={setInstagramLink}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Code size={18} color={colors.primary} />
              <Text style={styles.sectionTitle}>أكواد مخصصة (Header)</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Custom Scripts</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="<script>...</script>"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={6}
                value={customHeaderScripts}
                onChangeText={setCustomHeaderScripts}
                textAlignVertical="top"
              />
            </View>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  saveButton: {
    padding: 10,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  form: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: typography.primary.bold,
    color: colors.text,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: typography.primary.medium,
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 14,
    fontFamily: typography.primary.medium,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textArea: {
    height: 120,
    fontFamily: typography.secondary.regular,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default SiteSettingsScreen;
