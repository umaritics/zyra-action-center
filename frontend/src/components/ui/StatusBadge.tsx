import { TaskStatus } from '../../types';

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const statusColors: Record<TaskStatus, string> = {
  todo: 'bg-zinc-100 text-zinc-600',
  in_progress: 'bg-sky-50 text-sky-700',
  completed: 'bg-emerald-50 text-emerald-700',
};

interface Props {
  status: TaskStatus;
  taskId: string;
  onUpdate: (taskId: string, status: TaskStatus) => void;
  disabled?: boolean;
}

export function StatusSelect({ status, taskId, onUpdate, disabled }: Props) {
  return (
    <select
      className={`text-xs font-medium px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${statusColors[status]}`}
      value={status}
      disabled={disabled}
      onChange={(e) => onUpdate(taskId, e.target.value as TaskStatus)}
    >
      {statusOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}
