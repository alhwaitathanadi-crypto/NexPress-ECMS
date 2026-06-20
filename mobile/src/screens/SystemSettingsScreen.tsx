import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TextInput, TouchableOpacity, ActivityIndicator, 
  Alert, SafeAreaView, KeyboardAvoidingView, Platform
} from 'react-native';
import { ChevronRight, Save, Cpu, Key, Zap, Code, Shield } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import api from '../services/api';
import PageHeader from '../components/PageHeader';

interface ApiKeys {
  openai: string;
  gemini: string;
  claude: string;
  twitter: string;
  googleTrends: string;
  facebook: string;
  instagram: string;
  pinterest: string;
  telegram: string;
  googleAnalytics: string;
}

interface CustomCode {
  headerCode: string;
  bodyCode: string;
  footerCode: string;
}

const SystemSettingsScreen = ({ navigation }: { navigation: any }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // API Keys
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    openai: '',
    gemini: '',
    claude: '',
    twitter: '',
    googleTrends: '',
    facebook: '',
    instagram: '',
    pinterest: '',
    telegram: '',
    googleAnalytics: '',
  });

  // Custom Code
  const [customCode, setCustomCode] = useState<CustomCode>({
    headerCode: '',
    bodyCode: '',
    footerCode: '',
  });

  useEffect(() => {
    fetchGlobalSettings();
  }, []);

  const fetchGlobalSettings = async () => {
    try {
      const res = await api.get('/settings');
      // res.data is an array of { key, value }
      const keys = (res.data.find((s: Record<string, unknown>) => s.key === 'api_keys')?.value || {}) as Partial<ApiKeys>;
      const code = (res.data.find((s: Record<string, unknown>) => s.key === 'custom_code')?.value || {}) as Partial<CustomCode>;
      
      setApiKeys(prev => ({ ...prev, ...keys }));
      setCustomCode(prev => ({ ...prev, ...code }));
    } catch (err: unknown) {
      console.error('Fetch global settings error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/settings', { 
        api_keys: apiKeys,
        custom_code: customCode 
      });
      Alert.alert('نجاح', 'تم حفظ الإعدادات العالمية بنجاح');
    } catch (err: unknown) {
      console.error('Save global settings error', err);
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

  interface InputFieldProps {
    label: string;
    value: string;
    onChange: (text: string) => void;
    placeholder: string;
    isPassword?: boolean;
    color?: string;
  }

  const InputField: React.FC<InputFieldProps> = ({ 
    label, value, onChange, placeholder, isPassword = false, color = colors.primary 
  }) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.label, { color }]}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Key size={14} color={colors.textMuted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={onChange}
          secureTextEntry={isPassword}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader 
        title="إعدادات النظام والـ API"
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
          
          <View style={styles.infoBox}>
            <Shield size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              هذه الإعدادات "عالمية" وتطبق على مستوى المنصة ككل لدعم كافة المواقع والخدمات المدمجة.
            </Text>
          </View>

          {/* AI Services Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Cpu size={18} color="#818cf8" />
              <Text style={styles.sectionTitle}>محركات الذكاء الاصطناعي</Text>
            </View>
            <InputField 
              label="OpenAI API Key" 
              value={apiKeys.openai} 
              onChange={(text: string) => setApiKeys({ ...apiKeys, openai: text })}
              placeholder="sk-..."
              isPassword
              color="#818cf8"
            />
            <InputField 
              label="Google Gemini Key" 
              value={apiKeys.gemini} 
              onChange={(text: string) => setApiKeys({ ...apiKeys, gemini: text })}
              placeholder="AIza..."
              isPassword
              color="#10b981"
            />
            <InputField 
              label="Anthropic (Claude) Key" 
              value={apiKeys.claude} 
              onChange={(text: string) => setApiKeys({ ...apiKeys, claude: text })}
              placeholder="sk-ant-..."
              isPassword
              color="#f59e0b"
            />
          </View>

          {/* Trends & Analytics Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Zap size={18} color="#f43f5e" />
              <Text style={styles.sectionTitle}>التريندات والتحليلات</Text>
            </View>
            <InputField 
              label="X (Twitter) Bearer Token" 
              value={apiKeys.twitter} 
              onChange={(text: string) => setApiKeys({ ...apiKeys, twitter: text })}
              placeholder="AAAAAAAAAAAAAAAAAAAA..."
              isPassword
              color="#f43f5e"
            />
            <InputField 
              label="Google Trends (SerpApi)" 
              value={apiKeys.googleTrends} 
              onChange={(text: string) => setApiKeys({ ...apiKeys, googleTrends: text })}
              placeholder="API_KEY"
              isPassword
              color="#fbbf24"
            />
          </View>

          {/* Custom Code Injection Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Code size={18} color={colors.primary} />
              <Text style={styles.sectionTitle}>حقن الأكواد المخصصة</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Header Code (Inside &lt;head&gt;)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="<script>...</script>"
                placeholderTextColor={colors.textMuted}
                multiline
                value={customCode.headerCode}
                onChangeText={(text) => setCustomCode({ ...customCode, headerCode: text })}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Body Code (After &lt;body&gt;)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="<div id='custom'></div>"
                placeholderTextColor={colors.textMuted}
                multiline
                value={customCode.bodyCode}
                onChangeText={(text) => setCustomCode({ ...customCode, bodyCode: text })}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Footer Code (Before &lt;/body&gt;)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="<!-- Footer content -->"
                placeholderTextColor={colors.textMuted}
                multiline
                value={customCode.footerCode}
                onChangeText={(text) => setCustomCode({ ...customCode, footerCode: text })}
                textAlignVertical="top"
              />
            </View>
          </View>
          
          <View style={{ height: 60 }} />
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
  infoBox: {
    flexDirection: 'row-reverse',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
    fontFamily: typography.primary.medium,
    lineHeight: 18,
    textAlign: 'right',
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
    fontSize: 11,
    fontFamily: typography.primary.bold,
    marginBottom: 8,
    textAlign: 'right',
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputIcon: {
    marginHorizontal: 12,
  },
  input: {
    flex: 1,
    padding: 12,
    color: colors.text,
    fontSize: 14,
    fontFamily: typography.secondary.regular,
    textAlign: 'left',
  },
  textArea: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 13,
    textAlign: 'left',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    height: 100,
    fontFamily: typography.secondary.regular,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default SystemSettingsScreen;
