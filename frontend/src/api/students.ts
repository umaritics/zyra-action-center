import apiClient from './client';
import { ActionCenterData } from '../types';

export const fetchActionCenter = async (studentId: string): Promise<ActionCenterData> => {
  const { data } = await apiClient.get<ActionCenterData>(`/students/${studentId}/action-center`);
  return data;
};
