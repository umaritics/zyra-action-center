import { create } from 'zustand';

// These are the only valid student IDs in the mock data
export const STUDENT_IDS = ['stu_001', 'stu_002', 'stu_003'] as const;
export type StudentId = typeof STUDENT_IDS[number];

interface UIStore {
  selectedStudentId: StudentId;
  setSelectedStudentId: (id: StudentId) => void;
  // Task filter state
  statusFilter: 'all' | 'todo' | 'in_progress' | 'completed';
  setStatusFilter: (filter: UIStore['statusFilter']) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  selectedStudentId: 'stu_001',
  setSelectedStudentId: (id) => set({ selectedStudentId: id }),
  statusFilter: 'all',
  setStatusFilter: (filter) => set({ statusFilter: filter }),
}));
