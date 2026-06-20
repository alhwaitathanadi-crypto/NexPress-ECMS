"use client";

import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  MoreVertical, 
  Calendar, 
  MessageSquare, 
  Paperclip,
  User as UserIcon,
  Circle,
  Trash2,
  CheckCircle2,
  Flag,
  UserPlus,
  X
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useMemo } from 'react';

import { cn } from '@/lib/utils';
import { Task, TaskStatus, TaskPriority } from '@/types/task';


interface TasksListViewProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  onBulkUpdate?: (taskIds: string[], data: Partial<Task>) => void;
  onBulkDelete?: (taskIds: string[]) => void;
  searchQuery?: string;
}

export default function TasksListView({ tasks, onTaskClick, onBulkUpdate, onBulkDelete, searchQuery = '' }: TasksListViewProps) {
  const t = useTranslations('Tasks');
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  const getPriorityValue = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return 4;
      case TaskPriority.HIGH: return 3;
      case TaskPriority.MEDIUM: return 2;
      case TaskPriority.LOW: return 1;
      default: return 0;
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return "text-red-500 bg-red-500/10";
      case TaskPriority.HIGH: return "text-orange-500 bg-orange-500/10";
      case TaskPriority.MEDIUM: return "text-primary bg-primary/10";
      case TaskPriority.LOW: return "text-blue-500 bg-blue-500/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return "bg-green-500";
      case TaskStatus.IN_PROGRESS: return "bg-blue-500";
      case TaskStatus.UNDER_REVIEW: return "bg-orange-500";
      case TaskStatus.CANCELLED: return "bg-red-500";
      default: return "bg-slate-400";
    }
  };

  // Group tasks by status
  const statuses = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.UNDER_REVIEW, TaskStatus.COMPLETED, TaskStatus.CANCELLED];

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => task.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        const pA = getPriorityValue(a.priority);
        const pB = getPriorityValue(b.priority);
        if (pA !== pB) return pB - pA;
        
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
  }, [tasks, searchQuery]);

  const toggleSelectTask = (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    setSelectedTaskIds(prev => 
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  return (
    <div className="p-6 space-y-8 relative min-h-full">
      {statuses.map(status => {
        const statusTasks = filteredTasks.filter(t => t.status === status);
        if (statusTasks.length === 0) return null;


        return (
          <div key={status} className="space-y-3">
              <div className="flex items-center gap-3 ps-2">
                <div className={cn("w-2 h-2 rounded-full", getStatusColor(status))} />
                <h3 className="font-bold text-xs uppercase tracking-widest flex-1 flex items-center gap-2">
                  {t(`status.${status.toLowerCase()}`)}
                  <span className="text-muted-foreground font-medium">({statusTasks.length})</span>
                </h3>
              <button className="text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100">
                <Plus size={16} />
              </button>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-sm divide-y divide-border overflow-hidden">
              {statusTasks.map(task => (
                <div 
                  key={task.id} 
                  className={cn(
                    "group flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-all cursor-pointer",
                    selectedTaskIds.includes(task.id) && "bg-primary/5 hover:bg-primary/10"
                  )}
                  onClick={() => onTaskClick?.(task)}
                >
                  <div 
                    className={cn(
                      "w-4 h-4 rounded border border-border flex items-center justify-center transition-all",
                      selectedTaskIds.includes(task.id) ? "bg-primary border-primary text-white scale-110" : "opacity-0 group-hover:opacity-100 hover:border-primary/50"
                    )}
                    onClick={(e) => toggleSelectTask(e, task.id)}
                  >
                    {selectedTaskIds.includes(task.id) && <CheckCircle2 size={12} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm truncate">{task.title}</span>
                      {task.tags?.map(tag => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-muted rounded font-bold text-muted-foreground whitespace-nowrap">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        {task.dueDate ? format(new Date(task.dueDate), 'MMM d') : 'No date'}
                      </div>
                      <div className="flex items-center gap-3">
                        {task.subTasks && task.subTasks.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Circle size={10} />
                            {task.subTasks.length} subtasks
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <MessageSquare size={12} />
                          {task.customFields?.commentCount || 0}
                        </div>
                        <div className="flex items-center gap-1">
                          <Paperclip size={12} />
                          {task.customFields?.attachmentCount || 0}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight",
                      getPriorityColor(task.priority)
                    )}>
                      {task.priority}
                    </div>
                    <div className="flex items-center -space-x-1.5">
                      {task.assignee ? (
                        <div className="w-7 h-7 rounded-full border-2 border-card bg-primary/20 flex items-center justify-center text-[10px] font-bold shadow-sm" title={task.assignee.fullName}>
                          {task.assignee.fullName.charAt(0)}
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-full border-2 border-card bg-muted flex items-center justify-center text-muted-foreground shadow-sm">
                          <UserIcon size={12} />
                        </div>
                      )}
                    </div>
                    <button className="p-1.5 hover:bg-muted rounded text-muted-foreground opacity-0 group-hover:opacity-100 transition-all">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Bulk Action Toolbar */}
      <AnimatePresence>
        {selectedTaskIds.length > 0 && (
          <motion.div
            initial={{ y: 100, x: '-50%', opacity: 0 }}
            animate={{ y: 0, x: '-50%', opacity: 1 }}
            exit={{ y: 100, x: '-50%', opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[110] flex items-center gap-6 px-6 py-4 bg-card border border-border rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl bg-card/80"
          >
            <div className="flex items-center gap-3 border-r border-border pr-6">
              <span className="flex items-center justify-center w-6 h-6 bg-primary text-white text-xs font-bold rounded-full shadow-lg shadow-primary/20">
                {selectedTaskIds.length}
              </span>
              <span className="text-sm font-bold">Selected</span>
              <button 
                onClick={() => setSelectedTaskIds([])}
                className="p-1 hover:bg-muted rounded-lg text-muted-foreground transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => onBulkUpdate?.(selectedTaskIds, { status: TaskStatus.COMPLETED })}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-muted rounded-xl transition-all text-xs font-bold group"
              >
                <CheckCircle2 size={16} className="group-hover:text-green-500 transition-colors" />
                Mark Completed
              </button>
              <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-muted rounded-xl transition-all text-xs font-bold group">
                <Flag size={16} className="group-hover:text-primary transition-colors" />
                Priority
              </button>
              <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-muted rounded-xl transition-all text-xs font-bold group">
                <UserPlus size={16} className="group-hover:text-primary transition-colors" />
                Assignee
              </button>
              <button 
                onClick={() => onBulkDelete?.(selectedTaskIds)}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all text-xs font-bold text-red-500/70"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
