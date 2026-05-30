import { TaskPriority } from '../../types';
import { cn } from '../../lib/utils';

const styles: Record<TaskPriority, string> = {
  urgent: 'bg-red-50 text-red-700 border border-red-200',
  high: 'bg-orange-50 text-orange-700 border border-orange-200',
  medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  low: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
};

const labels: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', styles[priority])}>
      {labels[priority]}
    </span>
  );
}
