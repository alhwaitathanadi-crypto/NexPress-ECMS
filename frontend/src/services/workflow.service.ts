import api from './api';

export enum ArticleStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  IN_REVIEW = 'EDITOR_REVIEW', // Aligning with DB enum from migration
  REVISION_REQUESTED = 'REVISION_REQUESTED',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export interface ArticleComment {
  id: string;
  articleId: string;
  authorId: string;
  content: string;
  parentId?: string;
  isResolution: boolean;
  resolvedAt?: string;
  resolvedById?: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    role?: { name: string };
  };
}

export const workflowService = {
  updateStatus: async (articleId: string, status: ArticleStatus) => {
    const response = await api.post(`/articles/${articleId}/workflow/status`, { status });
    return response.data;
  },

  addComment: async (articleId: string, data: { content: string; parentId?: string }) => {
    const response = await api.post(`/articles/${articleId}/workflow/comments`, data);
    return response.data;
  },

  getComments: async (articleId: string) => {
    const response = await api.get(`/articles/${articleId}/workflow/comments`);
    return response.data as ArticleComment[];
  },

  resolveComment: async (articleId: string, commentId: string) => {
    const response = await api.post(`/articles/${articleId}/workflow/comments/${commentId}/resolve`);
    return response.data;
  },
};

export default workflowService;
