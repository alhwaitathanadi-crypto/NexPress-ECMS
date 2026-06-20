"use client";

import { Image as ImageIcon, UploadCloud, Trash2, Copy, Check, Loader2, Scissors } from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect, useRef } from 'react';

import ImageEditorModal from '@/components/ui/ImageEditorModal';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { formatDate } from '@/utils/date';

interface Asset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string | null;
  createdAt: string;
  uploader?: {
    id: string;
    fullName: string;
  };
}

export default function MediaPage() {
  const t = useTranslations('Media');
  const locale = useLocale();
  useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setMounted] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media');
      setAssets(res.data);
    } catch (_e) {
      console.error('Failed to fetch media', _e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchAssets();
    } catch {
      alert(t('errors.uploadFailed'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    
    try {
      await api.delete(`/media/${id}`);
      setAssets(prev => prev.filter(a => a.id !== id));
    } catch {
      alert(t('errors.deleteFailed'));
    }
  };

  const copyToClipboard = (id: string, url: string) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };


  return (
    <div className={`space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="sticky top-0 z-[30] bg-background/95 backdrop-blur-md shadow-sm -mx-4 px-4 py-4 rounded-b-2xl transition-all border-b border-border/50 flex items-center justify-end">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-8 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group disabled:opacity-50"
        >
          {uploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
          <span>{t('uploadNew')}</span>
        </button>
      </div>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/jpeg,image/png,image/gif,image/webp"
      />

      {loading ? (
        <div className="flex justify-center py-32"><Loader2 size={40} className="animate-spin text-primary" /></div>
      ) : assets.length === 0 ? (
        <div className="bg-card py-32 flex flex-col items-center justify-center text-muted-foreground space-y-4 rounded-3xl border border-border shadow-[var(--card-shadow)]">
          <ImageIcon size={48} className="opacity-20" />
          <p>{t('noMedia')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {assets.map(asset => (
            <div key={asset.id} className="group bg-card rounded-2xl border border-border overflow-hidden flex flex-col relative aspect-square transition-all hover:border-primary/40 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)]">
              
              <div className="flex-1 w-full bg-[#0a0f1d] relative group-hover:opacity-90 transition-opacity">
                <Image 
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${asset.url}`} 
                  alt={asset.altText || asset.filename}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Overlay Actions */}
              <div className="absolute top-2 left-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => copyToClipboard(asset.id, asset.url)}
                  className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:text-primary transition-colors tooltip-trigger relative"
                  title={t('copyLink')}
                >
                  {copiedId === asset.id ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                </button>
                  <button 
                    onClick={() => setEditingAsset(asset)}
                    className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:text-amber-400 transition-colors"
                    title={t('crop') || 'Crop'}
                  >
                    <Scissors size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(asset.id)}
                    className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:text-red-400 transition-colors"
                    title={t('delete')}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

              {/* Asset Info Footer */}
              <div className="p-3 bg-muted/30 border-t border-border/50">
                <p className="text-xs font-bold font-sans truncate" dir="ltr">{asset.filename}</p>
                <div className="flex items-center justify-between mt-1 text-[10px] text-muted-foreground">
                  <span>{(asset.size / 1024).toFixed(1)} KB</span>
                  <span className="font-mono">{formatDate(asset.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingAsset && (
        <ImageEditorModal
          isOpen={!!editingAsset}
          onClose={() => setEditingAsset(null)}
          assetId={editingAsset.id}
          imageUrl={editingAsset.url}
          onSelect={() => {
            fetchAssets();
            setEditingAsset(null);
          }}
        />
      )}
    </div>
  );
}
