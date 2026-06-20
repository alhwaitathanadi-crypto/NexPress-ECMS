'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Lightbulb,
  BarChart3,
  ArrowRightLeft,
  Settings,
  Sparkles,
  Target
} from 'lucide-react';
import React, { useState } from 'react';

import { cn } from '@/lib/utils';

interface SEOScore {
  total: number;
  keywordDensity: number;
  titleOptimization: number;
  metaDescription: number;
  headingsStructure: number;
  internalLinks: number;
  imageOptimization: number;
  readability: number;
}

interface DeepAnalysisResult {
  contentGap: string[];
  suggestions: string[];
  topKeywords: string[];
}

interface SEOIntelligenceProps {
  score: SEOScore;
  isLoading?: boolean;
  onRunDeepAnalysis: () => void;
  deepAnalysisResult?: DeepAnalysisResult | null;
}

export function SEOIntelligence({ 
  score, 
  isLoading, 
  onRunDeepAnalysis, 
  deepAnalysisResult 
}: SEOIntelligenceProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'checklist' | 'ai'>('checklist');

  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-emerald-400';
    if (value >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getScoreBg = (value: number) => {
    if (value >= 80) return 'bg-emerald-500/10';
    if (value >= 50) return 'bg-amber-500/10';
    return 'bg-rose-500/10';
  };

  const rules = [
    { id: 'kw', label: 'كثافة الكلمة المفتاحية', value: score.keywordDensity, max: 20 },
    { id: 'title', label: 'تحسين العنوان', value: score.titleOptimization, max: 20 },
    { id: 'meta', label: 'الوصف التعريفي (Meta)', value: score.metaDescription, max: 15 },
    { id: 'headings', label: 'هيكلية العناوين (H1-H3)', value: score.headingsStructure, max: 15 },
    { id: 'links', label: 'الروابط الداخلية', value: score.internalLinks, max: 10 },
    { id: 'images', label: 'تحسين الصور (Alt Text)', value: score.imageOptimization, max: 10 },
    { id: 'readability', label: 'سهولة القراءة والطول', value: score.readability, max: 10 },
  ];

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-500 hover:border-primary/20">
      {/* Premium Header */}
      <div className="p-6 flex items-center justify-between relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-50" />
        
        <div className="flex items-center gap-5 relative z-10">
          <div className={cn(
            "w-20 h-20 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-500 group-hover:scale-105",
            getScoreBg(score.total)
          )}>
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: `${score.total}%` }}
              className={cn("absolute bottom-0 left-0 right-0 opacity-20", getScoreColor(score.total).replace('text-', 'bg-'))}
            />
            <span className={cn("text-3xl font-black relative z-10 font-mono tracking-tighter", getScoreColor(score.total))}>
              {score.total}
            </span>
            <span className="text-[8px] font-black uppercase tracking-widest opacity-40 -mt-1">Rank Score</span>
          </div>
          
          <div>
            <div className="flex items-center gap-2 mb-1">
                <Target size={14} className="text-primary" />
                <h4 className="text-base font-black text-white">SEO Intelligence</h4>
            </div>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em] opacity-60">NexPress Enterprise AI v2.0</p>
          </div>
        </div>

        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5 group relative z-10"
        >
          <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
            <ChevronDown size={20} className="text-slate-400 group-hover:text-white" />
          </motion.div>
        </button>
      </div>

      {/* Mini Progress Bar (Visible when collapsed) */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-6 pb-6 flex gap-1.5 h-1.5"
          >
            {rules.map((rule) => (
              <div 
                key={rule.id} 
                className={cn(
                  "flex-1 rounded-full transition-all duration-700",
                  rule.value > 0 ? getScoreColor(score.total).replace('text-', 'bg-') : "bg-white/5"
                )} 
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Interface */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="overflow-hidden border-t border-white/5"
          >
            <div className="p-1">
                {/* Tabs */}
                <div className="flex p-1 bg-white/5 rounded-2xl mb-4 mx-5 mt-4">
                    <button 
                        onClick={() => setActiveTab('checklist')}
                        className={cn(
                            "flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2",
                            activeTab === 'checklist' ? "bg-white/10 text-white shadow-lg" : "text-muted-foreground hover:text-white"
                        )}
                    >
                        <Settings size={12} /> التحليل التقني
                    </button>
                    <button 
                        onClick={() => setActiveTab('ai')}
                        className={cn(
                            "flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2",
                            activeTab === 'ai' ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-white"
                        )}
                    >
                        <Sparkles size={12} /> الذكاء الاصطناعي
                    </button>
                </div>

                <div className="px-6 pb-8">
                    {activeTab === 'checklist' ? (
                        <div className="space-y-4">
                            {rules.map((rule) => (
                                <div key={rule.id} className="space-y-2 group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {rule.value > 0 ? (
                                            <CheckCircle2 size={16} className="text-emerald-400" />
                                            ) : (
                                            <AlertCircle size={16} className="text-rose-500/50 group-hover:text-rose-500 transition-colors" />
                                            )}
                                            <span className={cn("text-[11px] font-bold transition-colors", rule.value > 0 ? "text-slate-200" : "text-slate-500 group-hover:text-slate-400")}>
                                                {rule.label}
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-black font-mono opacity-40">{rule.value}/{rule.max}</span>
                                    </div>
                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(rule.value / rule.max) * 100}%` }}
                                            className={cn("h-full rounded-full", rule.value > 0 ? "bg-primary/40" : "bg-transparent")}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <button 
                                onClick={onRunDeepAnalysis}
                                disabled={isLoading}
                                className="w-full relative py-4 bg-gradient-to-r from-primary to-indigo-600 rounded-2xl overflow-hidden group shadow-xl shadow-primary/10 disabled:opacity-50"
                            >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="flex items-center justify-center gap-3 relative z-10 text-white">
                                    {isLoading ? (
                                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                            <Zap size={18} />
                                        </motion.div>
                                    ) : (
                                        <Zap size={18} className="fill-white" />
                                    )}
                                    <span className="text-xs font-black uppercase tracking-widest">{isLoading ? "جاري مسح الويب..." : "تحليل المنافسين ومكامن النقص"}</span>
                                </div>
                            </button>

                            {deepAnalysisResult ? (
                                <div className="space-y-4">
                                    {/* Content Gaps */}
                                    <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-5 space-y-4">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-amber-400 uppercase tracking-[0.2em]">
                                            <Search size={14} /> فجوات في المحتوى (Content Gaps)
                                        </div>
                                        <div className="grid gap-2">
                                            {deepAnalysisResult.contentGap.map((gap, i) => (
                                                <div key={i} className="text-[11px] text-slate-300 bg-white/5 p-3 rounded-xl border border-white/5 flex gap-3 items-start">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                                                    {gap}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* AI Suggestions */}
                                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 space-y-4">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                                            <Lightbulb size={14} /> توصيات لرفع التصنيف
                                        </div>
                                        <div className="grid gap-2">
                                            {deepAnalysisResult.suggestions.map((s, i) => (
                                                <div key={i} className="text-[11px] text-slate-300 bg-white/5 p-3 rounded-xl border border-white/5 flex gap-3 items-start">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                                                    {s}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-10 opacity-40">
                                    <Sparkles size={32} className="mx-auto mb-3 text-slate-500" />
                                    <p className="text-[10px] font-black uppercase tracking-widest leading-loose">
                                        قم ببدء التحليل للحصول على رؤى<br />خارج الصندوق باستخدام Gemini
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Footer Stats */}
                    <div className="grid grid-cols-2 gap-3 pt-6 mt-6 border-t border-white/5">
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-2 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <BarChart3 size={24} />
                            </div>
                            <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60 tracking-wider">نقاط السيو</span>
                            <span className="text-lg font-black text-white font-mono">{rules.reduce((acc, curr) => acc + curr.value, 0)}/100</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-2 relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <ArrowRightLeft size={24} />
                            </div>
                            <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60 tracking-wider">الربط الشبكي</span>
                            <span className="text-xs font-black text-emerald-400">{score.internalLinks > 0 ? "متكامل" : "بحاجة لروابط"}</span>
                        </div>
                    </div>
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
