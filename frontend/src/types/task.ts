export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  UNDER_REVIEW = 'UNDER_REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum TaskType {
  ARTICLE = 'ARTICLE',
  VIDEO = 'VIDEO',
  PHOTO = 'PHOTO',
  REVIEW = 'REVIEW',
  PUBLISH = 'PUBLISH',
  FIX = 'FIX',
  GENERAL = 'GENERAL',
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
}

export interface Space {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  folders: Folder[];
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  color?: string;
  spaceId: string;
  lists: List[];
}

export interface List {
  id: string;
  name: string;
  color?: string;
  position: number;
  folderId: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  startDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  position: number;
  tags: string[];
  customFields: {
    commentCount?: number;
    attachmentCount?: number;
    [key: string]: unknown;
  };
  assigneeId?: string;
  assignee?: User;
  reporterId: string;
  reporter?: User;
  listId: string;
  parentTaskId?: string;
  subTasks?: Task[];
  articleId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  type?: TaskType;
  startDate?: string;
  dueDate?: string;
  listId: string;
  assigneeId?: string;
  parentTaskId?: string;
  articleId?: string;
}

export type UpdateTaskDto = Partial<CreateTaskDto>;
