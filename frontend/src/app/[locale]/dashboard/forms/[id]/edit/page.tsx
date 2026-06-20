"use client";

import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

import FormBuilder from '@/components/forms/FormBuilder';
import api from '@/services/api';

type FieldType = 
  'text' | 'textarea' | 'select' | 'number' | 'checkbox' | 'radio' | 'hidden' | 'html' | 'section' | 'page' | 'multipleChoice' | 'imageChoice' |
  'name' | 'date' | 'time' | 'phone' | 'address' | 'website' | 'email' | 'file' | 'captcha' | 'list' | 'multiSelect' | 'consent' |
  'postTitle' | 'postBody' | 'postExcerpt' | 'postTags' | 'postCategory' | 'postImage' | 'postCustom' |
  'product' | 'quantity' | 'option' | 'shipping' | 'total';

interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
}

interface FormData {
  id?: string;
  title: string;
  description: string;
  fields: FormField[];
  isPublished: boolean;
  siteId?: string;
  settings: Record<string, unknown>;
}


export default function EditFormPage() {
  const t = useTranslations('Forms');
  const params = useParams();
  const id = params.id as string;
  
  const [formData, setFormData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const { data } = await api.get(`/forms/${id}`);
        setFormData(data);
      } catch (err) {
        console.error('Failed to fetch form', err);
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [id]);

  const handleSave = async (updatedData: { title: string; description: string; fields: FormField[]; siteId: string; settings: Record<string, unknown> }) => {
    try {
      await api.put(`/forms/${id}`, updatedData);
      // alert('Form saved successfully');
    } catch (err) {
      console.error('Failed to update form', err);
      alert('Failed to save form');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border/50">
        <p className="text-sm text-muted-foreground">{formData?.title || t('subtitle')}</p>
      </div>
      
      <div className="min-h-[800px]">
        {formData && (
          <FormBuilder 
            initialData={formData}
            onSave={handleSave}
          />
        )}
      </div>
    </div>
  );
}
