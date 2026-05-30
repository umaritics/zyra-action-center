import { AnimatePresence } from 'framer-motion';
import { Task, TaskPriority, TaskStatus } from '../../types';
import { TaskCard } from './TaskCard';
import { useUIStore } from '../../store/useUIStore';

const PRIORITY_ORDER: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

interface Props {
  tasks: Task[];
  onUpdateTask: (taskId: string, status: TaskStatus) => void;
  pendingTaskId?: string;
}

export function TaskList({ tasks, onUpdateTask, pendingTaskId }: Props) {
  const { statusFilter, setStatusFilter } = useUIStore();

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'todo') return t.status === 'todo';
    if (statusFilter === 'in_progress') return t.status === 'in_progress';
    if (statusFilter === 'completed') return t.status === 'completed';
    return true;
  });

  // Group by priority
  const grouped = PRIORITY_ORDER.reduce<Record<TaskPriority, Task[]>>(
    (acc, p) => {
      acc[p] = filteredTasks.filter((t) => t.priority === p);
      return acc;
    },
    { urgent: [], high: [], medium: [], low: [] }
  );

  const filterButtons: { label: string; value: typeof statusFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <div className="space-y-4">
      {/* Header + filter bar */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900">Tasks</h3>
        <div className="flex items-center gap-1 bg-zinc-100 rounded-lg p-1">
          {filterButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setStatusFilter(btn.value)}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-all duration-150 ${
                statusFilter === btn.value
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task groups */}
      {PRIORITY_ORDER.map((priority) => {
        const group = grouped[priority];
        if (group.length === 0) return null;

        return (
          <div key={priority} className="space-y-2">
            {/* Priority group divider */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
                {PRIORITY_LABELS[priority]}
              </span>
              <hr className="flex-1 border-zinc-100" />
            </div>

            <AnimatePresence mode="popLayout">
              {group.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={onUpdateTask}
                  isPending={pendingTaskId === task.id}
                />
              ))}
            </AnimatePresence>
          </div>
        );
      })}

      {filteredTasks.length === 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-8 text-center">
          <p className="text-sm text-zinc-400">No tasks match this filter</p>
        </div>
      )}
    </div>
  );
}
