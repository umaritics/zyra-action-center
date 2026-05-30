import apiClient from './client';
import { Task, TaskStatus } from '../types';

export const updateTaskStatus = async (taskId: string, status: TaskStatus): Promise<Task> => {
  const { data } = await apiClient.patch<Task>(`/tasks/${taskId}/status`, { status });
  return data;
};
