"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCw, Crop, Check, Image as ImageIcon, SlidersHorizontal, Scaling } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState, useCallback } from 'react';
import Cropper, { Area } from 'react-easy-crop';

import { cn } from '@/lib/utils';
import { getCroppedImg } from '@/utils/image-process';

interface MediaEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: string;
  onConfirm: (blob: Blob) => void;
}

const PRESETS = [
  { label: 'Original', value: undefined },
  { label: '16:9', value: 16 / 9 },
  { label: '4:3', value: 4 / 3 },
  { label: '1:1', value: 1 / 1 },
  { label: 'FB (1.91:1)', value: 1.91 / 1 },
];

export default function MediaEditorModal({ isOpen, onClose, image, onConfirm }: MediaEditorModalProps) {
  const t = useTranslations('MediaEditor');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<number | undefined>(16 / 9);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isGrayscale, setIsGrayscale] = useState(false);
  const [processing, setProcessing] = useState(false);

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    setProcessing(true);
    try {
      const blob = await getCroppedImg(image, croppedAreaPixels, rotation, { horizontal: false, vertical: false }, isGrayscale);
      if (blob) onConfirm(blob);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  // Removed early return !isOpen so AnimatePresence tracks exit
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/90 backdrop-blur-xl"
          onClick={onClose}
        />
        
        <motion.div
           initial={{ scale: 0.9, opacity: 0, y: 20 }}
           animate={{ scale: 1, opacity: 1, y: 0 }}
           exit={{ scale: 0.9, opacity: 0, y: 20 }}
           className="relative w-[95vw] md:w-full max-w-6xl h-[85vh] bg-card/50 border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-w-[320px]"
        >
          {/* Main Area: Cropper */}
          <div className="relative flex-1 bg-black">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              onCropComplete={onCropComplete}
            />
            
            {/* Header Actions */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10 pointer-events-none">
                <div className="flex items-center gap-3 pointer-events-auto">
                    <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-white">
                        <Crop size={20} />
                    </div>
                    <h2 className="text-lg font-black text-white tracking-tight drop-shadow-lg">محرر الوسائط المتقدم</h2>
                </div>
                <button 
                  onClick={onClose}
                  className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl border border-white/10 text-white transition-all pointer-events-auto hover:rotate-90"
                >
                    <X size={20} />
                </button>
            </div>
          </div>

          {/* Sidebar Area: Controls */}
          <div className="w-full md:w-80 bg-card/40 border-l border-white/5 backdrop-blur-3xl p-8 flex flex-col gap-8 overflow-y-auto scrollbar-hide">
            
            {/* Aspect Ratios */}
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                 <Scaling size={12} /> {t('aspectRatio')}
               </label>
               <div className="grid grid-cols-2 gap-2">
                 {PRESETS.map(p => (
                   <button
                     key={p.label}
                     onClick={() => setAspect(p.value)}
                     className={cn(
                        "py-2.5 px-3 rounded-xl text-[11px] font-bold border transition-all text-center",
                        aspect === p.value 
                          ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                          : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                     )}
                   >
                     {p.label === 'Original' ? t('original') : p.label}
                   </button>
                 ))}
               </div>
            </div>

            {/* Rotation Controls */}
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                 <RotateCw size={12} /> {t('rotation')}
               </label>
               <div className="flex items-center gap-4">
                 <input 
                   type="range"
                   min="0"
                   max="360"
                   step="1"
                   value={rotation}
                   onChange={(e) => setRotation(Number(e.target.value))}
                   className="flex-1 accent-primary"
                 />
                 <span className="text-xs font-mono font-bold text-foreground w-8">{rotation}°</span>
               </div>
               <button 
                  onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  className="w-full py-3 bg-white/5 border border-white/5 rounded-xl text-[11px] font-bold text-muted-foreground hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <RotateCw size={14} /> {t('rotate90')}
                </button>
            </div>

            {/* Visual Effects */}
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                 <SlidersHorizontal size={12} /> {t('effects')}
               </label>
               <button 
                  onClick={() => setIsGrayscale(!isGrayscale)}
                  className={cn(
                    "w-full py-4 rounded-xl text-xs font-black transition-all border flex items-center justify-center gap-3",
                    isGrayscale 
                      ? "bg-white text-black border-white shadow-xl" 
                      : "bg-black/40 border-white/10 text-white/50 hover:text-white"
                  )}
                >
                   <div className={cn("w-5 h-5 rounded-full", isGrayscale ? "bg-black" : "bg-gradient-to-r from-red-500 via-green-500 to-blue-500")} />
                   {t('blackAndWhite')}
                </button>
            </div>

            {/* Final Action */}
            <div className="mt-auto pt-8 border-t border-white/5">
                <button 
                  onClick={handleConfirm}
                  disabled={processing}
                  className="w-full py-4 bg-primary text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                   {processing ? <ImageIcon size={20} className="animate-pulse" /> : <Check size={20} />}
                   {processing ? t('processing') : t('confirmEdit')}
                </button>
            </div>

          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}
