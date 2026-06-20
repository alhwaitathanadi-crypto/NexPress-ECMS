"use client";

import { motion } from 'framer-motion';
import { X, Crop, RotateCcw, Save, Scissors, Loader2, Wand2 } from 'lucide-react';
import React, { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { toast } from 'react-hot-toast';

import { cn } from '@/lib/utils';
import api from '@/services/api';

interface ImageEditorProps {
  image: string; // URL
  onSave: (editedImage: string) => void;
  onClose: () => void;
}

export default function ImageEditor({ image, onSave, onClose }: ImageEditorProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isBw, setIsBw] = useState(false);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<number | undefined>(16 / 9);
  const [assetId, setAssetId] = useState<string | null>(null);
  const [loadingAsset, setLoadingAsset] = useState(true);

  // 1. Lookup Asset ID by URL
  useEffect(() => {
    const lookupAsset = async () => {
      try {
        const cleanUrl = image.replace(`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}`, '');
        const res = await api.get(`/media/lookup?url=${cleanUrl}`);
        setAssetId(res.data.id);
      } catch (err) {
        console.error('Failed to lookup asset', err);
        toast.error('لم نتمكن من العثور على سجل هذه الصورة في المكتبة');
      } finally {
        setLoadingAsset(false);
      }
    };
    lookupAsset();
  }, [image]);

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!assetId || !croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      const response = await api.post(`/media/${assetId}/transform`, {
        crop: {
          x: croppedAreaPixels.x,
          y: croppedAreaPixels.y,
          width: croppedAreaPixels.width,
          height: croppedAreaPixels.height,
        },
        rotate: rotation,
        bw: isBw,
        quality: 85,
      });

      onSave(response.data.url);
      toast.success('تم حفظ تعديلات الصورة بنجاح');
      onClose();
    } catch (error: any) {
      console.error('Processing failed', error);
      toast.error(error.response?.data?.message || 'فشل في معالجة الصورة');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loadingAsset) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0f172a] border border-white/10 rounded-[2.5rem] w-full max-w-6xl overflow-hidden flex flex-col h-full max-h-[90vh] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-slate-900/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1.25rem] bg-primary/10 flex items-center justify-center text-primary shadow-inner">
              <Scissors size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight text-white">محرر الصور الذكي</h3>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">NexPress AI Image Engine</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-2xl transition-all border border-white/10 group">
            <X size={24} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Editor Content */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#020617]">
          {/* Main Cropper Area */}
          <div className="flex-1 relative bg-black/40 p-4">
             <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/5">
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={aspectRatio}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={onCropComplete}
                  classes={{
                    containerClassName: "bg-black/20",
                    mediaClassName: isBw ? "grayscale transition-all duration-300" : "transition-all duration-300",
                  }}
                />
             </div>
          </div>

          {/* Sidebar Controls */}
          <div className="w-full lg:w-80 border-r border-white/5 bg-[#0f172a]/80 backdrop-blur-xl p-8 space-y-10 overflow-y-auto">
            {/* Aspect Ratio */}
            <div className="space-y-4">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 opacity-60">
                <Crop size={14} className="text-primary" /> نسبة العرض
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: '16:9', val: 16 / 9 },
                  { label: '4:3', val: 4 / 3 },
                  { label: '1:1', val: 1 },
                  { label: 'حر', val: undefined }
                ].map(ratio => (
                  <button
                    key={ratio.label}
                    onClick={() => setAspectRatio(ratio.val)}
                    className={cn(
                      "py-2.5 px-3 rounded-xl border text-[11px] font-black tracking-tighter transition-all",
                      aspectRatio === ratio.val 
                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" 
                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rotation */}
            <div className="space-y-4">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 opacity-60">
                <RotateCcw size={14} className="text-primary" /> التدوير الفوري
              </label>
              <div className="flex gap-2">
                {[0, 90, 180, 270].map(deg => (
                   <button 
                    key={deg}
                    onClick={() => setRotation(deg)}
                    className={cn(
                        "flex-1 py-3 text-[11px] font-black rounded-xl border transition-all",
                        rotation === deg 
                          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                          : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                      )}
                    >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Filters */}
            <div className="space-y-4">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2 opacity-60">
                <Wand2 size={14} className="text-primary" /> مرشحات الألوان
              </label>
              <div className="space-y-3">
                 <button
                    onClick={() => setIsBw(!isBw)}
                    className={cn(
                      "w-full py-4 px-5 rounded-[1.25rem] border flex items-center justify-between transition-all group",
                      isBw 
                        ? "bg-white/10 border-white/20 text-white" 
                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                    )}
                 >
                    <div className="flex items-center gap-3">
                        <div className={cn("w-3 h-3 rounded-full", isBw ? "bg-primary animate-pulse" : "bg-muted")} />
                        <span className="text-[11px] font-black">أبيض وأسود (Grayscale)</span>
                    </div>
                 </button>
              </div>
            </div>

            {/* Zoom Slider */}
             <div className="space-y-4 pt-4 border-t border-white/5">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60 block">قوة التكبير</label>
                <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-white/5 bg-slate-900/80 flex items-center justify-between">
          <button 
            disabled={isProcessing}
            onClick={onClose}
            className="px-8 py-3 rounded-2xl text-[12px] font-black text-muted-foreground hover:text-white hover:bg-white/5 transition-all"
          >
            إلغاء
          </button>
          
          <div className="flex items-center gap-4">
             <button 
                disabled={isProcessing || !assetId}
                onClick={handleSave}
                className={cn(
                "px-10 py-4 bg-primary text-primary-foreground rounded-[1.5rem] text-[13px] font-black flex items-center gap-3 shadow-2xl shadow-primary/30 transition-all active:scale-95 group",
                (isProcessing || !assetId) && "opacity-50 cursor-not-allowed"
                )}
            >
                {isProcessing ? (
                   <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>جاري معالجة الصورة...</span>
                   </>
                ) : (
                    <>
                    <Save size={20} className="group-hover:scale-110 transition-transform" />
                    <span>حفظ التعديلات كـ نسخة جديدة</span>
                    </>
                )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
