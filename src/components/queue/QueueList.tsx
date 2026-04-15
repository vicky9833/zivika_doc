'use client';

import { Users } from 'lucide-react';
import { useQueueStore, type QueuePatient } from '@/stores/useQueueStore';
import { QueueItem } from './QueueItem';

function sortPatients(patients: QueuePatient[]): QueuePatient[] {
  const inConsult = patients.filter((p) => p.status === 'in-consultation');
  const waiting = patients
    .filter((p) => p.status === 'waiting')
    .sort((a, b) => a.queueNumber - b.queueNumber);
  const done = patients
    .filter((p) => p.status === 'done')
    .sort((a, b) => {
      // Most recently completed first
      const aTime = a.consultationEndedAt ?? a.addedAt;
      const bTime = b.consultationEndedAt ?? b.addedAt;
      return bTime.localeCompare(aTime);
    });
  return [...inConsult, ...waiting, ...done];
}

interface QueueListProps {
  onAddPatient?: () => void;
}

export function QueueList({ onAddPatient }: QueueListProps) {
  const patients = useQueueStore((s) => s.patients);
  const sorted = sortPatients(patients);

  if (sorted.length === 0) {
    return (
      <div className="flex items-center justify-center mt-12">
        <div className="w-full max-w-sm rounded-2xl border-2 border-dashed border-border bg-surface/50 px-8 py-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mb-3">
            <Users size={28} strokeWidth={1.25} className="text-slate-300" />
          </div>
          <h3 className="text-base font-medium text-secondary mt-1">No patients yet today</h3>
          <p className="text-sm text-muted mt-1.5 leading-relaxed">
            Add your first patient to start the queue
          </p>
          {onAddPatient && (
            <button
              onClick={onAddPatient}
              className="mt-5 h-10 px-5 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-lg transition-colors duration-150"
            >
              Add First Patient
            </button>
          )}
        </div>
      </div>
    );
  }

  // Section headers
  const inConsultPatients = sorted.filter((p) => p.status === 'in-consultation');
  const waitingPatients = sorted.filter((p) => p.status === 'waiting');
  const donePatients = sorted.filter((p) => p.status === 'done');

  return (
    <div className="space-y-5 mt-5">
      {/* In Consultation */}
      {inConsultPatients.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-accent uppercase tracking-widest mb-2 pl-1">
            In Consultation
          </h3>
          <div className="space-y-2">
            {inConsultPatients.map((p) => (
              <QueueItem key={p.id} patient={p} />
            ))}
          </div>
        </section>
      )}

      {/* Waiting */}
      {waitingPatients.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-warning uppercase tracking-widest mb-2 pl-1">
            Waiting · {waitingPatients.length}
          </h3>
          <div className="space-y-2">
            {waitingPatients.map((p) => (
              <QueueItem key={p.id} patient={p} />
            ))}
          </div>
        </section>
      )}

      {/* Done */}
      {donePatients.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-success uppercase tracking-widest mb-2 pl-1">
            Completed · {donePatients.length}
          </h3>
          <div className="space-y-2">
            {donePatients.map((p) => (
              <QueueItem key={p.id} patient={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
