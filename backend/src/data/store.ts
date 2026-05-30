import { Task } from '../types';
import { students, tasks as initialTasks, messages } from './mockData';

// Mutable in-memory store
let taskStore: Task[] = [...initialTasks];

export const getStudents = () => students;
export const getMessages = () => messages;
export const getTasks = () => taskStore;
export const updateTask = (taskId: string, status: Task['status']): Task | null => {
  const index = taskStore.findIndex(t => t.id === taskId);
  if (index === -1) return null;
  taskStore[index] = { ...taskStore[index], status, updatedAt: new Date().toISOString() };
  return taskStore[index];
};

export const resetStore = () => {
  taskStore = [...initialTasks];
};
