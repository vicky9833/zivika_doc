'use client';

import { useQueueStore } from '@/stores/useQueueStore';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: number | string;
  colorClass: string;
  borderColorClass: string;
}

function StatCard({ label, value, colorClass, borderColorClass }: StatCardProps) {
  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-xl p-3 pl-4 flex flex-col gap-1',
        borderColorClass
      )}
      style={{ borderLeftWidth: '3px' }}
    >
      <span className="text-xs text-muted font-medium uppercase tracking-wide leading-none">
        {label}
      </span>
      <span className={cn('text-2xl font-bold leading-tight', colorClass)}>
        {value}
      </span>
    </div>
  );
}

export function QueueStats() {
  const total = useQueueStore((s) => s.getTotalCount());
  const waiting = useQueueStore((s) => s.getWaitingCount());
  const inConsult = useQueueStore((s) => s.getInConsultationCount());
  const done = useQueueStore((s) => s.getDoneCount());

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatCard
        label="Total"
        value={total}
        colorClass="text-secondary"
        borderColorClass="border-l-slate-400"
      />
      <StatCard
        label="Waiting"
        value={waiting}
        colorClass="text-warning"
        borderColorClass="border-l-amber-500"
      />
      <StatCard
        label="In Consult"
        value={inConsult}
        colorClass="text-accent"
        borderColorClass="border-l-blue-500"
      />
      <StatCard
        label="Done"
        value={done}
        colorClass="text-success"
        borderColorClass="border-l-green-600"
      />
    </div>
  );
}
