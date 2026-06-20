"use client";

import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, ArrowRight, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';
import api from '@/services/api';
import { Task, TaskStatus, TaskPriority } from '@/types/task';


export default function MyTasksWidget() {
  const t = useTranslations('Tasks');
  const locale = useLocale();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch top 5 tasks assigned to the current user
    api.get('/tasks', { params: { limit: 5, status: 'TODO,IN_PROGRESS' } })
      .then(res => setTasks(res.data))
      .catch(err => console.error('Failed to fetch my tasks', err))
      .finally(() => setLoading(false));
  }, []);

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return "text-red-500 bg-red-500/10";
      case TaskPriority.HIGH: return "text-orange-500 bg-orange-500/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  return (
    <div className="card-flexible group h-full">
      <div className="flex items-center justify-between p-6 bg-muted/30 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <ListChecks className="text-primary" size={20} />
          <h2 className="text-lg font-black uppercase tracking-wider">{t('myTasks')}</h2>
        </div>
        <Link href="/dashboard/tasks" className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
          {t('viewAll')}
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="flex-1 divide-y divide-border overflow-y-auto max-h-[400px] custom-scrollbar">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground font-medium">Loading your tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-8 flex flex-col items-center justify-center gap-4 text-center my-6">
            <div className="w-14 h-14 bg-muted/50 rounded-2xl flex items-center justify-center text-muted-foreground/50">
              <CheckCircle2 size={28} />
            </div>
            <p className="text-sm font-bold text-muted-foreground">{t('empty')}</p>
            <Link href="/dashboard/tasks" className="mt-2 bg-primary/10 text-primary px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-primary/20 transition-colors">
              {t('tasksCenter')}
            </Link>
          </div>
        ) : (
          tasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 hover:bg-muted/50 transition-all group cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "mt-1 w-2 h-2 rounded-full",
                  task.status === TaskStatus.TODO ? "bg-slate-400" : "bg-primary shadow-[0_0_8px_rgba(56,189,248,0.5)]"
                )} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{task.title}</h4>
                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground font-medium">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No date'}
                    </span>
                    <span className={cn(
                      "px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter",
                      getPriorityColor(task.priority)
                    )}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
