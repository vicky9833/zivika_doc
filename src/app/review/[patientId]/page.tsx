'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, Send, Loader2, QrCode, ChevronDown, ChevronUp, Eye, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useConsultationStore } from '@/stores/useConsultationStore';
import type { MedicineEntry } from '@/stores/useConsultationStore';
import { useDoctorStore } from '@/stores/useDoctorStore';
import { useQueueStore } from '@/stores/useQueueStore';
import { usePatientStore } from '@/stores/usePatientStore';
import type { Visit } from '@/stores/usePatientStore';
import { EditableField } from '@/components/review/EditableField';
import { PrescriptionTable } from '@/components/review/PrescriptionTable';
import { SuccessOverlay } from '@/components/review/SuccessOverlay';

// ── Follow-up quick-select ────────────────────────────────────────────────────
const FOLLOWUP_PRESETS = [
  { label: '3 days',  days: 3 },
  { label: '5 days',  days: 5 },
  { label: '7 days',  days: 7 },
  { label: '15 days', days: 15 },
  { label: '1 month', days: 30 },
  { label: 'Custom',  days: -1 },
];

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Parse strings like "3 days", "5 days", "7 days", "15 days", "1 month",
 *  "2 weeks", "X days (after investigation reports)", etc.  */
function parseFollowUpDays(raw: string): number {
  if (!raw) return 7;
  const r = raw.toLowerCase();
  if (r.includes('month')) return 30;
  if (r.includes('week')) {
    const m = r.match(/(\d+)\s*week/);
    return m ? parseInt(m[1]) * 7 : 14;
  }
  const m = r.match(/(\d+)\s*day/);
  return m ? parseInt(m[1]) : 7;
}

// ── Editable inline text for patient bar ────────────────────────────────────
function InlineEdit({
  value,
  onChange,
  placeholder,
  className,
  widthClass = 'w-24',
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  widthClass?: string;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => { if (!editing) setDraft(value); }, [value, editing]);

  if (readOnly) {
    return (
      <span className={cn('text-sm text-secondary', className)}>
        {value || <span className="italic text-muted">{placeholder}</span>}
      </span>
    );
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => { setEditing(false); onChange(draft); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { setEditing(false); onChange(draft); }
          if (e.key === 'Escape') { setDraft(value); setEditing(false); }
        }}
        placeholder={placeholder}
        className={cn(
          widthClass,
          'text-sm bg-primary/5 border border-primary/30 rounded px-1.5 py-0.5',
          'focus:outline-none focus:border-primary/50',
          className
        )}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className="cursor-pointer hover:underline decoration-primary/40 underline-offset-2 transition-all duration-100"
    >
      {value || <span className="italic text-muted">{placeholder}</span>}
    </span>
  );
}

// ── Vitals row ────────────────────────────────────────────────────────────────
interface VitalsData {
  bloodPressure: string;
  pulse: string;
  temperature: string;
  weight: string;
  spo2: string;
}

function VitalsRow({
  vitals,
  onChange,
  readOnly = false,
}: {
  vitals: VitalsData;
  onChange: (key: keyof VitalsData, v: string) => void;
  readOnly?: boolean;
}) {
  const hasAny = Object.values(vitals).some(Boolean);
  const [open, setOpen] = useState(hasAny);

  const items: { key: keyof VitalsData; label: string; unit: string }[] = [
    { key: 'bloodPressure', label: 'BP',    unit: 'mmHg' },
    { key: 'pulse',         label: 'Pulse', unit: '/min' },
    { key: 'temperature',   label: 'Temp',  unit: '°F' },
    { key: 'weight',        label: 'Wt',    unit: 'kg' },
    { key: 'spo2',          label: 'SpO₂',  unit: '%' },
  ];

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-[11px] font-semibold text-primary uppercase tracking-wider mb-1 hover:text-primary-dark transition-colors"
      >
        Vitals {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>
      {open && (
        <div className="flex flex-wrap gap-3">
          {items.map(({ key, label, unit }) => (
            <div key={key} className="flex items-center gap-1 text-xs">
              <span className="text-muted font-medium">{label}:</span>
              {readOnly ? (
                <span className="text-secondary">{vitals[key] || '—'}</span>
              ) : (
                <InlineEdit
                  value={vitals[key]}
                  onChange={(v) => onChange(key, v)}
                  placeholder="—"
                  widthClass="w-16"
                />
              )}
              {vitals[key] && <span className="text-muted">{unit}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Discard confirmation dialog ───────────────────────────────────────────────
function DiscardDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl p-6 mx-4 w-full max-w-sm shadow-2xl">
        <h3 className="text-base font-semibold text-secondary mb-2">Discard Note?</h3>
        <p className="text-sm text-muted mb-5">
          This will permanently discard the generated note. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-10 rounded-xl border border-border text-sm font-medium text-secondary hover:bg-slate-50 transition-colors"
          >
            Keep Note
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 h-10 rounded-xl bg-error hover:bg-red-700 text-white text-sm font-medium transition-colors"
          >
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ReviewPage() {
  const router = useRouter();
  const consultation = useConsultationStore();
  const doctor = useDoctorStore();
  const markDone = useQueueStore((s) => s.markDone);
  const patientStore = usePatientStore();

  const isPrescriptionOnly = consultation.recordingMode === 'prescription-only';

  // Redirect if no generated note
  useEffect(() => {
    if (!consultation.generatedNote) {
      router.replace('/scribe');
    }
  }, [consultation.generatedNote, router]);

  const note = consultation.generatedNote;

  // ── Local editable state, initialised from store ──────────────────────────
  const [chiefComplaint, setChiefComplaint] = useState(note?.chiefComplaint ?? '');
  const [history, setHistory] = useState(note?.history ?? '');
  const [examination, setExamination] = useState(note?.examination ?? '');
  const [diagnosis, setDiagnosis] = useState(note?.diagnosis ?? '');
  const [medicines, setMedicines] = useState<MedicineEntry[]>(note?.treatment ?? []);
  const [advice, setAdvice] = useState(note?.advice ?? '');
  const [investigations, setInvestigations] = useState(note?.investigations ?? '');

  // Patient editable fields
  const [patientName, setPatientName] = useState(consultation.patientName);
  const [patientAge, setPatientAge] = useState(String(consultation.patientAge));
  const [patientGender, setPatientGender] = useState(consultation.patientGender);

  // Vitals editable
  const [vitals, setVitals] = useState<VitalsData>({ ...consultation.vitals });
  const handleVitalChange = useCallback((key: keyof VitalsData, v: string) => {
    setVitals((prev) => ({ ...prev, [key]: v }));
  }, []);

  // Follow-up
  const initialDays = parseFollowUpDays(note?.followUp ?? '7 days');
  const [selectedPreset, setSelectedPreset] = useState<number>(initialDays);
  const [followUpDate, setFollowUpDate] = useState<Date>(addDays(initialDays));

  function handlePresetClick(days: number) {
    if (days === -1) return; // Custom — just highlight, date unchanged for now
    setSelectedPreset(days);
    setFollowUpDate(addDays(days));
  }

  // ── Sending state ─────────────────────────────────────────────────────────
  const [sending, setSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDiscard, setShowDiscard] = useState(false);

  // ── View toggle ───────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'doctor' | 'patient'>('doctor');
  const isPatientView = viewMode === 'patient';

  async function handleApproveAndSend() {
    if (sending) return;
    setSending(true);

    // Simulate PDF generation (1s) + WhatsApp (0.5s)
    await new Promise((r) => setTimeout(r, 1000));
    await new Promise((r) => setTimeout(r, 500));

    // Build visit record for patient history
    const newVisit: Visit = {
      id: `v-${Date.now()}`,
      date: new Date().toISOString(),
      reason: consultation.reason,
      recordingMode: consultation.recordingMode,
      note: isPrescriptionOnly
        ? undefined
        : {
            chiefComplaint,
            history,
            examination,
            diagnosis,
            advice,
            investigations,
            followUp: followUpStr,
          },
      prescription: medicines,
      vitals: {
        bloodPressure: vitals.bloodPressure,
        pulse: vitals.pulse,
        temperature: vitals.temperature,
        weight: vitals.weight,
        spo2: vitals.spo2,
      },
      consultationFee: doctor.defaultConsultationFee,
      paymentMode: 'cash',
    };

    // Save to patient store — create patient if not found
    if (consultation.patientId) {
      const existing = patientStore.getPatient(consultation.patientId);
      if (existing) {
        patientStore.addVisit(consultation.patientId, newVisit);
      } else {
        patientStore.addPatient({
          id: consultation.patientId,
          name: patientName,
          age: parseInt(patientAge) || consultation.patientAge,
          gender: patientGender,
          phone: '',
          createdAt: new Date().toISOString(),
          visits: [newVisit],
        });
      }
      markDone(consultation.patientId, doctor.defaultConsultationFee, 'cash');
    }

    setSending(false);
    setShowSuccess(true);
  }

  function handleDiscard() {
    consultation.resetConsultation();
    router.replace('/scribe');
  }

  function handleNextPatient() {
    consultation.resetConsultation();
    router.replace('/queue');
  }

  function handleViewPDF() {
    // V1 placeholder
    alert('PDF download coming soon in V1.1');
  }

  if (!note) return null;

  const todayStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const followUpStr = formatDate(followUpDate);

  return (
    <>
      {/* ── Page background ───────────────────────────────────────────────── */}
      <div
        className="min-h-screen bg-slate-100 pb-24"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 88px)' }}
      >
        {/* ── Print styles ────────────────────────────────────────────────── */}
        <style>{`
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; }
            .prescription-paper {
              box-shadow: none !important;
              border-radius: 0 !important;
              max-width: 100% !important;
            }
          }
        `}</style>

        {/* ── Top bar ────────────────────────────────────────────────────── */}
        <div className="no-print sticky top-0 z-30 bg-surface border-b border-border h-12 flex items-center px-4 gap-3">
          <button
            type="button"
            onClick={() => setShowDiscard(true)}
            className="text-sm text-muted hover:text-secondary transition-colors"
          >
            ← Back
          </button>
          <div className="flex-1" />
          <p className="text-sm font-medium text-secondary">Review Prescription</p>
          <div className="flex-1" />
          <div className="w-[52px]" /> {/* balance */}
        </div>

        {/* ── Prescription paper ─────────────────────────────────────────── */}
        <div className="prescription-paper bg-white mx-auto w-full max-w-[800px] md:mt-6 md:mb-6 md:rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_16px_rgba(0,0,0,0.07)] overflow-hidden">

          {/* Section A — Clinic Header */}
          <div className="h-1.5 bg-primary w-full" />

          <div className="px-6 pt-5 pb-4">
            <div className="flex items-start gap-4">
              {/* Logo or initial */}
              <div className="shrink-0">
                {doctor.clinicLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={doctor.clinicLogo}
                    alt="Clinic logo"
                    className="h-14 w-14 object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center">
                    <span className="text-primary font-bold text-xl select-none">
                      {doctor.clinicName ? doctor.clinicName[0].toUpperCase() : 'C'}
                    </span>
                  </div>
                )}
              </div>

              {/* Clinic details */}
              <div className="flex-1 min-w-0">
                <p className="text-xl font-bold text-secondary leading-tight">
                  {doctor.clinicName || 'Clinic Name'}
                </p>
                <p className="text-xs text-muted mt-0.5 leading-snug">
                  {doctor.clinicAddress}
                </p>
                {doctor.clinicPhone && (
                  <p className="text-xs text-muted mt-0.5 flex items-center gap-1">
                    <Phone size={11} />
                    {doctor.clinicPhone}
                  </p>
                )}
              </div>

              {/* Doctor details */}
              <div className="shrink-0 text-right">
                <p className="text-base font-semibold text-secondary">
                  {doctor.doctorName}
                </p>
                {doctor.qualifications && (
                  <p className="text-xs text-muted mt-0.5">{doctor.qualifications}</p>
                )}
                <p className="text-xs text-muted mt-0.5">
                  {doctor.speciality}
                  {doctor.registrationNumber && ` · Reg: ${doctor.registrationNumber}`}
                </p>
              </div>
            </div>

            {/* Dashed divider */}
            <div className="border-t border-dashed border-border mt-5" />
          </div>

          {/* ── View toggle + mode badges ─────────────────────────────────────── */}
          <div className="px-6 pb-3 no-print">
            <div className="flex items-center justify-between gap-4">
              {/* View toggle */}
              <div className="flex gap-1 p-0.5 bg-slate-100 rounded-lg w-fit">
                <button type="button" onClick={() => setViewMode('doctor')}
                  className={cn(
                    'flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium transition-colors duration-150',
                    viewMode === 'doctor' ? 'bg-white text-secondary shadow-sm' : 'text-muted hover:text-secondary'
                  )}>
                  <Stethoscope size={13} strokeWidth={2} />
                  Doctor View
                </button>
                <button type="button" onClick={() => setViewMode('patient')}
                  className={cn(
                    'flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium transition-colors duration-150',
                    viewMode === 'patient' ? 'bg-white text-secondary shadow-sm' : 'text-muted hover:text-secondary'
                  )}>
                  <Eye size={13} strokeWidth={2} />
                  Patient View
                </button>
              </div>
              {/* Mode badge */}
              <span className={cn(
                'text-[11px] font-medium px-2.5 py-1 rounded-full',
                isPrescriptionOnly
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-primary-light text-primary border border-primary/20'
              )}>
                {isPrescriptionOnly ? 'Prescription Only' : 'Full Ambient'}
              </span>
            </div>
            {isPatientView && (
              <div className="mt-2 bg-accent/5 border border-accent/15 rounded-lg px-3 py-2">
                <p className="text-xs text-accent font-medium">This is what your patient will receive on WhatsApp</p>
              </div>
            )}
            {isPrescriptionOnly && !isPatientView && (
              <p className="mt-2 text-xs text-muted italic">Prescription Only mode — clinical notes not recorded</p>
            )}
          </div>

          {/* Section B — Patient Details Bar */}
          <div className="px-6 pb-4">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span>
                  <span className="text-muted font-medium text-xs">Patient: </span>
                  <span className="font-semibold text-secondary">
                    <InlineEdit value={patientName} onChange={setPatientName} placeholder="Name" widthClass="w-32" readOnly={isPatientView} />
                  </span>
                </span>
                <span>
                  <span className="text-muted font-medium text-xs">Age: </span>
                  <InlineEdit value={patientAge} onChange={setPatientAge} placeholder="—" widthClass="w-10" readOnly={isPatientView} />
                  <span className="text-muted text-xs ml-0.5">yrs</span>
                </span>
                <span>
                  <span className="text-muted font-medium text-xs">Gender: </span>
                  <InlineEdit value={patientGender} onChange={(v) => setPatientGender(v as 'M' | 'F' | 'Other')} placeholder="—" widthClass="w-14" readOnly={isPatientView} />
                </span>
                <span className="ml-auto text-xs text-muted">
                  {todayStr}
                </span>
              </div>

              {/* Vitals — doctor view only */}
              {!isPatientView && <VitalsRow vitals={vitals} onChange={handleVitalChange} />}
            </div>
          </div>

          {/* Section C — Clinical Notes (doctor view + full-ambient only) */}
          {!isPatientView && !isPrescriptionOnly && (
            <div className="px-6 pb-2">
              <EditableField label="Chief Complaint" value={chiefComplaint} onChange={setChiefComplaint} placeholder="Tap to add chief complaint..." />
              <EditableField label="History"         value={history}        onChange={setHistory}        placeholder="Tap to add history..." />
              <EditableField label="On Examination"  value={examination}    onChange={setExamination}    placeholder="Tap to add examination findings..." />
              <EditableField label="Diagnosis"       value={diagnosis}      onChange={setDiagnosis}      placeholder="Tap to add diagnosis..." />
            </div>
          )}

          {/* Section D — Prescription Table */}
          <div className="px-6 pb-4">
            <div className="flex items-center gap-2 mb-3">
              <p className={cn('font-bold text-primary', isPrescriptionOnly && !isPatientView ? 'text-xl' : 'text-base')}>
                ℞ Prescription
              </p>
              {isPrescriptionOnly && !isPatientView && (
                <span className="text-xs text-muted">(tap any cell to edit)</span>
              )}
            </div>
            <PrescriptionTable medicines={medicines} onChange={isPatientView ? () => {} : setMedicines} />
          </div>

          {/* Section E — Advice */}
          <div className="px-6 pb-2">
            {isPatientView ? (
              <div className="mb-4">
                <p className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-1.5">Advice</p>
                <p className="text-sm text-secondary leading-relaxed px-3 py-2">
                  {advice || <span className="italic text-muted">No advice recorded</span>}
                </p>
              </div>
            ) : (
              <EditableField label="Advice" value={advice} onChange={setAdvice} placeholder="Tap to add advice..." />
            )}
          </div>

          {/* Section F — Investigations (doctor view only) */}
          {!isPatientView && (
            <div className="px-6 pb-2">
              <EditableField
                label="Investigations Ordered"
                value={investigations}
                onChange={setInvestigations}
                placeholder="No investigations ordered"
              />
            </div>
          )}

          {/* Section G — Follow-Up */}
          <div className="px-6 pb-5">
            <p className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">Follow-Up</p>
            {!isPatientView && (
              <div className="flex flex-wrap gap-2 mb-2">
                {FOLLOWUP_PRESETS.map(({ label, days }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handlePresetClick(days)}
                    className={cn(
                      'text-xs rounded-full px-3 py-1 border transition-colors duration-150',
                      selectedPreset === days && days !== -1
                        ? 'bg-primary text-white border-primary'
                        : 'bg-slate-100 text-subtle border-border hover:border-primary/40 hover:text-secondary'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <p className="text-sm text-secondary">
              Follow up on: <span className="font-medium">{followUpStr}</span>
            </p>
          </div>

          {/* Section H — Document Footer */}
          <div className="px-6 pb-6">
            <div className="border-t border-dashed border-border mt-2 mb-4" />
            <div className="flex items-center justify-between gap-4">
              {/* QR placeholder */}
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center border border-border">
                  <QrCode size={24} strokeWidth={1.25} className="text-slate-400" />
                </div>
                <p className="text-[8px] text-muted leading-tight text-center max-w-[60px]">
                  Scan for digital record
                </p>
              </div>

              {/* Center branding */}
              <p className="text-[9px] text-muted text-center leading-relaxed flex-1">
                This prescription was generated using{' '}
                <span className="font-semibold text-primary">Zivika Scribe</span>{' '}
                — India&apos;s Intelligent Health OS
              </p>

              {/* Right text */}
              <p className="text-[9px] text-muted text-right leading-relaxed max-w-[140px]">
                AI-assisted documentation · Doctor reviewed and approved
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Fixed bottom action bar ──────────────────────────────────────── */}
      <div
        className="no-print fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border px-4 py-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
      >
        {/* Mobile: stacked layout */}
        <div className="flex flex-col gap-2 md:hidden">
          <button
            type="button"
            onClick={handleApproveAndSend}
            disabled={sending}
            className={cn(
              'w-full h-12 rounded-xl text-white font-semibold text-base flex items-center justify-center gap-2 transition-all duration-150 btn-approve',
              sending ? 'bg-primary/70 cursor-not-allowed' : 'bg-gradient-to-r from-primary to-primary-dark hover:opacity-95'
            )}
          >
            {sending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send size={18} strokeWidth={2} />
                Approve &amp; Send
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowDiscard(true)}
            disabled={sending}
            className="text-sm text-error font-medium text-center py-1 hover:opacity-80 transition-opacity"
          >
            Discard
          </button>
        </div>

        {/* Desktop: side-by-side */}
        <div className="hidden md:flex items-center justify-between max-w-[800px] mx-auto">
          <button
            type="button"
            onClick={() => setShowDiscard(true)}
            disabled={sending}
            className="text-sm text-error font-medium hover:opacity-80 transition-opacity"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleApproveAndSend}
            disabled={sending}
            className={cn(
              'h-12 px-10 rounded-xl text-white font-semibold text-base flex items-center gap-2 transition-all duration-150 btn-approve',
              sending ? 'bg-primary/70 cursor-not-allowed' : 'bg-gradient-to-r from-primary to-primary-dark hover:opacity-95'
            )}
          >
            {sending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send size={18} strokeWidth={2} />
                Approve &amp; Send
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Discard confirmation dialog ──────────────────────────────────── */}
      {showDiscard && (
        <DiscardDialog onConfirm={handleDiscard} onCancel={() => setShowDiscard(false)} />
      )}

      {/* ── Success overlay ──────────────────────────────────────────────── */}
      <SuccessOverlay
        isVisible={showSuccess}
        patientName={patientName}
        followUpDate={followUpStr}
        onNextPatient={handleNextPatient}
        onViewPDF={handleViewPDF}
      />
    </>
  );
}
