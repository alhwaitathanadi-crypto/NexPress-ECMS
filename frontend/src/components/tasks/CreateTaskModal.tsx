"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Calendar, 
  Plus,
  UserPlus
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

import { cn } from '@/lib/utils';
import taskService from '@/services/task.service';
import { Task, TaskStatus, TaskPriority, TaskType } from '@/types/task';

import DatePicker from './DatePicker';
import UserSelector from './UserSelector';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (task: Task) => void;
  defaultListId?: string;
}

export default function CreateTaskModal({ isOpen, onClose, onCreated, defaultListId }: CreateTaskModalProps) {
  const t = useTranslations('Tasks');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [listId, setListId] = useState(defaultListId || '');
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [status] = useState<TaskStatus>(TaskStatus.TODO);
  const [type, setType] = useState<TaskType>(TaskType.GENERAL);
  const [assigneeId, setAssigneeId] = useState<string | undefined>(undefined);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  // Reset form when opened with new defaultListId
  useEffect(() => {
    if (defaultListId) setListId(defaultListId);
  }, [defaultListId, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !listId) return;

    try {
      setLoading(true);
      const newTask = await taskService.createTask({
        title,
        description,
        listId,
        priority,
        status,
        type,
        assigneeId,
        dueDate: dueDate?.toISOString(),
      });
      onCreated(newTask);
      onClose();
      // Reset form
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Failed to create task', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-background/98 backdrop-blur-2xl overflow-hidden flex flex-col"
        >
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            {/* Top Navigation Bar */}
            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-muted/20 shrink-0">
              <div className="flex items-center gap-4">
                <button 
                  type="button"
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"
                >
                  <X size={20} />
                </button>
                <div className="h-4 w-[1px] bg-border mx-2" />
                <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Plus size={14} className="text-primary" />
                  {t('newTask')}
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  disabled={loading || !title.trim() || !listId}
                  className={cn(
                    "px-6 py-2 rounded-xl text-sm font-bold text-white shadow-lg transition-all",
                    loading || !title.trim() || !listId 
                      ? "bg-primary/50 cursor-not-allowed" 
                      : "bg-primary hover:scale-105 active:scale-95 shadow-primary/20"
                  )}
                >
                  {loading ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* Main Drafting Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-4xl mx-auto px-8 md:px-16 py-16 space-y-16"
                >
                  {/* Large Title Input */}
                  <div className="space-y-6">
                    <label className="text-[11px] font-black uppercase tracking-[0.3em] text-primary/60 ml-1">Task Title</label>
                    <input
                      autoFocus
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="What are we working on?"
                      className="w-full bg-transparent border-none p-0 text-5xl md:text-6xl font-black placeholder:text-muted-foreground/20 focus:ring-0 focus:outline-none caret-primary"
                      required
                    />
                  </div>

                  {/* Description Area */}
                  <div className="space-y-6">
                    <label className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 ml-1">Context & Details</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Add requirements, links, or any relevant information..."
                      className="w-full bg-transparent border-none p-0 text-xl leading-relaxed placeholder:text-muted-foreground/20 focus:ring-0 focus:outline-none resize-none min-h-[500px]"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Properties Sidebar */}
              <div className="w-[380px] border-l border-border bg-muted/5 overflow-y-auto hidden lg:block shrink-0 p-8 custom-scrollbar">
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-12"
                >
                  {/* Priority */}
                  <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80">Priority Level</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.URGENT].map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPriority(p)}
                          className={cn(
                            "px-3 py-3 rounded-xl text-[10px] font-black border transition-all uppercase tracking-tighter",
                            priority === p 
                              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                              : "bg-background border-border text-muted-foreground hover:border-muted-foreground/30 hover:bg-muted/50"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Task Type */}
                  <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80">Work Category</label>
                    <div className="flex flex-wrap gap-2">
                      {[TaskType.GENERAL, TaskType.ARTICLE, TaskType.PUBLISH, TaskType.FIX, TaskType.VIDEO, TaskType.PHOTO, TaskType.REVIEW].map(ty => (
                        <button
                          key={ty}
                          type="button"
                          onClick={() => setType(ty)}
                          className={cn(
                            "px-4 py-2.5 rounded-xl text-[10px] font-black border transition-all uppercase tracking-tighter",
                            type === ty 
                              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                              : "bg-background border-border text-muted-foreground hover:border-muted-foreground/30 hover:bg-muted/50"
                          )}
                        >
                          {ty}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Assignee */}
                  <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80">Owner</label>
                    <UserSelector selectedUserId={assigneeId} onSelect={setAssigneeId} />
                  </div>

                  {/* Due Date */}
                  <div className="space-y-4">
                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/80">Deadline</label>
                    <DatePicker selectedDate={dueDate} onSelect={setDueDate} />
                  </div>

                  <div className="pt-8 border-t border-border mt-12 opacity-50">
                    <div className="flex items-center gap-3 text-muted-foreground text-[11px] font-bold">
                      <Calendar size={14} />
                      <span className="uppercase tracking-widest">Workspace: {listId ? 'Selected List' : 'Default'}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
