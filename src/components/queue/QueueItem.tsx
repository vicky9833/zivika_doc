'use client';

import { useRouter } from 'next/navigation';
import { Play, CheckCircle2 } from 'lucide-react';
import { type QueuePatient, useQueueStore } from '@/stores/useQueueStore';
import { useConsultationStore } from '@/stores/useConsultationStore';
import { useDoctorStore } from '@/stores/useDoctorStore';
import { cn } from '@/lib/utils';

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function formatGender(g: 'M' | 'F' | 'Other'): string {
  return g === 'M' ? 'Male' : g === 'F' ? 'Female' : 'Other';
}

interface QueueItemProps {
  patient: QueuePatient;
}

export function QueueItem({ patient }: QueueItemProps) {
  const router = useRouter();
  const markInConsultation = useQueueStore((s) => s.markInConsultation);
  const markDone = useQueueStore((s) => s.markDone);
  const startConsultation = useConsultationStore((s) => s.startConsultation);
  const defaultMode = useDoctorStore((s) => s.defaultRecordingMode);

  function handleStartConsult() {
    markInConsultation(patient.id);
    startConsultation(
      { id: patient.id, name: patient.name, age: patient.age, gender: patient.gender, reason: patient.reason },
      defaultMode
    );
    router.push(`/consultation/${patient.id}`);
  }

  const { status } = patient;

  const badgeLabel = {
    waiting: 'Waiting',
    'in-consultation': 'In Consult',
    done: 'Done',
  }[status];

  return (
    <div
      className={cn(
        'bg-surface rounded-xl border border-border px-4 py-3.5 flex items-start gap-3.5',
        'transition-all duration-150 hover:shadow-sm hover:-translate-y-px',
        status === 'done' && 'opacity-60'
      )}
    >
      {/* Queue number circle — double-ring premium look */}
      <div
        className={cn(
          'w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-semibold text-sm mt-0.5 tabular-nums ring-2 ring-offset-1',
          status === 'waiting' && 'bg-amber-50 text-warning border border-amber-200 ring-amber-100',
          status === 'in-consultation' && 'bg-blue-50 text-accent border border-blue-200 ring-blue-100',
          status === 'done' && 'bg-green-50 text-success border border-green-200 ring-green-100',
        )}
      >
        {patient.queueNumber}
      </div>

      {/* Patient info */}
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold text-secondary truncate tracking-tight">{patient.name}</p>
        <p className="text-xs text-muted mt-0.5 truncate">
          {patient.age} · {formatGender(patient.gender)}&nbsp;·&nbsp;{patient.reason}
        </p>

        {/* Action buttons */}
        {status === 'waiting' && (
          <button
            onClick={handleStartConsult}
            className="mt-2.5 inline-flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 hover:scale-[1.02]"
          >
            <Play size={12} strokeWidth={0} className="fill-current" />
            Start
          </button>
        )}
        {status === 'in-consultation' && (
          <button
            onClick={() => markDone(patient.id, 300, 'cash')}
            className="mt-2.5 inline-flex items-center gap-1.5 bg-accent/10 hover:bg-accent/20 text-accent rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 hover:scale-[1.02]"
          >
            <CheckCircle2 size={12} strokeWidth={2.5} />
            Complete
          </button>
        )}
      </div>

      {/* Right: badge + time */}
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span className={cn(
          'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
          status === 'waiting' && 'bg-amber-50 text-warning',
          status === 'in-consultation' && 'bg-blue-50 text-accent',
          status === 'done' && 'bg-green-50 text-success',
        )}>
          {status === 'done' && <CheckCircle2 size={10} strokeWidth={2.5} />}
          {badgeLabel}
        </span>
        <span className="text-[10px] text-muted tabular-nums">
          {formatTime(patient.addedAt)}
        </span>
      </div>
    </div>
  );
}
