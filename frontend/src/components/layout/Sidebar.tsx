import { motion } from 'framer-motion';
import { useUIStore, STUDENT_IDS, StudentId } from '../../store/useUIStore';
import { GraduationCap } from 'lucide-react';

const STUDENT_LABELS: Record<StudentId, { name: string; grade: string; initials: string }> = {
  stu_001: { name: 'Maya Patel', grade: 'Grade 11', initials: 'MP' },
  stu_002: { name: 'Jordan Lee', grade: 'Grade 12', initials: 'JL' },
  stu_003: { name: 'Carlos Rivera', grade: 'Grade 10', initials: 'CR' },
};

export function Sidebar() {
  const { selectedStudentId, setSelectedStudentId } = useUIStore();

  return (
    <aside className="w-64 shrink-0 border-r border-zinc-200 bg-white h-screen sticky top-0 flex flex-col">
      {/* App header */}
      <div className="p-5 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center">
            <GraduationCap size={16} className="text-white" />
          </div>
          <div>
            <p className="font-display text-zinc-900 text-sm leading-tight">Zyra</p>
            <p className="text-xs text-zinc-400">Counselor Portal</p>
          </div>
        </div>
      </div>

      {/* Student list */}
      <div className="p-3 flex-1 overflow-y-auto">
        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest px-2 mb-2">
          My Students
        </p>
        <nav className="space-y-1">
          {STUDENT_IDS.map((id) => {
            const student = STUDENT_LABELS[id];
            const isActive = selectedStudentId === id;

            return (
              <button
                key={id}
                onClick={() => setSelectedStudentId(id)}
                className="relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 hover:bg-zinc-50"
              >
                {/* Active indicator with layoutId for animated transition */}
                {isActive && (
                  <motion.div
                    layoutId="active-student-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-sky-600 rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}

                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                  isActive ? 'bg-sky-100 text-sky-700' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  {student.initials}
                </div>

                {/* Labels */}
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${isActive ? 'text-zinc-900' : 'text-zinc-600'}`}>
                    {student.name}
                  </p>
                  <p className="text-xs text-zinc-400">{student.grade}</p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-100">
        <p className="text-xs text-zinc-400">Counselor: Ms. Williams</p>
      </div>
    </aside>
  );
}
