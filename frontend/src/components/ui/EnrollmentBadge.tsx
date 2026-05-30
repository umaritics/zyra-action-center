import { EnrollmentStatus } from '../../types';
import { cn } from '../../lib/utils';

const styles: Record<EnrollmentStatus, string> = {
  at_risk: 'bg-red-50 text-red-700 border border-red-200',
  active: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

const labels: Record<EnrollmentStatus, string> = {
  at_risk: 'At Risk',
  active: 'Active',
};

export function EnrollmentBadge({ status }: { status: EnrollmentStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium', styles[status])}>
      {labels[status]}
    </span>
  );
}
