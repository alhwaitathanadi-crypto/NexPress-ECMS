"use client";

import { 
  List as ListIcon, 
  LayoutGrid as BoardIcon, 
  Plus, 
  Search, 
  Filter,
  MoreVertical
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';

import CreateTaskModal from '@/components/tasks/CreateTaskModal';
import TaskDetailDrawer from '@/components/tasks/TaskDetailDrawer';
import TasksBoardView from '@/components/tasks/TasksBoardView';
import TasksListView from '@/components/tasks/TasksListView';
import TasksSubSidebar from '@/components/tasks/TasksSubSidebar';
import { useSocket } from '@/context/SocketContext';
import { cn } from '@/lib/utils';
import taskService from '@/services/task.service';
import { Task, TaskStatus } from '@/types/task';


export default function TasksPage() {
  const t = useTranslations('Tasks');
  const { socket } = useSocket();
  const [view, setView] = useState<'list' | 'board'>('list');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string | undefined>();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const query = selectedListId ? { listId: selectedListId } : {};
      const data = await taskService.getTasks(query);
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  }, [selectedListId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (socket) {
      const handleTaskUpdate = () => {
        // Refresh tasks or update local state
        fetchTasks();
      };

      socket.on('task_updated', handleTaskUpdate);
      socket.on('task_status_changed', handleTaskUpdate);
      socket.on('task_assigned', handleTaskUpdate);

      return () => {
        socket.off('task_updated', handleTaskUpdate);
        socket.off('task_status_changed', handleTaskUpdate);
        socket.off('task_assigned', handleTaskUpdate);
      };
    }
  }, [socket, fetchTasks]);

  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleCreateTask = () => {
    if (!selectedListId) {
      alert(t('selectList'));
      return;
    }
    setIsCreateModalOpen(true);
  };

  const onTaskCreated = (newTask: Task) => {
    setTasks(prev => [newTask, ...prev]);
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      // Optimistic update
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      await taskService.updateTaskStatus(taskId, newStatus);
    } catch (error) {
      console.error('Failed to update task status', error);
      fetchTasks(); // Rollback
    }
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    setSelectedTask(updatedTask);
  };



  const handleBulkUpdate = async (taskIds: string[], data: Partial<Task>) => {
    try {
      // Optimistic update
      setTasks(prev => prev.map(t => taskIds.includes(t.id) ? { ...t, ...data } : t));
      if (data.status) {
        await taskService.bulkUpdateStatus(taskIds, data.status);
      } else {
        // Generic bulk update (multiple calls if no bulk endpoint for other fields)
        await Promise.all(taskIds.map(id => taskService.updateTask(id, data)));
      }
    } catch (error) {
      console.error('Failed bulk update', error);
      fetchTasks();
    }
  };

  const handleBulkDelete = async (taskIds: string[]) => {
    if (!confirm(`Are you sure you want to delete ${taskIds.length} tasks?`)) return;
    try {
      // Optimistic delete
      setTasks(prev => prev.filter(t => !taskIds.includes(t.id)));
      await taskService.bulkDelete(taskIds);
    } catch (error) {
      console.error('Failed bulk delete', error);
      fetchTasks();
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Hierarchy Sub-Sidebar */}
      <TasksSubSidebar onSelectList={handleSelectList} selectedListId={selectedListId} />

      <div className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-border bg-card/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
            </div>
            <button 
              onClick={handleCreateTask}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2 px-6 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
            >
              <Plus size={18} />
              <span>{t('newTask')}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-1 bg-muted p-1 rounded-xl border border-border w-full sm:w-auto">
              <button 
                onClick={() => setView('list')}
                className={cn(
                  "flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  view === 'list' ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <ListIcon size={14} />
                {t('listView')}
              </button>
              <button 
                onClick={() => setView('board')}
                className={cn(
                  "flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  view === 'board' ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <BoardIcon size={14} />
                {t('boardView')}
              </button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative group flex-1 sm:flex-none">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
                <input 
                  type="text" 
                  placeholder={t('searchTasks')} 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-muted border border-border rounded-xl py-2 pr-10 pl-4 text-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all font-sans"
                />
              </div>
              <button className="p-2 bg-muted border border-border rounded-xl text-muted-foreground hover:text-primary transition-colors">
                <Filter size={18} />
              </button>
              <button className="p-2 bg-muted border border-border rounded-xl text-muted-foreground hover:text-primary transition-colors">
                <MoreVertical size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {loading ? (
            <div className="h-full flex items-center justify-center text-muted-foreground font-medium animate-pulse">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center">
                <ListIcon size={32} />
              </div>
              <p className="font-bold">{selectedListId ? "No tasks in this list" : t('noTasks')}</p>
              {!selectedListId && <p className="text-xs">{t('selectList')}</p>}
            </div>
          ) : view === 'list' ? (
            <TasksListView 
              tasks={tasks} 
              onTaskClick={handleTaskClick} 
              onBulkUpdate={handleBulkUpdate}
              onBulkDelete={handleBulkDelete}
              searchQuery={searchQuery} 
            />
          ) : (
            <TasksBoardView 
              tasks={tasks} 
              onTaskClick={handleTaskClick} 
              onStatusChange={handleStatusChange}
              searchQuery={searchQuery} 
            />
          )}
        </div>

        {/* Task Detail Drawer */}
        <TaskDetailDrawer 
          task={selectedTask} 
          isOpen={isDrawerOpen} 
          onClose={handleCloseDrawer} 
          onUpdate={handleTaskUpdated}
        />

        <CreateTaskModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={onTaskCreated}
          defaultListId={selectedListId}
        />
      </div>
    </div>
  );
}
