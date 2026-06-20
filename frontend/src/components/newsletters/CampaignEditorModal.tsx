'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Type, Sparkles } from 'lucide-react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

import api from '@/services/api';

import BlockEditor, { CampaignBlock } from './BlockEditor';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CampaignEditorModal({ isOpen, onClose }: Props) {
  const t = useTranslations('Newsletters');
  const qc = useQueryClient();
  const [subject, setSubject] = useState('');
  const [blocks, setBlocks] = useState<CampaignBlock[]>([]);

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/newsletters/campaigns', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] });
      toast.success(t('success'));
      onClose();
      setSubject('');
      setBlocks([]);
    },
    onError: () => toast.error(t('errors.createFailed')),
  });

  // Removed early return so AnimatePresence can track exit
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-20 px-4 md:pt-[5vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-[95vw] md:w-full max-w-5xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/20 dark:border-white/5 overflow-hidden flex flex-col max-h-[85vh] min-w-[320px]"
        >
          {/* Modal Header */}
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900 z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl text-indigo-600 dark:text-indigo-400">
                <Plus className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold">{t('newCampaign.title')}</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-gray-50/30 dark:bg-gray-900/30">
            {/* Subject Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Type className="w-4 h-4" />
                {t('newCampaign.subjectLabel')}
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Weekly Tech Roundup - March 2026"
                className="w-full px-5 py-4 bg-white dark:bg-gray-800 border-none rounded-2xl text-lg font-semibold shadow-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              />
            </div>

            {/* Block Editor Section */}
            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Campaign Content Designer
              </label>
              <BlockEditor 
                blocks={blocks} 
                onChange={setBlocks} 
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-6 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <button
              onClick={() => {}}
              className="flex items-center gap-2 px-6 py-3 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl font-semibold transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-5 h-5" />
              AI Assistant
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={onClose}
                className="px-6 py-3 text-gray-400 font-bold hover:text-gray-600 transition-colors"
              >
                {t('newCampaign.cancel')}
              </button>
              <button
                onClick={() => createMutation.mutate({ 
                  subject, 
                  content: 'Newsletter Body', // Legacy fallback
                  designConfig: { blocks } 
                })}
                disabled={!subject || blocks.length === 0 || createMutation.isPending}
                className="flex items-center gap-2 px-10 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 dark:shadow-none hover:scale-[1.02] active:scale-[0.98]"
              >
                <Save className="w-5 h-5" />
                {t('newCampaign.saveDraft')}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}

// Helper icons inside the modal require imports
