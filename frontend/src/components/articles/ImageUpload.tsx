"use client";

import { Upload, X, Loader2, Library } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import React, { useState, useRef } from 'react';

import { cn } from '@/lib/utils';
import api from '@/services/api';

import MediaEditorModal from '../media/MediaEditorModal';
import MediaLibraryModal from '../ui/MediaLibraryModal';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  className?: string;
}

export default function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const t = useTranslations('ImageUpload');
  const [uploading, setUploading] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
      setIsEditorOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleEditorConfirm = async (blob: Blob) => {
    setIsEditorOpen(false);
    setUploading(true);
    const formData = new FormData();
    formData.append('file', blob, 'image.jpg');

    try {
      const response = await api.post('/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      onChange(response.data.url);
    } catch (error) {
      console.error('Upload failed', error);
      alert(t('errors.uploadFailed'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSelectedImage(null);
    }
  };

  const removeImage = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <div className={cn("space-y-4", className)}>
        <div 
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={cn(
            "relative h-48 rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-2 group text-foreground",
            value 
              ? "border-primary/50 bg-primary/5" 
              : "border-border hover:border-primary/30 hover:bg-muted/50",
            uploading && "opacity-50 cursor-wait"
          )}
        >
          {value ? (
            <>
              <Image 
                src={value.startsWith('http') ? value : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${value}`} 
                alt="Preview" 
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  className="p-2 bg-muted/20 hover:bg-muted/40 rounded-lg text-white backdrop-blur-md transition-all border border-border"
                  title={t('changeImage')}
                >
                  <Upload size={18} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsLibraryOpen(true); }}
                  className="p-2 bg-muted/20 hover:bg-muted/40 rounded-lg text-white backdrop-blur-md transition-all border border-border"
                  title={t('library')}
                >
                  <Library size={18} />
                </button>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage();
                }}
                className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-lg text-white hover:bg-red-600 transition-colors shadow-lg z-10"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-muted text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-all">
                {uploading ? <Loader2 className="animate-spin" size={24} /> : <Upload size={24} />}
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">{t('clickToUpload')}</p>
                <p className="text-xs text-muted-foreground mt-1">{t('uploadLimits')}</p>
              </div>
            </>
          )}
        </div>
        
        {!value && (
          <div className="mt-2 text-center">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setIsLibraryOpen(true);
              }}
              className="w-full py-2.5 px-4 bg-muted hover:bg-muted/80 border border-border rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Library size={14} />
              <span>{t('library')}</span>
            </button>
          </div>
        )}

        <input 
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          className="hidden"
        />
      </div>

      <MediaLibraryModal 
        isOpen={isLibraryOpen} 
        onClose={() => setIsLibraryOpen(false)} 
        onSelect={(url) => {
          onChange(url);
          setIsLibraryOpen(false);
        }}
      />

      {selectedImage && (
        <MediaEditorModal 
          isOpen={isEditorOpen}
          image={selectedImage}
          onClose={() => { setIsEditorOpen(false); setSelectedImage(null); }}
          onConfirm={handleEditorConfirm}
        />
      )}
    </>
  );
}
