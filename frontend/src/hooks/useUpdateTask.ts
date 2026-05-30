import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTaskStatus } from '../api/tasks';
import { ActionCenterData, TaskStatus } from '../types';

export const useUpdateTask = (studentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),

    // Optimistic update
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['action-center', studentId] });
      const previous = queryClient.getQueryData<ActionCenterData>(['action-center', studentId]);

      queryClient.setQueryData<ActionCenterData>(['action-center', studentId], (old) => {
        if (!old) return old;
        return {
          ...old,
          tasks: old.tasks.map((t) =>
            t.id === taskId ? { ...t, status } : t
          ),
        };
      });

      return { previous };
    },

    // Rollback on error
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['action-center', studentId], context.previous);
      }
    },

    // Always refetch after settle to sync with backend
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['action-center', studentId] });
    },
  });
};
