'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mic,
  LayoutList,
  Zap,
  ArrowRight,
  AlertCircle,
  Settings,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueueStore } from '@/stores/useQueueStore';
import { useConsultationStore } from '@/stores/useConsultationStore';
import { useDoctorStore } from '@/stores/useDoctorStore';

// ─────────────────────────────────────────────────────────────────────────────
// Quick Start Mini Form
// ─────────────────────────────────────────────────────────────────────────────

interface QuickStartFormProps {
  onCancel: () => void;
}

function QuickStartForm({ onCancel }: QuickStartFormProps) {
  const router = useRouter();
  const addPatient = useQueueStore((s) => s.addPatient);
  const markInConsultation = useQueueStore((s) => s.markInConsultation);
  const startConsultation = useConsultationStore((s) => s.startConsultation);
  const recordingMode = useDoctorStore((s) => s.defaultRecordingMode);

  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !reason.trim()) return;
    setLoading(true);

    // Add to queue, capture the generated ID immediately
    const newId = addPatient({ name: name.trim(), age: 0, gender: 'M', phone: '', reason: reason.trim() });

    markInConsultation(newId);
    startConsultation(
      { id: newId, name: name.trim(), age: 0, gender: 'M', reason: reason.trim() },
      recordingMode
    );
    router.push(`/consultation/${newId}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <div>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Patient name"
          required
          className="w-full h-11 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30 px-3 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
        />
      </div>
      <div>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for visit"
          required
          className="w-full h-11 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30 px-3 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-11 px-4 rounded-xl border border-white/40 text-white/80 text-sm font-medium hover:bg-white/10 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !name.trim() || !reason.trim()}
          className="flex-1 h-11 bg-white text-primary rounded-xl text-sm font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Mic size={16} strokeWidth={2} />
          Start Now
        </button>
      </div>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Resume Active Consultation Card
// ─────────────────────────────────────────────────────────────────────────────

function ResumeCard() {
  const router = useRouter();
  const patientId = useConsultationStore((s) => s.patientId);
  const patientName = useConsultationStore((s) => s.patientName);
  const recordingStatus = useConsultationStore((s) => s.recordingStatus);
  const duration = useConsultationStore((s) => s.duration);
  const resetConsultation = useConsultationStore((s) => s.resetConsultation);
  const [confirming, setConfirming] = useState(false);

  const mins = Math.floor(duration / 60).toString().padStart(2, '0');
  const secs = (duration % 60).toString().padStart(2, '0');

  const statusLabel: Record<string, string> = {
    recording: 'Recording in progress',
    paused: 'Recording paused',
    processing: 'Processing notes',
    completed: 'Notes ready',
    idle: 'Ready to start',
  };

  return (
    <div className="bg-accent/10 border-2 border-accent/30 rounded-2xl p-5 mb-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
          <span className="text-xs font-semibold text-accent uppercase tracking-wide">
            Active Consultation
          </span>
        </div>
        <span className="text-sm font-mono text-muted">{mins}:{secs}</span>
      </div>

      <p className="text-base font-semibold text-secondary">{patientName}</p>
      <p className="text-sm text-muted mt-0.5">{statusLabel[recordingStatus] ?? 'In progress'}</p>

      <div className="flex gap-2 mt-4">
        {confirming ? (
          <>
            <p className="text-xs text-error flex-1 flex items-center gap-1">
              <AlertCircle size={14} />
              Discard this consultation?
            </p>
            <button
              onClick={() => { resetConsultation(); setConfirming(false); }}
              className="h-9 px-3 text-xs text-error border border-error/40 rounded-lg hover:bg-error/5 transition-colors"
            >
              Yes, discard
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="h-9 px-3 text-xs text-subtle border border-border rounded-lg hover:bg-slate-50 transition-colors"
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setConfirming(true)}
              className="h-10 px-4 text-sm text-muted border border-border rounded-xl hover:bg-slate-50 transition-colors"
            >
              Discard
            </button>
            <button
              onClick={() => router.push(`/consultation/${patientId}`)}
              className="flex-1 h-10 bg-accent hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              Resume <ArrowRight size={16} strokeWidth={2} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function ScribePage() {
  const router = useRouter();
  const isActive = useConsultationStore((s) => s.isActive);
  const defaultMode = useDoctorStore((s) => s.defaultRecordingMode);

  const patients = useQueueStore((s) => s.patients);
  const markInConsultation = useQueueStore((s) => s.markInConsultation);
  const startConsultation = useConsultationStore((s) => s.startConsultation);

  const [showQuickStart, setShowQuickStart] = useState(false);

  const donePatientsToday = patients.filter((p) => p.status === 'done').slice(-5).reverse();

  function handleFromQueue() {
    router.push('/queue');
  }

  function handleStartFromQueue(patientId: string) {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    markInConsultation(patientId);
    startConsultation(
      { id: patient.id, name: patient.name, age: patient.age, gender: patient.gender, reason: patient.reason },
      defaultMode
    );
    router.push(`/consultation/${patientId}`);
  }

  const waitingPatients = patients.filter((p) => p.status === 'waiting');

  return (
    <div className="max-w-3xl mx-auto">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center shrink-0 mt-0.5">
          <Mic size={22} strokeWidth={1.75} className="text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-secondary leading-tight">Scribe</h1>
          <p className="text-sm text-muted mt-0.5">AI-powered clinical documentation</p>
        </div>
      </div>

      {/* ── Resume card (if active) ───────────────────────────────────────── */}
      {isActive && <ResumeCard />}

      {/* ── Main CTA Card ────────────────────────────────────────────────── */}
      <div className="rounded-2xl p-7 md:p-8 mb-5 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--color-primary, #0d9488) 0%, var(--color-primary-dark, #0f766e) 100%)' }}>
        {/* Background decoration */}
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -right-4 -bottom-10 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />        {/* Radial mesh highlight at top-right */}
        <div className="absolute top-0 right-0 w-56 h-56 pointer-events-none" style={{ background: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.18) 0%, transparent 70%)' }} />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center" style={{ filter: 'drop-shadow(0 0 12px rgba(13,148,136,0.30))' }}>
              <Mic size={28} strokeWidth={1.75} className="text-white opacity-90" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">Start New Consultation</h2>
              <p className="text-sm opacity-75 mt-0.5">
                Select a patient from queue or start immediately
              </p>
            </div>
          </div>

          {showQuickStart ? (
            <QuickStartForm onCancel={() => setShowQuickStart(false)} />
          ) : (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleFromQueue}
                className="flex-1 h-11 rounded-xl border-2 border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <LayoutList size={16} strokeWidth={2} />
                From Queue
              </button>
              <button
                onClick={() => setShowQuickStart(true)}
                className="flex-1 h-11 rounded-xl bg-white text-primary text-sm font-semibold hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
              >
                <Zap size={16} strokeWidth={2} />
                Quick Start
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Recording mode indicator ─────────────────────────────────────── */}
      <div className="flex items-center justify-between bg-surface border border-border rounded-xl px-4 py-3 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-sm text-secondary">
            Default:{' '}
            <span className="font-medium">
              {defaultMode === 'full-ambient' ? 'Full Ambient' : 'Prescription Only'}
            </span>
          </span>
        </div>
        <button
          onClick={() => router.push('/settings')}
          className="text-xs text-primary font-medium flex items-center gap-1 hover:text-primary-dark transition-colors"
        >
          Change <ChevronRight size={12} strokeWidth={2.5} />
        </button>
      </div>

      {/* ── Waiting patients quick start ─────────────────────────────────── */}
      {waitingPatients.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-secondary mb-3 flex items-center gap-2">
            <LayoutList size={15} strokeWidth={2} className="text-muted" />
            Waiting Patients
          </h3>
          <div className="space-y-2">
            {waitingPatients.slice(0, 3).map((patient) => (
              <button
                key={patient.id}
                onClick={() => handleStartFromQueue(patient.id)}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 flex items-center gap-3 hover:border-primary/40 hover:bg-slate-50 hover:shadow-sm transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 text-xs font-semibold text-warning">
                  {patient.queueNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary truncate">{patient.name}</p>
                  <p className="text-xs text-muted truncate">{patient.reason}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-150 shrink-0">
                  <Mic size={13} strokeWidth={2} />
                  Start
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Recent Consultations ─────────────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold text-secondary mb-3 flex items-center gap-2">
          <Clock size={15} strokeWidth={2} className="text-muted" />
          Recent Consultations
        </h3>

        {donePatientsToday.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl px-5 py-8 text-center">
            <p className="text-sm text-muted">No consultations completed today yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {donePatientsToday.map((patient) => {
              const time = patient.consultationEndedAt
                ? new Date(patient.consultationEndedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
                : '';
              return (
                <div
                  key={patient.id}
                  className="bg-surface border border-border rounded-xl px-4 py-3 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center shrink-0 text-xs font-semibold text-success">
                    {patient.queueNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary truncate">{patient.name}</p>
                    <p className="text-xs text-muted truncate">{patient.reason}</p>
                  </div>
                  {time && <span className="text-xs text-muted shrink-0">{time}</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
