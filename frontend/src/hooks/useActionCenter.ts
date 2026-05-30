import { useQuery } from '@tanstack/react-query';
import { fetchActionCenter } from '../api/students';

export const useActionCenter = (studentId: string) => {
  return useQuery({
    queryKey: ['action-center', studentId],
    queryFn: () => fetchActionCenter(studentId),
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 2,
  });
};
