"use client";

import { useTranslations } from 'next-intl';

import FormBuilder from '@/components/forms/FormBuilder';
import { useRouter } from '@/i18n/navigation';
import api from '@/services/api';

export default function NewFormPage() {
  const t = useTranslations('Forms');
  const router = useRouter();

  const handleSave = async (formData: Record<string, unknown>) => {
    try {
      const { data } = await api.post('/forms', {
        ...formData,
        isPublished: false,
      });
      router.push(`/dashboard/forms/${data.id}/edit`);
    } catch (err) {
      console.error('Failed to create form', err);
      alert('Failed to create form');
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border/50">
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>
      
      <div className="min-h-[800px]">
        <FormBuilder 
          onSave={handleSave}
          initialData={{
            title: '',
            description: '',
            fields: [],
            isPublished: false,
            settings: {}
          }}
        />
      </div>
    </div>
  );
}
