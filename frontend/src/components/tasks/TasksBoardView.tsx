"use client";

import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { 
  Plus, 
  MoreHorizontal, 
  Calendar, 
  MessageSquare, 
  Paperclip,
  User as UserIcon
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils';
import { Task, TaskStatus, TaskPriority } from '@/types/task';

interface TasksBoardViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  searchQuery?: string;
}

interface SortableTaskProps {
  task: Task;
  onTaskClick?: (task: Task) => void;
}

function SortableTask({ task, onTaskClick }: SortableTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return "bg-red-500";
      case TaskPriority.HIGH: return "bg-orange-500";
      case TaskPriority.MEDIUM: return "bg-primary";
      case TaskPriority.LOW: return "bg-blue-500";
      default: return "bg-slate-400";
    }
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-card/50 p-4 rounded-2xl border-2 border-primary/30 h-[120px] opacity-30"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "bg-card p-4 rounded-2xl border border-border shadow-sm hover:shadow-md hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing group",
      )}
      onClick={() => onTaskClick?.(task)}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={cn("px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold text-white uppercase tracking-tighter shadow-sm", getPriorityColor(task.priority))}>
          {task.priority}
        </div>
        {task.assignee ? (
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold border border-card shadow-sm" title={task.assignee.fullName}>
            {task.assignee.fullName.charAt(0)}
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground border border-card shadow-sm">
            <UserIcon size={10} />
          </div>
        )}
      </div>

      <h4 className="font-bold text-sm leading-snug group-hover:text-primary transition-colors mb-3">
        {task.title}
      </h4>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <MessageSquare size={12} />
            {task.customFields?.commentCount || 0}
          </div>
          <div className="flex items-center gap-1">
            <Paperclip size={12} />
            {task.customFields?.attachmentCount || 0}
          </div>
        </div>
        {task.dueDate && (
          <div className="flex items-center gap-1 font-medium">
            <Calendar size={12} />
            {format(new Date(task.dueDate), 'MMM d')}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TasksBoardView({ tasks, onTaskClick, onStatusChange, searchQuery = '' }: TasksBoardViewProps) {
  const t = useTranslations('Tasks');
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const statuses = [
    TaskStatus.TODO,
    TaskStatus.IN_PROGRESS,
    TaskStatus.UNDER_REVIEW,
    TaskStatus.COMPLETED,
    TaskStatus.CANCELLED
  ];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [tasks, searchQuery]);

  const onDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { task: Task; type: string } | undefined;
    if (data?.type === 'Task') {
      setActiveTask(data.task);
    }
  };


  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = active.id as string;
    const overId = over.id as string;

    const task = tasks.find(t => t.id === activeTaskId);
    if (!task) return;

    // Check if dropped over a column (status) or another task
    let newStatus = task.status;
    if (statuses.includes(overId as TaskStatus)) {
      newStatus = overId as TaskStatus;
    } else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) {
        newStatus = overTask.status;
      }
    }

    if (newStatus !== task.status) {
      onStatusChange?.(activeTaskId, newStatus);
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="h-full flex gap-6 p-6 overflow-x-auto custom-scrollbar bg-muted/10">
        {statuses.map(status => {
          const statusTasks = filteredTasks.filter(t => t.status === status);
          
          return (
            <div key={status} className="min-w-[320px] w-[320px] flex flex-col gap-4 h-full">
              {/* Column Header */}
              <div className="flex items-center justify-between px-2 py-1">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    status === TaskStatus.COMPLETED ? "bg-green-500" : 
                    status === TaskStatus.IN_PROGRESS ? "bg-blue-500" :
                    status === TaskStatus.UNDER_REVIEW ? "bg-orange-500" : 
                    status === TaskStatus.CANCELLED ? "bg-red-500" : "bg-slate-400"
                  )} />
                  <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">
                    {t(`status.${status.toLowerCase()}`)}
                  </h3>
                  <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full font-bold">
                    {statusTasks.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1 hover:bg-muted rounded text-muted-foreground"><Plus size={14} /></button>
                  <button className="p-1 hover:bg-muted rounded text-muted-foreground"><MoreHorizontal size={14} /></button>
                </div>
              </div>

              {/* Column Body - Droppable */}
              <SortableContext
                id={status}
                items={statusTasks.map(t => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div 
                  className="flex-1 flex flex-col gap-3 min-h-0 overflow-y-auto custom-scrollbar pb-4 pr-1"
                >
                  {statusTasks.map(task => (
                    <SortableTask key={task.id} task={task} onTaskClick={onTaskClick} />
                  ))}

                  <button className="w-full py-3 rounded-2xl border border-dashed border-border text-xs font-bold text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all flex items-center justify-center gap-2 group">
                    <Plus size={14} className="group-hover:scale-110 transition-transform" />
                    Add Task
                  </button>
                </div>
              </SortableContext>
            </div>
          );
        })}
      </div>

      {createPortal(
        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
          {activeTask ? (
            <div className="bg-card p-4 rounded-2xl border border-primary shadow-2xl w-[320px] rotate-3 scale-105 pointer-events-none">
              <div className="flex items-start justify-between mb-2">
                <div className="px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold text-white uppercase bg-primary tracking-tighter">
                  {activeTask.priority}
                </div>
              </div>
              <h4 className="font-bold text-sm leading-snug text-primary">
                {activeTask.title}
              </h4>
            </div>
          ) : null}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}
