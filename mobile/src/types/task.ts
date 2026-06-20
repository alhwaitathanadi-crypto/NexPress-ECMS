export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum TaskType {
  ARTICLE = 'ARTICLE',
  VIDEO = 'VIDEO',
  PHOTO = 'PHOTO',
  REVIEW = 'REVIEW',
  PUBLISH = 'PUBLISH',
  GENERAL = 'GENERAL',
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
}

export interface TaskActivity {
  id: string;
  action: string;
  user: {
    id: string;
    fullName: string;
  };
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  dueDate?: string;
  assignee?: User;
  articleId?: string;
  activities?: TaskActivity[];
  createdAt: string;
}
