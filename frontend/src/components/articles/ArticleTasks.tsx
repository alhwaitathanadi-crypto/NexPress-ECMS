"use client";

import { format } from 'date-fns';
import { Plus, ListChecks, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';
import api from '@/services/api';
import { Task, TaskStatus, TaskPriority } from '@/types/task';


interface ArticleTasksProps {
  articleId: string;
}

export default function ArticleTasks({ articleId }: ArticleTasksProps) {
  const t = useTranslations('Tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (articleId) {
      api.get('/tasks', { params: { articleId } })
        .then(res => setTasks(res.data))
        .catch(err => console.error('Failed to fetch article tasks', err))
        .finally(() => setLoading(false));
    }
  }, [articleId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xl font-black flex items-center gap-2">
          <ListChecks className="text-primary" size={24} />
          {t('tasks') || 'Tasks'}
        </h3>
        <button className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-xl border border-primary/20 transition-all text-sm font-bold">
          <Plus size={16} />
          {t('addTask') || 'Add Task'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-muted-foreground font-medium">Loading article tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="col-span-full py-16 flex flex-col items-center justify-center gap-4 glass-card rounded-3xl text-center">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center text-muted-foreground">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <p className="text-lg font-bold">No tasks linked</p>
              <p className="text-sm text-muted-foreground">Use tasks to coordinate publishing, editing, or media for this article.</p>
            </div>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-primary/30 transition-all group cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-bold text-white arabic-kerning",
                  task.status === TaskStatus.COMPLETED ? "bg-green-500" : 
                  task.status === TaskStatus.UNDER_REVIEW ? "bg-orange-500" : "bg-primary"
                )}>
                  {task.status}
                </div>
                <div className="flex items-center -space-x-2">
                  {task.assignee ? (
                    <div className="w-6 h-6 rounded-full border-2 border-card bg-primary/20 flex items-center justify-center text-[8px] font-bold shadow-sm" title={task.assignee.fullName}>
                      {task.assignee.fullName.charAt(0)}
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-card bg-muted flex items-center justify-center text-muted-foreground shadow-sm">
                      <Clock size={10} />
                    </div>
                  )}
                </div>
              </div>
              <h4 className="font-bold text-base mb-3 group-hover:text-primary transition-colors">{task.title}</h4>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-primary/60" />
                  {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : 'No due date'}
                </span>
                <span className={cn(
                  "font-bold uppercase text-[9px]",
                  task.priority === TaskPriority.URGENT ? "text-red-500" : 
                  task.priority === TaskPriority.HIGH ? "text-orange-500" : "text-primary/60"
                )}>
                  {task.priority}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
