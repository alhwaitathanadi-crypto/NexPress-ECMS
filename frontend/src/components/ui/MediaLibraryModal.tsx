"use client";

import { X, ImageIcon, Loader2, Search, Scissors, Check, ChevronRight, ChevronLeft, Upload, FileUp, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import api from '@/services/api';

import ImageEditorModal from './ImageEditorModal';
import Portal from './Portal';

interface Asset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string | null;
  createdAt: string;
}

interface MediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

export default function MediaLibraryModal({ isOpen, onClose, onSelect }: MediaLibraryModalProps) {
  const t = useTranslations('MediaLibrary');
  const locale = useLocale();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchAssets();
    }
  }, [isOpen]);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media');
      setAssets(res.data);
    } catch (e) {
      console.error('Failed to fetch media', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    
    const formData = new FormData();
    // For now, let's just handle single/multiple files sequentially or as a batch if the backend supports it.
    // Assuming single file per request for simplicity if not specifies.
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file) continue;
        formData.append('file', file);
      }
      
      await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setActiveTab('library');
      fetchAssets();
    } catch (err: unknown) {
      interface APIError { response?: { data?: { message?: string } } }
      const apiError = err as APIError;
      const errorMessage = apiError.response?.data?.message || (err instanceof Error ? err.message : t('upload.error'));
      setUploadError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  const filteredAssets = assets.filter(a => 
    a.filename.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (a.altText && a.altText.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex sm:items-center justify-center sm:p-4 glass-overlay transition-all duration-300">
        <div 
          className="glass-card w-full max-w-5xl sm:max-h-[90vh] h-full sm:h-auto flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.3)] overflow-hidden motion-safe:animate-in motion-safe:slide-in-from-bottom-20 duration-500 sm:rounded-[32px] rounded-t-[32px]"
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 glass-bottom sticky top-0 z-20 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={onClose}
                className="sm:hidden p-2.5 bg-muted/80 rounded-2xl hover:bg-muted active:scale-90 transition-all border border-border"
                aria-label="العودة"
              >
                <ChevronRight size={20} className={locale === 'ar' ? '' : 'rotate-180'} />
              </button>
              <div className="p-2 sm:p-3 bg-primary/10 rounded-2xl text-primary shadow-inner hidden xs:flex">
                <ImageIcon size={22} className="sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-2xl font-black font-sans text-foreground leading-tight tracking-tight truncate">{t('title')}</h2>
                <p className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5 opacity-60 truncate">
                  {locale === 'ar' ? 'اختر الملفات من المكتبة' : 'Select files from library'}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="flex items-center gap-2 p-2.5 sm:p-3 bg-muted/80 hover:bg-destructive/10 hover:text-destructive rounded-2xl transition-all border border-border hover:border-destructive/30 hover:shadow-xl active:scale-95 group"
              aria-label="إغلاق"
            >
              <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest px-1">إغلاق</span>
              <X size={20} className="sm:w-6 sm:h-6 transition-transform group-hover:rotate-90" />
            </button>
          </div>
  
          {/* Tabs */}
          <div className="flex px-6 pt-2 border-b border-border bg-card">
            <button 
              onClick={() => setActiveTab('library')}
              className={`px-6 py-3 text-xs font-black uppercase tracking-widest transition-all relative ${
                activeTab === 'library' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('tabs.library')}
              {activeTab === 'library' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full" />}
            </button>
            <button 
              onClick={() => setActiveTab('upload')}
              className={`px-6 py-3 text-xs font-black uppercase tracking-widest transition-all relative ${
                activeTab === 'upload' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('tabs.upload')}
              {activeTab === 'upload' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full" />}
            </button>
          </div>

          {activeTab === 'library' ? (
            <>
              {/* Search Bar */}
              <div className="p-4 border-b border-border bg-muted/20 flex gap-4">
                <div className="relative flex-1">
                  <Search className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-muted-foreground`} size={18} />
                  <input 
                    type="text" 
                    placeholder={t('searchHint')} 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className={`bg-muted border border-border rounded-xl w-full py-2.5 ${locale === 'ar' ? 'pr-12' : 'left-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} outline-none font-sans text-sm focus:border-primary/50 transition-colors text-foreground`}
                  />
                </div>
              </div>
      
              {/* Gallery Grid */}
              <div className="flex-1 overflow-y-auto p-6 min-h-[300px] sm:min-h-[400px]">
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 size={40} className="animate-spin text-primary" />
                  </div>
                ) : filteredAssets.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
                    <ImageIcon size={48} className="opacity-20" />
                    <p>{t('noImages')}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredAssets.map(asset => (
                      <div key={asset.id} className="group relative aspect-square rounded-xl overflow-hidden border-2 border-border hover:border-primary transition-all bg-muted shadow-sm hover:shadow-xl">
                        <button
                          onClick={() => onSelect(asset.url)}
                          className="w-full h-full focus:outline-none"
                        >
                           <Image 
                             src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${asset.url}`} 
                             alt={asset.altText || asset.filename}
                             fill
                             className="object-cover group-hover:scale-105 transition-transform duration-500"
                           />
                        </button>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                           <button
                              onClick={() => {
                                onSelect(asset.url);
                                onClose();
                              }}
                              className="p-2 bg-primary text-primary-foreground rounded-lg hover:scale-110 transition-transform shadow-lg"
                              title="Select Original"
                           >
                              <Check size={18} />
                           </button>
                           <button
                              onClick={() => setEditingAsset(asset)}
                              className="p-2 bg-amber-500 text-white rounded-lg hover:scale-110 transition-transform shadow-lg"
                              title="Crop & Select"
                           >
                              <Scissors size={18} />
                           </button>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                          <p className="text-[10px] text-white font-mono truncate text-left" dir="ltr">{asset.filename}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 p-8 flex flex-col items-center justify-center min-h-[400px]">
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleUpload(e.dataTransfer.files); }}
                className={`w-full max-w-2xl aspect-video border-4 border-dashed rounded-[3rem] flex flex-col items-center justify-center gap-6 transition-all duration-500 cursor-pointer group p-12 relative overflow-hidden ${
                  isDragging ? 'bg-primary/10 border-primary scale-[1.02] shadow-2xl' : 'bg-muted/30 border-border hover:bg-muted/50 hover:border-primary/30'
                }`}
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <input 
                  id="file-upload" 
                  type="file" 
                  className="hidden" 
                  multiple 
                  accept="image/*"
                  onChange={(e) => handleUpload(e.target.files)} 
                />
                
                <div className={`p-8 rounded-[2rem] transition-all duration-500 ${isDragging ? 'bg-primary text-primary-foreground scale-110 shadow-2xl rotate-3' : 'bg-card text-primary shadow-xl group-hover:scale-110'}`}>
                  {uploading ? <Loader2 size={48} className="animate-spin" /> : <Upload size={48} />}
                </div>

                <div className="text-center space-y-2 relative z-10">
                  <h3 className="text-2xl font-black text-foreground">{uploading ? (locale === 'ar' ? 'جاري الرفع...' : 'Uploading...') : t('upload.dropzone')}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">{t('upload.limits')}</p>
                </div>

                {uploadError && (
                  <div className="absolute bottom-8 left-8 right-8 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-center gap-3 text-destructive animate-in slide-in-from-bottom-2">
                    <AlertCircle size={18} />
                    <p className="text-xs font-bold">{uploadError}</p>
                  </div>
                )}

                {/* Decorative background elements */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl opacity-50" />
              </div>
              
              <div className="mt-8 flex items-center gap-4 px-6 py-3 bg-muted rounded-2xl border border-border">
                <FileUp size={16} className="text-primary" />
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">نظام الرفع السحابي النشط</span>
              </div>
            </div>
          )}
          
          {editingAsset && (
            <ImageEditorModal
              isOpen={!!editingAsset}
              onClose={() => setEditingAsset(null)}
              assetId={editingAsset.id}
              imageUrl={editingAsset.url}
              onSelect={(url) => {
                onSelect(url);
                setEditingAsset(null);
              }}
            />
          )}
  
          <div className="p-4 sm:p-6 glass-top flex justify-center sticky bottom-0 z-20 shadow-lg">
            <button 
              onClick={onClose}
              className="flex items-center gap-3 py-3 px-8 sm:py-3.5 sm:px-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-[20px] transition-all group shadow-[0_20px_40px_rgba(56,189,248,0.25)] hover:shadow-[0_20px_40px_rgba(56,189,248,0.4)] active:scale-95 border border-primary/20 ring-1 ring-white/10"
            >
              <div className="p-1 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                {locale === 'ar' ? <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" /> : <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />}
              </div>
              <span className="text-xs sm:text-sm font-black uppercase tracking-tight">
                {locale === 'ar' ? 'العودة لتحرير المقال' : 'Back to Article'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
