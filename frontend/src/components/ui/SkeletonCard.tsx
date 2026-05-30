import { cn } from '../../lib/utils';

function SkeletonLine({ className }: { className?: string }) {
  return <div className={cn('bg-zinc-200 rounded animate-pulse', className)} />;
}

export function ProfileSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-zinc-200 animate-pulse" />
        <div className="space-y-2 flex-1">
          <SkeletonLine className="h-5 w-48" />
          <SkeletonLine className="h-3.5 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => (
          <SkeletonLine key={i} className="h-12" />
        ))}
      </div>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5 space-y-3">
      <SkeletonLine className="h-5 w-36" />
      {[...Array(2)].map((_, i) => (
        <div key={i} className="space-y-1.5">
          <SkeletonLine className="h-3.5 w-full" />
          <SkeletonLine className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

export function TasksSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-zinc-200 p-5 space-y-2">
          <SkeletonLine className="h-4 w-56" />
          <SkeletonLine className="h-3.5 w-full" />
          <div className="flex gap-2">
            <SkeletonLine className="h-5 w-16 rounded-full" />
            <SkeletonLine className="h-5 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
