'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Search,
  X,
  Plus,
  ChevronRight,
  Calendar,
  Phone,
  CreditCard,
  User,
} from 'lucide-react';
import { usePatientStore, PatientRecord } from '@/stores/usePatientStore';
import { cn } from '@/lib/utils';

// ── Register Patient Modal ─────────────────────────────────────────────────────

interface RegisterModalProps {
  onClose: () => void;
  onSave: (data: Omit<PatientRecord, 'id' | 'createdAt' | 'visits'>) => void;
}

function RegisterModal({ onClose, onSave }: RegisterModalProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'M' | 'F' | 'Other'>('M');
  const [phone, setPhone] = useState('');
  const [abhaId, setAbhaId] = useState('');

  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => { nameRef.current?.focus(); }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !age || !phone.trim()) return;
    onSave({ name: name.trim(), age: parseInt(age), gender, phone: phone.trim(), abhaId: abhaId.trim() || undefined });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full sm:max-w-md bg-surface rounded-t-2xl sm:rounded-2xl p-6 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-secondary">Register New Patient</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-muted hover:text-secondary">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-medium text-secondary mb-1 block">Full Name *</label>
            <input
              ref={nameRef}
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Arvind Patel"
              className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-secondary mb-1 block">Age *</label>
              <input
                type="number"
                min={0}
                max={120}
                value={age}
                onChange={e => setAge(e.target.value)}
                placeholder="35"
                className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-secondary mb-1 block">Gender *</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value as 'M' | 'F' | 'Other')}
                className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-secondary mb-1 block">Phone *</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile number"
              className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-secondary mb-1 block">
              ABHA ID <span className="text-muted font-normal">(optional)</span>
            </label>
            <input
              value={abhaId}
              onChange={e => setAbhaId(e.target.value)}
              placeholder="XX-XXXX-XXXX-XXXX"
              className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim() || !age || !phone.trim()}
            className="mt-2 h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Register Patient
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Patient Card ───────────────────────────────────────────────────────────────

function PatientCard({ patient, onClick }: { patient: PatientRecord; onClick: () => void }) {
  const lastVisit = patient.visits[patient.visits.length - 1];
  const lastVisitDate = lastVisit
    ? new Date(lastVisit.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;
  const genderLabel = { M: 'Male', F: 'Female', Other: 'Other' }[patient.gender];

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left bg-surface rounded-xl border border-border p-4 hover:border-primary/30 hover:shadow-sm active:bg-primary/5 transition-all duration-150"
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-sm font-bold',
          patient.gender === 'M' ? 'bg-blue-50 text-blue-600' : patient.gender === 'F' ? 'bg-pink-50 text-pink-600' : 'bg-purple-50 text-purple-600'
        )}>
          {patient.name.charAt(0)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-secondary truncate">{patient.name}</p>
            <span className="text-xs text-muted shrink-0">{patient.age}y / {genderLabel}</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1 text-xs text-muted">
              <Phone size={11} strokeWidth={2} />
              {patient.phone}
            </span>
            {patient.abhaId && (
              <span className="flex items-center gap-1 text-xs text-muted">
                <CreditCard size={11} strokeWidth={2} />
                {patient.abhaId}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs font-medium text-primary bg-primary-light px-2 py-0.5 rounded-full">
              {patient.visits.length} visit{patient.visits.length !== 1 ? 's' : ''}
            </span>
            {lastVisitDate && (
              <span className="flex items-center gap-1 text-xs text-muted">
                <Calendar size={11} strokeWidth={2} />
                Last: {lastVisitDate}
              </span>
            )}
          </div>
        </div>

        <ChevronRight size={16} strokeWidth={2} className="text-muted shrink-0 mt-1" />
      </div>
    </button>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function PatientsPage() {
  const router = useRouter();
  const { getAllPatients, searchPatients, addPatient } = usePatientStore();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showRegister, setShowRegister] = useState(false);

  // Debounce search 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const patients = debouncedQuery.trim()
    ? searchPatients(debouncedQuery.trim())
    : getAllPatients();

  // Sort: most recently visited first
  const sorted = [...patients].sort((a, b) => {
    const aDate = a.visits.length ? a.visits[a.visits.length - 1].date : a.createdAt;
    const bDate = b.visits.length ? b.visits[b.visits.length - 1].date : b.createdAt;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });

  function handleRegister(data: Omit<PatientRecord, 'id' | 'createdAt' | 'visits'>) {
    const id = `p-${Date.now()}`;
    addPatient({ ...data, id, createdAt: new Date().toISOString(), visits: [] });
    setShowRegister(false);
    router.push(`/patients/${id}`);
  }

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Page header */}
        <div className="bg-surface border-b border-border px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center">
                <Users size={18} strokeWidth={2} className="text-primary" />
              </div>
              <div>
                <h1 className="text-base font-bold text-secondary leading-tight">Patient Records</h1>
                <p className="text-[11px] text-muted leading-none">{sorted.length} patient{sorted.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRegister(true)}
              className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors active:scale-95"
            >
              <Plus size={15} strokeWidth={2.5} />
              Register New
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search size={15} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by name, phone, or ABHA ID…"
              className="w-full h-10 pl-9 pr-9 rounded-xl border border-border bg-background text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary focus:bg-white transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-muted hover:text-secondary"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Patient list */}
        <div className="flex-1 overflow-y-auto">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <User size={24} strokeWidth={1.5} className="text-muted" />
              </div>
              <p className="text-sm font-medium text-secondary">
                {debouncedQuery ? 'No patients found' : 'No patients yet'}
              </p>
              <p className="text-xs text-muted max-w-[200px]">
                {debouncedQuery
                  ? `No results for "${debouncedQuery}"`
                  : 'Register your first patient or complete a consultation'}
              </p>
              {!debouncedQuery && (
                <button
                  type="button"
                  onClick={() => setShowRegister(true)}
                  className="mt-2 flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-white text-xs font-semibold"
                >
                  <Plus size={14} />
                  Register New Patient
                </button>
              )}
            </div>
          ) : (
            <div className="p-4 flex flex-col gap-3">
              {sorted.map(p => (
                <PatientCard
                  key={p.id}
                  patient={p}
                  onClick={() => router.push(`/patients/${p.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Register modal */}
      {showRegister && (
        <RegisterModal onClose={() => setShowRegister(false)} onSave={handleRegister} />
      )}
    </>
  );
}
