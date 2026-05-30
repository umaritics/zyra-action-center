import { motion } from 'framer-motion';
import { useUIStore } from '../store/useUIStore';
import { useActionCenter } from '../hooks/useActionCenter';
import { useUpdateTask } from '../hooks/useUpdateTask';
import { StudentProfile } from '../components/sections/StudentProfile';
import { MessagesPanel } from '../components/sections/MessagesPanel';
import { TaskList } from '../components/sections/TaskList';
import { ProfileSkeleton, MessagesSkeleton, TasksSkeleton } from '../components/ui/SkeletonCard';
import { AlertCircle } from 'lucide-react';

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const panelVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

export function Dashboard() {
  const { selectedStudentId } = useUIStore();
  const { data, isLoading, isError, error } = useActionCenter(selectedStudentId);
  const updateTask = useUpdateTask(selectedStudentId);

  if (isError) {
    return (
      <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 m-6">
        <AlertCircle size={18} className="text-red-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium text-red-800">Failed to load action center</p>
          <p className="text-xs text-red-600 mt-0.5">{(error as Error)?.message || 'Please try again.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl text-zinc-900">Action Center</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Student priorities, tasks, and messages at a glance</p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-5"
      >
        {/* Profile panel */}
        <motion.div variants={panelVariants}>
          {isLoading ? <ProfileSkeleton /> : <StudentProfile data={data!} />}
        </motion.div>

        {/* Messages panel */}
        <motion.div variants={panelVariants}>
          {isLoading ? <MessagesSkeleton /> : <MessagesPanel data={data!} />}
        </motion.div>

        {/* Tasks panel */}
        <motion.div variants={panelVariants}>
          {isLoading ? <TasksSkeleton /> : (
            <TaskList
              tasks={data!.tasks}
              onUpdateTask={(taskId, status) => updateTask.mutate({ taskId, status })}
              pendingTaskId={updateTask.isPending ? updateTask.variables?.taskId : undefined}
            />
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
