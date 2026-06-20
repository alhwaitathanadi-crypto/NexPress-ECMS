"use client";

import { X, Check, Loader2, ZoomIn, Scissors, Maximize, Square, RectangleHorizontal, Smartphone } from 'lucide-react';
import { useState, useCallback } from 'react';
import Cropper, { Point, Area } from 'react-easy-crop';

import { cn } from '@/lib/utils';
import api from '@/services/api';

import Portal from './Portal';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetId: string;
  imageUrl: string;
  onSelect: (url: string) => void;
}

export default function ImageEditorModal({ isOpen, onClose, assetId, imageUrl, onSelect }: ImageEditorModalProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number | undefined>(16 / 9);
  const [targetWidth, setTargetWidth] = useState<string>('');
  const [targetHeight, setTargetHeight] = useState<string>('');
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [loading, setLoading] = useState(false);

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    setLoading(true);
    try {
      const response = await api.post(`/media/${assetId}/crop`, {
        x: croppedAreaPixels.x,
        y: croppedAreaPixels.y,
        width: croppedAreaPixels.width,
        height: croppedAreaPixels.height,
        targetWidth: targetWidth ? parseInt(targetWidth) : undefined,
        targetHeight: targetHeight ? parseInt(targetHeight) : undefined,
      });
      onSelect(response.data.url);
      onClose();
    } catch (e) {
      console.error('Crop failed', e);
      alert('Failed to crop image');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl transition-all duration-300">
        <div className="bg-card border border-border rounded-[32px] w-full max-w-2xl flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden motion-safe:animate-in motion-safe:zoom-in-95 duration-300">
          
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border bg-card/80 sticky top-0 z-10 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl text-primary">
                <Scissors size={20} />
              </div>
              <h2 className="text-xl font-black text-foreground arabic-kerning">قص وتعديل الصورة</h2>
            </div>
            <button onClick={onClose} className="p-2.5 hover:bg-muted rounded-2xl transition-all border border-border active:scale-95">
              <X size={20} className="text-foreground" />
            </button>
          </div>
  
          {/* Cropper Area */}
          <div className="relative h-[400px] w-full bg-black">
            <Cropper
              image={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${imageUrl}`}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
  
          {/* Controls */}
          <div className="p-6 space-y-6 bg-card/50 border-t border-border overflow-y-auto max-h-[40vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-black text-muted-foreground arabic-kerning">
                  <span className="flex items-center gap-2"><ZoomIn size={14}/> التقريب</span>
                  <span className="font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-md">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>
  
              <div className="space-y-3">
                <span className="text-xs font-black text-muted-foreground arabic-kerning block">أبعاد القص</span>
                <div className="flex gap-2">
                  {[
                    { label: '16:9', value: 16 / 9, icon: RectangleHorizontal },
                    { label: '1:1', value: 1, icon: Square },
                    { label: '4:3', value: 4 / 3, icon: Smartphone },
                    { label: 'حر', value: undefined, icon: Maximize },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setAspect(item.value)}
                      className={cn(
                        "flex-1 flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all active:scale-95",
                        aspect === item.value 
                          ? "bg-primary/20 border-primary text-primary" 
                          : "bg-muted border-border text-muted-foreground hover:bg-muted/80"
                      )}
                    >
                      <item.icon size={14} />
                      <span className="text-[10px] font-bold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
  
            <div className="space-y-3">
              <span className="text-xs font-black text-muted-foreground arabic-kerning block">أبعاد مخصصة (اختياري)</span>
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <input
                    type="number"
                    placeholder="العرض (px)"
                    value={targetWidth}
                    onChange={(e) => setTargetWidth(e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none transition-all text-foreground arabic-kerning"
                  />
                </div>
                <div className="flex-1 relative">
                  <input
                    type="number"
                    placeholder="الطول (px)"
                    value={targetHeight}
                    onChange={(e) => setTargetHeight(e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none transition-all text-foreground arabic-kerning"
                  />
                </div>
              </div>
            </div>
  
            <div className="flex gap-4">
              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-6 py-3.5 bg-muted hover:bg-muted/80 rounded-[18px] font-bold transition-all border border-border disabled:opacity-50 text-foreground"
              >
                إلغاء التعديل
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 px-6 py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-[18px] font-bold transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 ring-1 ring-white/10"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                <span className="arabic-kerning">حفظ وتطبيق</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
