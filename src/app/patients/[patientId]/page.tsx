'use client';

import { useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft,
  Phone,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Pill,
  Activity,
  FileText,
  Stethoscope,
  Calendar,
  Clock,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import { usePatientStore, Visit } from '@/stores/usePatientStore';
import { cn } from '@/lib/utils';

// ── Inline editable field ──────────────────────────────────────────────────────

function InlineEdit({
  value,
  onSave,
  type = 'text',
  className,
}: {
  value: string;
  onSave: (v: string) => void;
  type?: 'text' | 'tel' | 'number';
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== value) onSave(trimmed);
    setEditing(false);
  }

  function cancel() {
    setDraft(value);
    setEditing(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setDraft(value); setEditing(true); }}
        className={cn('group flex items-center gap-1.5 rounded hover:bg-primary/5 px-1 -ml-1 transition-colors', className)}
      >
        <span className="text-sm text-secondary">{value || '—'}</span>
        <Edit2 size={11} strokeWidth={2} className="text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        autoFocus
        type={type}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel(); }}
        className="h-8 px-2 rounded-lg border border-primary/40 bg-white text-sm text-secondary focus:outline-none focus:ring-2 focus:ring-primary/25 w-44"
      />
      <button type="button" onClick={commit} className="p-1 rounded hover:bg-success/10 text-success">
        <Check size={14} strokeWidth={2.5} />
      </button>
      <button type="button" onClick={cancel} className="p-1 rounded hover:bg-error/10 text-error">
        <X size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ── Visit Card ─────────────────────────────────────────────────────────────────

function VisitCard({ visit, index, total }: { visit: Visit; index: number; total: number }) {
  const [expanded, setExpanded] = useState(index === 0);

  const dateStr = new Date(visit.date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = new Date(visit.date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isFirst = index === 0;
  const isLast = index === total - 1;

  return (
    <div className="flex gap-3">
      {/* Timeline spine */}
      <div className="flex flex-col items-center pt-1 shrink-0">
        <div className={cn(
          'w-3 h-3 rounded-full border-2 shrink-0',
          isFirst ? 'border-primary bg-primary' : 'border-border bg-surface'
        )} />
        {!isLast && <div className="w-px flex-1 bg-border mt-1" />}
      </div>

      {/* Card */}
      <div className="flex-1 pb-5">
        {/* Header (always visible) */}
        <button
          type="button"
          onClick={() => setExpanded(e => !e)}
          className="w-full text-left bg-surface rounded-xl border border-border p-3.5 hover:border-primary/25 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-secondary leading-tight">{visit.reason}</p>
              <div className="flex items-center gap-2.5 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Calendar size={11} strokeWidth={2} />
                  {dateStr}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Clock size={11} strokeWidth={2} />
                  {timeStr}
                </span>
                <span className={cn(
                  'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                  visit.recordingMode === 'full-ambient'
                    ? 'bg-primary-light text-primary'
                    : 'bg-amber-50 text-amber-700'
                )}>
                  {visit.recordingMode === 'full-ambient' ? 'Full Ambient' : 'Rx Only'}
                </span>
              </div>
            </div>
            {expanded ? (
              <ChevronUp size={16} strokeWidth={2} className="text-muted mt-0.5 shrink-0" />
            ) : (
              <ChevronDown size={16} strokeWidth={2} className="text-muted mt-0.5 shrink-0" />
            )}
          </div>

          {/* Diagnosis preview when collapsed */}
          {!expanded && visit.note?.diagnosis && (
            <p className="mt-2 text-xs text-muted truncate border-t border-border pt-2">
              Dx: {visit.note.diagnosis}
            </p>
          )}
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="mt-2 border border-border rounded-xl overflow-hidden divide-y divide-border bg-surface">
            {/* Vitals */}
            {visit.vitals && (
              <div className="px-4 py-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <Activity size={13} strokeWidth={2} className="text-primary" />
                  <p className="text-xs font-semibold text-secondary uppercase tracking-wide">Vitals</p>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-y-2 gap-x-3">
                  {[
                    { label: 'BP', value: visit.vitals.bloodPressure, unit: 'mmHg' },
                    { label: 'Pulse', value: visit.vitals.pulse, unit: '/min' },
                    { label: 'Temp', value: visit.vitals.temperature, unit: '°F' },
                    { label: 'Wt', value: visit.vitals.weight, unit: 'kg' },
                    { label: 'SpO₂', value: visit.vitals.spo2, unit: '%' },
                  ].map(v => (
                    <div key={v.label}>
                      <p className="text-[10px] text-muted">{v.label}</p>
                      <p className="text-xs font-semibold text-secondary">{v.value || '—'} <span className="font-normal text-muted">{v.unit}</span></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Clinical notes */}
            {visit.note && (
              <div className="px-4 py-3 flex flex-col gap-3">
                <div className="flex items-center gap-1.5">
                  <FileText size={13} strokeWidth={2} className="text-primary" />
                  <p className="text-xs font-semibold text-secondary uppercase tracking-wide">Clinical Notes</p>
                </div>
                {[
                  { label: 'Chief Complaint', value: visit.note.chiefComplaint },
                  { label: 'History', value: visit.note.history },
                  { label: 'Examination', value: visit.note.examination },
                  { label: 'Diagnosis', value: visit.note.diagnosis },
                  { label: 'Advice', value: visit.note.advice },
                  { label: 'Investigations', value: visit.note.investigations },
                  { label: 'Follow-up', value: visit.note.followUp },
                ].filter(f => f.value).map(field => (
                  <div key={field.label}>
                    <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">{field.label}</p>
                    <p className="text-xs text-secondary leading-relaxed">{field.value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Prescription */}
            {visit.prescription.length > 0 && (
              <div className="px-4 py-3">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Pill size={13} strokeWidth={2} className="text-primary" />
                  <p className="text-xs font-semibold text-secondary uppercase tracking-wide">Prescription</p>
                </div>
                <div className="flex flex-col gap-2">
                  {visit.prescription.map(med => (
                    <div key={med.id} className="bg-slate-50 rounded-lg px-3 py-2">
                      <p className="text-xs font-semibold text-secondary">{med.name} <span className="font-normal text-muted">{med.dosage}</span></p>
                      <p className="text-[11px] text-muted mt-0.5">
                        {med.frequency} · {med.duration}
                        {med.instructions ? ` · ${med.instructions}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fee */}
            {visit.consultationFee !== undefined && (
              <div className="px-4 py-2.5 bg-slate-50 flex items-center justify-between">
                <span className="text-xs text-muted">Consultation Fee</span>
                <span className="text-xs font-semibold text-secondary">
                  ₹{visit.consultationFee}
                  {visit.paymentMode && (
                    <span className="font-normal text-muted ml-1">({visit.paymentMode.toUpperCase()})</span>
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function PatientDetailPage() {
  const router = useRouter();
  const params = useParams<{ patientId: string }>();
  const { getPatient, updatePatient } = usePatientStore();

  const patient = getPatient(params.patientId);

  // Patch a single field on the patient record
  const patchPatient = useCallback(
    (field: string, value: string | number) => {
      updatePatient(params.patientId, { [field]: value } as Parameters<typeof updatePatient>[1]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params.patientId]
  );

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-8 text-center">
        <p className="text-sm font-medium text-secondary">Patient not found</p>
        <button
          type="button"
          onClick={() => router.push('/patients')}
          className="text-xs text-primary font-medium"
        >
          ← Back to Patient Records
        </button>
      </div>
    );
  }

  const genderLabel = { M: 'Male', F: 'Female', Other: 'Other' }[patient.gender];
  const registeredDate = new Date(patient.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  // Visits sorted newest first
  const visits = [...patient.visits].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="bg-surface border-b border-border px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push('/patients')}
          className="p-2 rounded-lg hover:bg-slate-100 text-secondary transition-colors -ml-2"
        >
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold text-secondary truncate">{patient.name}</h1>
          <p className="text-[11px] text-muted">{patient.age}y / {genderLabel} · {visits.length} visit{visits.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Patient info card */}
        <div className="m-4 bg-surface rounded-xl border border-border overflow-hidden">
          {/* Avatar + name strip */}
          <div className="bg-primary px-4 py-3 flex items-center gap-3">
            <div className={cn(
              'w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0',
              patient.gender === 'M' ? 'bg-blue-50 text-blue-700' : patient.gender === 'F' ? 'bg-pink-50 text-pink-700' : 'bg-purple-50 text-purple-700'
            )}>
              {patient.name.charAt(0)}
            </div>
            <div>
              <InlineEdit
                value={patient.name}
                onSave={v => patchPatient('name', v)}
                className="text-white"
              />
              <p className="text-xs text-white/70 mt-0.5">Since {registeredDate}</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="px-4 py-3 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">Age</p>
              <InlineEdit
                value={String(patient.age)}
                type="number"
                onSave={v => patchPatient('age', parseInt(v))}
              />
            </div>
            <div>
              <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">Gender</p>
              <p className="text-sm text-secondary">{genderLabel}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">Phone</p>
              <div className="flex items-center gap-1.5">
                <Phone size={12} strokeWidth={2} className="text-muted shrink-0" />
                <InlineEdit
                  value={patient.phone}
                  type="tel"
                  onSave={v => patchPatient('phone', v)}
                />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">ABHA ID</p>
              <div className="flex items-center gap-1.5">
                <CreditCard size={12} strokeWidth={2} className="text-muted shrink-0" />
                <InlineEdit
                  value={patient.abhaId || ''}
                  onSave={v => patchPatient('abhaId', v)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Visit history */}
        <div className="px-4 pb-6">
          <div className="flex items-center gap-2 mb-4">
            <Stethoscope size={15} strokeWidth={2} className="text-primary" />
            <h2 className="text-sm font-bold text-secondary">Visit History</h2>
            <span className="text-xs font-medium text-primary bg-primary-light px-2 py-0.5 rounded-full">
              {visits.length}
            </span>
          </div>

          {visits.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <p className="text-sm text-muted">No visits recorded yet</p>
              <p className="text-xs text-muted">Visits will appear here after consultations</p>
            </div>
          ) : (
            <div>
              {visits.map((v, i) => (
                <VisitCard key={v.id} visit={v} index={i} total={visits.length} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
