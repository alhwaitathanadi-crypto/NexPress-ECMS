"use client";

import { X, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

interface EmbedModalProps {
  onClose: () => void;
  formId: string;
}

export default function EmbedModal({ onClose, formId }: EmbedModalProps) {
  const [targetType, setTargetType] = useState<'page' | 'post'>('page');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm anim-fade-in" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden anim-scale-in">
        <div className="p-8 border-b border-border flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-black text-[#1e293b] tracking-tight">Embed Form</h2>
            <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              Form ID: {formId}
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2.5 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Add to Existing Content */}
          <section className="space-y-6">
            <h3 className="text-sm font-black uppercase text-slate-400 tracking-widest">Add to Existing Content</h3>
            
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                  targetType === 'page' ? "border-primary bg-primary" : "border-slate-200"
                )}>
                  {targetType === 'page' && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <input type="radio" className="sr-only" checked={targetType === 'page'} onChange={() => setTargetType('page')} />
                <span className="text-sm font-bold text-slate-700">Page</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                  targetType === 'post' ? "border-primary bg-primary" : "border-slate-200"
                )}>
                  {targetType === 'post' && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <input type="radio" className="sr-only" checked={targetType === 'post'} onChange={() => setTargetType('post')} />
                <span className="text-sm font-bold text-slate-700">Post</span>
              </label>
            </div>

            <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all appearance-none">
              <option>Select a {targetType === 'page' ? 'Page' : 'Post'}</option>
            </select>

            <button className="w-full py-4 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl text-sm font-black transition-all hover:border-primary hover:bg-primary/5">
              Insert Form
            </button>
          </section>

          <hr className="border-slate-100" />

          {/* Create New Content */}
          <section className="space-y-6">
            <h3 className="text-sm font-black uppercase text-slate-400 tracking-widest">Create New</h3>
            
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="w-5 h-5 rounded-full border-2 border-primary bg-primary flex items-center justify-center">
                   <div className="w-2 h-2 bg-white rounded-full" />
                </div>
                <span className="text-sm font-bold text-slate-700">Page</span>
              </label>
            </div>

            <input 
              type="text"
              placeholder={`Enter ${targetType === 'page' ? 'Page' : 'Post'} Name`}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all"
            />

            <button className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl text-sm font-black transition-all hover:border-primary hover:bg-primary/5">
              Create
            </button>
          </section>

          <hr className="border-slate-100" />

          {/* Shortcode Section */}
          <section className="space-y-6">
            <h3 className="text-sm font-black uppercase text-slate-400 tracking-widest">Not Using the Block Editor?</h3>
            <p className="text-xs text-slate-500 font-medium">Copy and paste the shortcode within your page builder.</p>
            
            <div className="flex gap-4">
              <button className="flex-1 flex items-center justify-center gap-2 py-4 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl text-sm font-black transition-all hover:bg-slate-50">
                <Copy size={18} />
                Copy Shortcode
              </button>
              <a href="#" className="flex-1 flex items-center justify-center gap-2 py-4 text-primary text-sm font-black hover:underline transition-all">
                Learn more
                <ExternalLink size={14} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
