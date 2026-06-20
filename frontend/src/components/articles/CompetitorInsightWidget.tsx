'use client';

import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useMemo } from 'react';

interface CompetitorInsightWidgetProps {
  content: string;
  isRtl?: boolean;
}

export default function CompetitorInsightWidget({ content, isRtl }: CompetitorInsightWidgetProps) {
  const stats = useMemo(() => {
    const text = content.replace(/<[^>]*>/g, '').trim();
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const imageCount = (content.match(/<img/g) || []).length;
    const linkCount = (content.match(/<a /g) || []).length;

    // Targets based on "Elite News" standards (Competitor baselines)
    const targets = {
      words: 800,
      images: 4,
      links: 3
    };

    const improvements = [];
    if (wordCount < targets.words) {
      improvements.push(isRtl 
        ? `المقال يبدو قصيراً للمنافسة القوية (أقل من ${targets.words} كلمة)` 
        : `Content is shorter than top competitors (under ${targets.words} words)`);
    }
    if (imageCount < targets.images) {
      improvements.push(isRtl 
        ? 'تحتاج لزيادة عدد الصور لتعزيز تفاعل القراء' 
        : 'More visual assets recommended for better engagement');
    }
    if (linkCount < targets.links) {
      improvements.push(isRtl 
        ? 'الروابط الداخلية ضعيفة؛ اربط مقالك بمقالات أخرى' 
        : 'Internal linking is low; link to related stories');
    }

    return { wordCount, imageCount, linkCount, targets, improvements };
  }, [content, isRtl]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
          <BarChart3 size={14} />
        </div>
        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">
          {isRtl ? 'ذكاء تحليل المنافسين' : 'Competitor Insights'}
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {stats.improvements.length > 0 ? (
          stats.improvements.map((improvement, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: isRtl ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 p-3 bg-white/[0.03] border border-white/5 rounded-xl group hover:bg-primary/5 hover:border-primary/20 transition-all"
            >
              <div className="shrink-0 mt-0.5 text-amber-500 group-hover:text-primary transition-colors">
                <ChevronRight size={14} className={isRtl ? 'rotate-180' : ''} />
              </div>
              <p className="text-[11px] font-bold leading-relaxed">{improvement}</p>
            </motion.div>
          ))
        ) : (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
             <CheckCircle2 size={24} className="text-emerald-500 mx-auto mb-2" />
             <p className="text-[11px] font-black text-emerald-500">مقالك متكامل وينافس بقوة في النتائج الأولى!</p>
          </div>
        )}
      </div>

      <div className="pt-4 mt-2 border-t border-border flex items-center justify-between">
         <div className="flex items-center gap-1.5 opacity-50">
            <TrendingUp size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest pointer-events-none">Live Benchmark</span>
         </div>
         <span className="text-[9px] font-bold text-muted-foreground italic">Target: Elite News</span>
      </div>
    </div>
  );
}
