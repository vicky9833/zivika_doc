'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Settings,
  User,
  Building2,
  Stethoscope,
  Eye,
  Upload,
  Mic,
  FileText,
  CheckCircle2,
  IndianRupee,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDoctorStore, ClinicSetup } from '@/stores/useDoctorStore';
import { useQueueStore } from '@/stores/useQueueStore';

const SPECIALITIES = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Orthopedic',
  'ENT',
  'Gynecologist',
  'Ophthalmologist',
  'Psychiatrist',
  'Neurologist',
  'Urologist',
  'Pulmonologist',
  'Other',
];

const TEMPLATES: { id: ClinicSetup['prescriptionTemplate']; color: string }[] = [
  { id: 'classic', color: 'bg-slate-600' },
  { id: 'modern', color: 'bg-primary' },
  { id: 'minimal', color: 'bg-slate-400' },
  { id: 'elegant', color: 'bg-amber-600' },
];

// ── Shared input class ────────────────────────────────────────────────────────
const inputCls =
  'w-full h-11 rounded-lg border border-border bg-white px-3 text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors duration-150';

// ── Section card wrapper ──────────────────────────────────────────────────────
function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <Icon size={18} strokeWidth={1.75} className="text-primary shrink-0" />
        <h2 className="text-base font-semibold text-secondary">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ── Live Prescription Preview ─────────────────────────────────────────────────
function PrescriptionPreview({ form }: { form: ClinicSetup }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6 sticky top-6">
      <div className="flex items-center gap-2 mb-4">
        <Eye size={18} strokeWidth={1.75} className="text-primary shrink-0" />
        <h2 className="text-base font-semibold text-secondary">Prescription Preview</h2>
      </div>

      {/* Mini prescription header */}
      <div className="border border-border rounded-lg p-4 bg-white">
        {/* Logo or initial + clinic name */}
        <div className="flex items-start gap-3 mb-3">
          {form.clinicLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.clinicLogo}
              alt="Clinic logo"
              className="h-14 w-14 object-contain rounded shrink-0"
            />
          ) : (
            <div className="h-14 w-14 rounded bg-primary-light flex items-center justify-center shrink-0">
              <span className="text-primary font-bold text-xl select-none">
                {form.clinicName ? form.clinicName[0].toUpperCase() : 'C'}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-base text-secondary leading-tight truncate">
              {form.clinicName || 'Clinic Name'}
            </p>
            <p className="text-xs text-muted mt-0.5 leading-snug line-clamp-2">
              {form.clinicAddress || 'Clinic address will appear here'}
            </p>
            {form.clinicPhone && (
              <p className="text-xs text-muted mt-0.5">📞 {form.clinicPhone}</p>
            )}
          </div>
        </div>

        {/* Dashed divider */}
        <div className="border-t border-dashed border-border my-3" />

        {/* Doctor details */}
        <div>
          <p className="font-semibold text-sm text-secondary">
            {form.doctorName || 'Doctor Name'}
          </p>
          {form.qualifications && (
            <p className="text-xs text-muted mt-0.5">{form.qualifications}</p>
          )}
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted">{form.speciality || 'Speciality'}</p>
            {form.registrationNumber && (
              <p className="text-xs text-muted">Reg: {form.registrationNumber}</p>
            )}
          </div>
        </div>

        {/* Dashed divider */}
        <div className="border-t border-dashed border-border mt-3 mb-2" />

        <p className="text-[10px] text-muted text-center">
          This is how the top of your prescription will appear
        </p>
      </div>
    </div>
  );
}

// ── Payments & Collections Tab ────────────────────────────────────────────────
function PaymentsTab() {
  const patients = useQueueStore((s) => s.patients);
  const donePatientsWithFee = patients.filter(
    (p) => p.status === 'done' && p.consultationFee !== undefined
  );

  const totalToday = donePatientsWithFee.reduce((sum, p) => sum + (p.consultationFee ?? 0), 0);
  const cashTotal = donePatientsWithFee
    .filter((p) => p.paymentMode === 'cash')
    .reduce((sum, p) => sum + (p.consultationFee ?? 0), 0);
  const upiTotal = donePatientsWithFee
    .filter((p) => p.paymentMode === 'upi')
    .reduce((sum, p) => sum + (p.consultationFee ?? 0), 0);

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface border border-border rounded-xl p-4 border-l-[3px] border-l-success">
          <p className="text-xs text-muted mb-1">Total Today</p>
          <p className="text-lg font-bold text-secondary">₹{totalToday}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 border-l-[3px] border-l-primary">
          <p className="text-xs text-muted mb-1 flex items-center gap-1"><Banknote size={11} /> Cash</p>
          <p className="text-lg font-bold text-secondary">₹{cashTotal}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 border-l-[3px] border-l-accent">
          <p className="text-xs text-muted mb-1 flex items-center gap-1"><Smartphone size={11} /> UPI</p>
          <p className="text-lg font-bold text-secondary">₹{upiTotal}</p>
        </div>
      </div>

      {/* Entry list */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border">
          <p className="text-sm font-semibold text-secondary">Today&apos;s Collections</p>
        </div>
        {donePatientsWithFee.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <IndianRupee size={28} strokeWidth={1.25} className="text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-muted">No fees recorded today yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {donePatientsWithFee.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center shrink-0 text-xs font-semibold text-success">
                  {p.queueNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary truncate">{p.name}</p>
                  {p.consultationEndedAt && (
                    <p className="text-xs text-muted">{formatTime(p.consultationEndedAt)}</p>
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium px-2 py-0.5 rounded-full shrink-0',
                    p.paymentMode === 'upi' ? 'bg-blue-50 text-accent' : 'bg-slate-50 text-subtle'
                  )}
                >
                  {p.paymentMode === 'upi' ? 'UPI' : 'Cash'}
                </span>
                <span className="text-sm font-semibold text-secondary shrink-0">
                  ₹{p.consultationFee}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const store = useDoctorStore();
  const updateSetup = useDoctorStore((s) => s.updateSetup);
  const setClinicLogo = useDoctorStore((s) => s.setClinicLogo);
  const removeClinicLogo = useDoctorStore((s) => s.removeClinicLogo);

  const [activeTab, setActiveTab] = useState<'profile' | 'payments'>('profile');

  // Local form state — initialised from store (demo data on first load)
  const [form, setForm] = useState<ClinicSetup>({
    doctorName: store.doctorName,
    qualifications: store.qualifications,
    registrationNumber: store.registrationNumber,
    speciality: store.speciality,
    clinicName: store.clinicName,
    clinicAddress: store.clinicAddress,
    clinicPhone: store.clinicPhone,
    clinicLogo: store.clinicLogo,
    defaultConsultationFee: store.defaultConsultationFee,
    defaultRecordingMode: store.defaultRecordingMode,
    prescriptionTemplate: store.prescriptionTemplate,
    noteFormat: store.noteFormat,
    isSetupComplete: store.isSetupComplete,
  });

  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync logo from store to form (e.g. external removal)
  useEffect(() => {
    setForm((f) => ({ ...f, clinicLogo: store.clinicLogo }));
  }, [store.clinicLogo]);

  const set = useCallback(
    <K extends keyof ClinicSetup>(key: K, value: ClinicSetup[K]) => {
      setForm((f) => ({ ...f, [key]: value }));
    },
    []
  );

  function handleSave() {
    updateSetup({ ...form, isSetupComplete: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) return;
    if (file.size > 2 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      setClinicLogo(base64);
      setForm((f) => ({ ...f, clinicLogo: base64 }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function handleRemoveLogo() {
    removeClinicLogo();
    setForm((f) => ({ ...f, clinicLogo: undefined }));
  }

  return (
    <div className="max-w-5xl mx-auto pb-28 md:pb-8">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center shrink-0 mt-0.5">
          <Settings size={22} strokeWidth={1.75} className="text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-secondary leading-tight">
            Clinic Settings
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Configure your clinic profile and preferences
          </p>
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl mb-6 w-full md:w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={cn(
            'flex-1 md:flex-none h-9 px-5 rounded-lg text-sm font-medium transition-colors duration-150',
            activeTab === 'profile'
              ? 'bg-surface text-secondary shadow-sm'
              : 'text-muted hover:text-secondary'
          )}
        >
          Clinic Profile
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={cn(
            'flex-1 md:flex-none h-9 px-5 rounded-lg text-sm font-medium transition-colors duration-150 flex items-center justify-center gap-1.5',
            activeTab === 'payments'
              ? 'bg-surface text-secondary shadow-sm'
              : 'text-muted hover:text-secondary'
          )}
        >
          <IndianRupee size={13} strokeWidth={2} />
          Payments
        </button>
      </div>

      {/* ── Payments Tab ─────────────────────────────────────────────────── */}
      {activeTab === 'payments' && <PaymentsTab />}

      {/* ── Profile Tab ──────────────────────────────────────────────────── */}
      {activeTab === 'profile' && (
      <>
      <div className="flex flex-col md:flex-row gap-6">

        {/* ── LEFT: Form ──────────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-5">

          {/* ── Section 1: Doctor Profile ─────────────────────────────────── */}
          <SectionCard icon={User} title="Doctor Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Doctor Name <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={form.doctorName}
                  onChange={(e) => set('doctorName', e.target.value)}
                  placeholder="Dr. Full Name"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Qualifications
                </label>
                <input
                  type="text"
                  value={form.qualifications}
                  onChange={(e) => set('qualifications', e.target.value)}
                  placeholder="e.g., MBBS, MD (Gen Med)"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={form.registrationNumber}
                  onChange={(e) => set('registrationNumber', e.target.value)}
                  placeholder="Medical council reg. no."
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Speciality
                </label>
                <select
                  value={form.speciality}
                  onChange={(e) => set('speciality', e.target.value)}
                  className={cn(inputCls, 'cursor-pointer')}
                >
                  {SPECIALITIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </SectionCard>

          {/* ── Section 2: Clinic Information ─────────────────────────────── */}
          <SectionCard icon={Building2} title="Clinic Information">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-subtle mb-1.5">
                    Clinic Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.clinicName}
                    onChange={(e) => set('clinicName', e.target.value)}
                    placeholder="Your Clinic Name"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-subtle mb-1.5">
                    Clinic Phone
                  </label>
                  <input
                    type="tel"
                    value={form.clinicPhone}
                    onChange={(e) => set('clinicPhone', e.target.value)}
                    placeholder="10-digit number"
                    maxLength={10}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Clinic Address
                </label>
                <textarea
                  value={form.clinicAddress}
                  onChange={(e) => set('clinicAddress', e.target.value)}
                  placeholder="Full clinic address"
                  rows={2}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors duration-150 resize-none"
                />
              </div>

              {/* Logo upload */}
              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Clinic Logo
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={handleLogoFile}
                />
                {form.clinicLogo ? (
                  <div className="border-2 border-dashed border-primary rounded-xl p-4 flex flex-col items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.clinicLogo}
                      alt="Clinic logo preview"
                      className="max-h-16 object-contain rounded"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="text-xs text-error hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 hover:border-primary hover:bg-primary-light/30 transition-colors duration-150 group"
                  >
                    <Upload
                      size={24}
                      strokeWidth={1.5}
                      className="text-muted group-hover:text-primary transition-colors"
                    />
                    <span className="text-sm font-medium text-subtle group-hover:text-primary transition-colors">
                      Upload clinic logo
                    </span>
                    <span className="text-xs text-muted">PNG or JPG, max 2MB</span>
                  </button>
                )}
              </div>
            </div>
          </SectionCard>

          {/* ── Section 3: Consultation Preferences ───────────────────────── */}
          <SectionCard icon={Stethoscope} title="Consultation Preferences">
            <div className="space-y-6">

              {/* Consultation fee */}
              <div>
                <label className="block text-xs font-medium text-subtle mb-1.5">
                  Default Consultation Fee
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-subtle pointer-events-none select-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={form.defaultConsultationFee}
                    onChange={(e) => set('defaultConsultationFee', Number(e.target.value))}
                    placeholder="500"
                    min={0}
                    className={cn(inputCls, 'pl-7')}
                  />
                </div>
              </div>

              {/* Recording mode toggle cards */}
              <div>
                <label className="block text-xs font-medium text-subtle mb-2">
                  Default Recording Mode
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        id: 'full-ambient' as const,
                        icon: Mic,
                        title: 'Full Ambient',
                        desc: 'Records entire consultation, generates complete notes',
                      },
                      {
                        id: 'prescription-only' as const,
                        icon: FileText,
                        title: 'Prescription Only',
                        desc: 'No recording, doctor dictates medicines only',
                      },
                    ] satisfies {
                      id: ClinicSetup['defaultRecordingMode'];
                      icon: React.ElementType;
                      title: string;
                      desc: string;
                    }[]
                  ).map(({ id, icon: Icon, title, desc }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => set('defaultRecordingMode', id)}
                      className={cn(
                        'flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors duration-150',
                        form.defaultRecordingMode === id
                          ? 'border-primary bg-primary-light'
                          : 'border-border bg-white hover:border-primary/40'
                      )}
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.75}
                        className={cn(
                          'shrink-0 mt-0.5',
                          form.defaultRecordingMode === id ? 'text-primary' : 'text-muted'
                        )}
                      />
                      <div>
                        <p
                          className={cn(
                            'text-sm font-medium',
                            form.defaultRecordingMode === id ? 'text-primary' : 'text-secondary'
                          )}
                        >
                          {title}
                        </p>
                        <p className="text-xs text-muted mt-0.5 leading-snug">{desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note format toggle cards */}
              <div>
                <label className="block text-xs font-medium text-subtle mb-2">
                  Note Format
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        id: 'indian' as const,
                        title: 'Indian Format',
                        desc: 'Chief Complaint · History · Examination · Diagnosis · Treatment · Advice · Follow-Up',
                      },
                      {
                        id: 'soap' as const,
                        title: 'SOAP Format',
                        desc: 'Subjective · Objective · Assessment · Plan',
                      },
                    ] satisfies {
                      id: ClinicSetup['noteFormat'];
                      title: string;
                      desc: string;
                    }[]
                  ).map(({ id, title, desc }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => set('noteFormat', id)}
                      className={cn(
                        'flex flex-col gap-1 p-4 rounded-xl border-2 text-left transition-colors duration-150',
                        form.noteFormat === id
                          ? 'border-primary bg-primary-light'
                          : 'border-border bg-white hover:border-primary/40'
                      )}
                    >
                      <p
                        className={cn(
                          'text-sm font-medium',
                          form.noteFormat === id ? 'text-primary' : 'text-secondary'
                        )}
                      >
                        {title}
                        {id === 'indian' && (
                          <span className="ml-2 text-[10px] font-medium bg-primary text-white px-1.5 py-0.5 rounded-full">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted leading-snug">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Prescription template */}
              <div>
                <label className="block text-xs font-medium text-subtle mb-2">
                  Prescription Template
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {TEMPLATES.map(({ id, color }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => set('prescriptionTemplate', id)}
                      className={cn(
                        'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-colors duration-150',
                        form.prescriptionTemplate === id
                          ? 'border-primary ring-2 ring-primary/20 bg-primary-light'
                          : 'border-border bg-white hover:border-primary/40'
                      )}
                    >
                      <div className={cn('w-8 h-8 rounded-lg', color)} aria-hidden="true" />
                      <span
                        className={cn(
                          'text-xs font-medium capitalize',
                          form.prescriptionTemplate === id ? 'text-primary' : 'text-subtle'
                        )}
                      >
                        {id}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* ── Desktop save button ───────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="h-11 px-8 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-medium transition-colors duration-150"
            >
              Save Settings
            </button>
            <span
              className={cn(
                'flex items-center gap-1.5 text-sm font-medium text-success transition-all duration-300',
                saved ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
              )}
            >
              <CheckCircle2 size={16} strokeWidth={2} />
              Saved
            </span>
          </div>
        </div>

        {/* ── RIGHT: Live Preview ──────────────────────────────────────────── */}
        <div className="md:w-[320px] shrink-0">
          <PrescriptionPreview form={form} />
        </div>
      </div>

      {/* ── Mobile sticky save bar ────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-[60px] left-0 right-0 z-30 bg-surface border-t border-border px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 h-11 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-medium transition-colors duration-150"
        >
          Save Settings
        </button>
        <span
          className={cn(
            'flex items-center gap-1 text-sm font-medium text-success transition-all duration-300 shrink-0',
            saved ? 'opacity-100' : 'opacity-0'
          )}
        >
          <CheckCircle2 size={16} strokeWidth={2} />
          Saved
        </span>
      </div>
      </>
      )} {/* end profile tab */}
    </div>
  );
}
