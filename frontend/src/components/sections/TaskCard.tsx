import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { PriorityBadge } from '../ui/PriorityBadge';
import { StatusSelect } from '../ui/StatusBadge';
import { formatDate, isOverdue } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface Props {
  task: Task;
  onUpdate: (taskId: string, status: TaskStatus) => void;
  isPending: boolean;
}

export function TaskCard({ task, onUpdate, isPending }: Props) {
  const overdue = isOverdue(task.dueDate) && task.status !== 'completed';
  const completed = task.status === 'completed';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'bg-white rounded-xl border border-zinc-200 shadow-sm p-5 transition-all duration-200 hover:-translate-y-0.5',
        isPending && 'opacity-60'
      )}
    >
      {/* Top row: title + priority badge */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <h4
          className={cn(
            'text-sm font-medium text-zinc-900 leading-snug',
            completed && 'line-through text-zinc-400'
          )}
        >
          {task.title}
        </h4>
        <div className="shrink-0 mt-0.5">
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-zinc-500 line-clamp-2 mb-3">{task.description}</p>

      {/* Bottom row: due date + status select */}
      <div className="flex items-center justify-between gap-2">
        <div className={cn('flex items-center gap-1.5 text-xs', overdue ? 'text-red-600' : 'text-zinc-400')}>
          <CalendarDays size={13} className="shrink-0" />
          <span>{formatDate(task.dueDate)}</span>
          {overdue && <span className="font-medium">(Overdue)</span>}
        </div>
        <StatusSelect
          status={task.status}
          taskId={task.id}
          onUpdate={onUpdate}
          disabled={isPending}
        />
      </div>
    </motion.div>
  );
}
