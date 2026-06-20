"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  MoreHorizontal, 
  Calendar, 
  Paperclip,
  User as UserIcon,
  CheckCircle2,
  Flag,
  Tag,
  Plus,
  Send
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';
import taskService from '@/services/task.service';
import { Task, TaskStatus, TaskPriority } from '@/types/task';

import DatePicker from './DatePicker';
import UserSelector from './UserSelector';


interface TaskDetailDrawerProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: (task: Task) => void;
}

export default function TaskDetailDrawer({ task, isOpen, onClose, onUpdate }: TaskDetailDrawerProps) {
  useTranslations('Tasks');
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'activity'>('details');
  const [comment, setComment] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!task) return null;

  const handleUpdate = async (data: Partial<Task>) => {
    try {
      setIsUpdating(true);
      const updatedTask = await taskService.updateTask(task.id, data);
      onUpdate?.(updatedTask);
    } catch (error) {
      console.error('Failed to update task', error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[600px] bg-card shadow-2xl z-50 border-l border-border flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase tracking-tighter",
                  task.status === TaskStatus.COMPLETED ? "bg-green-500" : 
                  task.status === TaskStatus.UNDER_REVIEW ? "bg-orange-500" : "bg-primary"
                )}>
                  {task.status}
                </div>
                <span className="text-xs text-muted-foreground font-mono">{task.id.split('-')[0]}</span>
                {isUpdating && <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground transition-colors">
                  <MoreHorizontal size={18} />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-red-500 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-8">
                {/* Title */}
                <h2 
                  className="text-2xl font-bold mb-6 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-lg p-1" 
                  contentEditable 
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const newTitle = e.currentTarget.textContent;
                    if (newTitle && newTitle !== task.title) {
                      handleUpdate({ title: newTitle });
                    }
                  }}
                >
                  {task.title}
                </h2>

                {/* Grid Info */}
                <div className="grid grid-cols-2 gap-y-6 gap-x-12 mb-8">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                      <UserIcon size={12} /> Assignee
                    </label>
                    <UserSelector 
                      selectedUserId={task.assigneeId} 
                      onSelect={(userId) => handleUpdate({ assigneeId: userId })} 
                      className="border-none bg-transparent hover:bg-muted/50 p-0"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                      <Flag size={12} /> Priority
                    </label>
                    <div className="flex gap-1.5 flex-wrap">
                      {[TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.URGENT].map(p => (
                        <button
                          key={p}
                          onClick={() => handleUpdate({ priority: p })}
                          className={cn(
                            "px-2 py-1 rounded text-[9px] font-bold border transition-all uppercase tracking-tighter",
                            task.priority === p 
                              ? "bg-primary text-white border-primary shadow-sm" 
                              : "bg-muted/50 border-border text-muted-foreground hover:border-muted-foreground/50"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                      <Calendar size={12} /> Due Date
                    </label>
                    <DatePicker 
                      selectedDate={task.dueDate ? new Date(task.dueDate) : undefined} 
                      onSelect={(date) => handleUpdate({ dueDate: date?.toISOString() })}
                      className="border-none bg-transparent hover:bg-muted/50 p-0"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                      <Tag size={12} /> Status
                    </label>
                    <div className="flex gap-1.5 flex-wrap">
                      {[TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.UNDER_REVIEW, TaskStatus.COMPLETED].map(s => (
                        <button
                          key={s}
                          onClick={() => handleUpdate({ status: s })}
                          className={cn(
                            "px-2 py-1 rounded text-[9px] font-bold border transition-all uppercase tracking-tighter",
                            task.status === s 
                              ? "bg-primary text-white border-primary shadow-sm" 
                              : "bg-muted/50 border-border text-muted-foreground hover:border-muted-foreground/50"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-border flex items-center gap-6 mb-6">
                  {(['details', 'comments', 'activity'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "pb-3 text-sm font-bold capitalize transition-all relative",
                        activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tab}
                      {activeTab === tab && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                {activeTab === 'details' && (
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="font-bold text-sm">Description</label>
                      <div className="min-h-[150px] p-4 bg-muted/30 rounded-2xl border border-border text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" contentEditable suppressContentEditableWarning>
                        {task.description || 'No description provided.'}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-sm flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-primary" /> Subtasks
                        </label>
                        <button className="text-[10px] font-bold text-primary hover:underline transition-all flex items-center gap-1">
                          <Plus size={12} /> ADD SUBTASK
                        </button>
                      </div>
                      <div className="space-y-2">
                        {task.subTasks?.map(subtask => (
                          <div key={subtask.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl hover:bg-muted/30 transition-all cursor-pointer group">
                             <input type="checkbox" checked={subtask.status === TaskStatus.COMPLETED} readOnly className="rounded border-border text-primary focus:ring-primary" />
                             <span className={cn("text-sm transition-all", subtask.status === TaskStatus.COMPLETED && "line-through text-muted-foreground")}>
                               {subtask.title}
                             </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-sm flex items-center gap-2">
                          <Paperclip size={16} className="text-primary" /> Attachments
                        </label>
                        <button className="text-[10px] font-bold text-primary hover:underline transition-all flex items-center gap-1">
                          <Plus size={12} /> ATTACH FILE
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {/* Placeholder for attachments */}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div className="space-y-6">
                    {/* Comments list will go here */}
                    <div className="text-center py-12 text-muted-foreground italic text-sm">
                      No comments yet. Be the first to start a conversation!
                    </div>
                  </div>
                )}

                {activeTab === 'activity' && (
                  <div className="space-y-4">
                    {/* Activity log will go here */}
                    <div className="text-center py-12 text-muted-foreground italic text-sm">
                      Activity log loading...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Comment input */}
            <div className="p-6 border-t border-border bg-card">
              <div className="relative group">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ask a question or post an update..."
                  className="w-full bg-muted border border-border rounded-2xl p-4 pe-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none h-24"
                />
                <button 
                  className={cn(
                    "absolute pe-3 bottom-3 p-2 rounded-xl transition-all",
                    comment.trim() ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110" : "text-muted-foreground bg-muted"
                  )}
                  disabled={!comment.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
