'use client';

import { NodeViewProps, NodeViewWrapper } from '@tiptap/react';
import { Plus, X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface ImageItem {
  src: string;
  alt?: string;
}

export default function ImageSliderView({ node, updateAttributes, getPos }: NodeViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const images = (node.attrs.images || []) as ImageItem[];

  const addImage = () => {
    if (typeof getPos === 'function') {
      window.dispatchEvent(new CustomEvent('tiptap-open-media-library', { 
        detail: { pos: getPos() } 
      }));
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    updateAttributes({
      images: newImages,
    });
    if (currentIndex >= newImages.length) {
      setCurrentIndex(Math.max(0, newImages.length - 1));
    }
  };

  const next = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <NodeViewWrapper className="image-slider-node my-6">
      <div className="relative group rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 min-h-[200px] flex flex-col items-center justify-center transition-all hover:border-blue-500/50">
        {images.length > 0 ? (
          <div className="relative w-full aspect-video">
            <Image 
              src={images[currentIndex]?.src || ''} 
              alt={images[currentIndex]?.alt || 'Slider Image'} 
              fill
              className="object-cover transition-opacity duration-300"
            />
            
            {/* Controls */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={next}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            {/* Remove Button */}
            <button
              onClick={() => removeImage(currentIndex)}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              title="إزالة هذه الصورة"
            >
              <X size={16} />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_: ImageItem, i: number) => (
                <div 
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    i === currentIndex ? 'bg-white w-4' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center p-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 mb-3 text-2xl">
              <ImageIcon />
            </div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">منزلق الصور (Slider)</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">أضف عدة صور للعرض بشكل جميل</p>
          </div>
        )}

        {/* Add Image Button */}
        <button 
          onClick={addImage}
          className="absolute bottom-4 right-4 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95 z-20"
          title="أضف صورة للمنزلق"
        >
          <Plus size={20} />
        </button>
      </div>
      
      <p className="text-[10px] text-gray-400 text-center mt-2 font-bold arabic-kerning">Image Slider Block</p>
    </NodeViewWrapper>
  );
}
