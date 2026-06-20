"use client";

import { X } from 'lucide-react';

import { cn } from '@/lib/utils';

interface EditorPreferencesModalProps {
  onClose: () => void;
  preferences: {
    compactView: boolean;
    showFieldIds: boolean;
  };
  onUpdate: (prefs: { compactView: boolean; showFieldIds: boolean }) => void;
}

export default function EditorPreferencesModal({ onClose, preferences, onUpdate }: EditorPreferencesModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm anim-fade-in" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden anim-scale-in">
        {/* Header with Circular Close Button */}
        <div className="p-8 pb-4 flex items-center justify-center relative">
          <button 
            onClick={onClose}
            className="absolute left-8 top-8 w-11 h-11 bg-slate-50 hover:bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all border border-slate-100 shadow-sm group"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
          
          <h2 className="text-3xl font-black text-[#1e293b] tracking-tight mt-2">Editor Preferences</h2>
        </div>

        <div className="p-10 space-y-12 pb-16">
          {/* Compact View Row */}
          <div className="flex items-center gap-8 group">
            {/* iOS Style Toggle */}
            <button 
              onClick={() => onUpdate({ ...preferences, compactView: !preferences.compactView })}
              className={cn(
                "w-16 h-8 rounded-full transition-all flex items-center px-1.5 shrink-0 relative",
                preferences.compactView ? "bg-[#5b7290]" : "bg-[#adb9ca]"
              )}
            >
              <div className={cn(
                "w-6 h-6 bg-white rounded-full shadow-md transition-all",
                preferences.compactView ? "translate-x-7" : "translate-x-0"
              )} />
            </button>
            
            <div className="space-y-1">
               <h3 className="font-black text-slate-800 text-xl tracking-tight">Compact View</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[280px]">
                 Simplify the preview of form fields for a more streamlined editing experience.
               </p>
            </div>
          </div>

          {/* Show Field IDs Row */}
          <div className="flex items-center gap-8 group">
            <button 
              onClick={() => onUpdate({ ...preferences, showFieldIds: !preferences.showFieldIds })}
              className={cn(
                "w-16 h-8 rounded-full border-2 transition-all flex items-center px-1 shrink-0 relative",
                preferences.showFieldIds ? "bg-[#5b7290] border-[#5b7290]" : "bg-white border-[#5b7290]"
              )}
            >
              <div className={cn(
                "w-5 h-5 rounded-full shadow-sm transition-all",
                preferences.showFieldIds ? "translate-x-8 bg-white" : "translate-x-0 bg-[#5b7290]"
              )} />
            </button>
            
            <div className="space-y-1">
               <h3 className="font-black text-slate-800 text-xl tracking-tight">Show Field IDs</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed">
                 Show the ID of each field in Compact View.
               </p>
            </div>
          </div>
        </div>

        {/* Footer with Rounded Close Button */}
        <div className="px-10 py-8 bg-white border-t border-slate-50 flex justify-start">
           <button 
             onClick={onClose}
             className="px-10 py-5 bg-white border border-slate-200 text-[#1e293b] rounded-[24px] text-lg font-black hover:bg-slate-50 transition-all shadow-sm active:scale-95"
           >
             Close
           </button>
        </div>
      </div>
    </div>
  );
}
