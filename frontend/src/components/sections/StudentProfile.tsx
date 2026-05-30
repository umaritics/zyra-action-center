import { motion } from 'framer-motion';
import { AlertTriangle, Mail, GraduationCap } from 'lucide-react';
import { ActionCenterData } from '../../types';
import { EnrollmentBadge } from '../ui/EnrollmentBadge';

interface Props {
  data: ActionCenterData;
}

export function StudentProfile({ data }: Props) {
  const { student, urgentTaskCount } = data;
  const initials = student.name
    .split(' ')
    .map((n) => n[0])
    .join('');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 space-y-5"
    >
      {/* Top row: avatar + name + email + enrollment badge */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-lg font-semibold shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-semibold text-zinc-900 truncate">{student.name}</h2>
            <EnrollmentBadge status={student.enrollmentStatus} />
          </div>
          <p className="text-sm text-zinc-500 flex items-center gap-1.5 mt-0.5">
            <Mail size={13} className="shrink-0" />
            {student.email}
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-zinc-50 rounded-lg border border-zinc-100 p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <GraduationCap size={14} className="text-zinc-400" />
          </div>
          <p className="text-xs text-zinc-500">Grade</p>
          <p className="text-base font-semibold text-zinc-900">{student.grade}</p>
        </div>
        <div className="bg-zinc-50 rounded-lg border border-zinc-100 p-3 text-center">
          <p className="text-xs text-zinc-500">GPA</p>
          <p className="text-base font-semibold text-zinc-900">{student.gpa.toFixed(1)}</p>
        </div>
        <div className="bg-zinc-50 rounded-lg border border-zinc-100 p-3 text-center">
          <p className="text-xs text-zinc-500">Urgent Tasks</p>
          <p className={`text-base font-semibold ${urgentTaskCount > 0 ? 'text-red-600' : 'text-zinc-900'}`}>
            {urgentTaskCount}
          </p>
        </div>
      </div>

      {/* Warning strip for at-risk students with urgent tasks */}
      {student.enrollmentStatus === 'at_risk' && urgentTaskCount > 0 && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <AlertTriangle size={14} className="text-amber-600 shrink-0" />
          <p className="text-xs text-amber-700 font-medium">
            Needs attention — {urgentTaskCount} urgent task{urgentTaskCount !== 1 ? 's' : ''} overdue
          </p>
        </div>
      )}
    </motion.div>
  );
}
