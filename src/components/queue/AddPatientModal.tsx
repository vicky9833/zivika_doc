'use client';

import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useQueueStore } from '@/stores/useQueueStore';
import { cn } from '@/lib/utils';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Gender = 'M' | 'F' | 'Other';

const defaultForm = {
  name: '',
  age: '',
  gender: 'M' as Gender,
  phone: '',
  reason: '',
};

export function AddPatientModal({ isOpen, onClose }: AddPatientModalProps) {
  const addPatient = useQueueStore((s) => s.addPatient);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState<Partial<typeof defaultForm>>({});
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus name input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => nameInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  function validate() {
    const e: Partial<typeof defaultForm> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.age || isNaN(Number(form.age)) || Number(form.age) < 1 || Number(form.age) > 120)
      e.age = 'Invalid';
    if (!form.reason.trim()) e.reason = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    addPatient({
      name: form.name.trim(),
      age: Number(form.age),
      gender: form.gender,
      phone: form.phone.trim(),
      reason: form.reason.trim(),
    });

    setForm(defaultForm);
    setErrors({});
    onClose();
  }

  function handleClose() {
    setForm(defaultForm);
    setErrors({});
    onClose();
  }

  if (!isOpen) return null;

  const formContent = (
    <form onSubmit={handleSubmit} noValidate>
      {/* Modal Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-secondary">Add Patient to Queue</h2>
        <button
          type="button"
          onClick={handleClose}
          className="touch-target flex items-center justify-center text-muted hover:text-subtle rounded-lg transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-secondary mb-1">
            Patient Name <span className="text-error">*</span>
          </label>
          <input
            ref={nameInputRef}
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Enter patient name"
            className={cn(
              'w-full h-11 px-3 border rounded-lg text-sm text-secondary placeholder:text-muted bg-background',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors',
              errors.name ? 'border-error' : 'border-border'
            )}
          />
          {errors.name && <p className="text-xs text-error mt-1">Name is required</p>}
        </div>

        {/* Age + Gender row */}
        <div className="flex gap-3 items-start">
          {/* Age */}
          <div className="w-20 shrink-0">
            <label className="block text-sm font-medium text-secondary mb-1">
              Age <span className="text-error">*</span>
            </label>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="Age"
              min={1}
              max={120}
              className={cn(
                'w-full h-11 px-3 border rounded-lg text-sm text-secondary placeholder:text-muted bg-background',
                'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors',
                errors.age ? 'border-error' : 'border-border'
              )}
            />
            {errors.age && <p className="text-xs text-error mt-1">Invalid</p>}
          </div>

          {/* Gender */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-secondary mb-1">Gender</label>
            <div className="flex gap-2">
              {(['M', 'F', 'Other'] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm({ ...form, gender: g })}
                  className={cn(
                    'h-11 px-3 rounded-lg text-sm border transition-colors duration-150 flex-1',
                    form.gender === g
                      ? 'bg-primary text-white border-primary font-medium'
                      : 'bg-surface border-border text-subtle hover:border-primary/40'
                  )}
                >
                  {g === 'M' ? 'Male' : g === 'F' ? 'Female' : 'Other'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-secondary mb-1">Phone</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
            placeholder="10-digit mobile number"
            maxLength={10}
            className={cn(
              'w-full h-11 px-3 border border-border rounded-lg text-sm text-secondary placeholder:text-muted bg-background',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors'
            )}
          />
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-medium text-secondary mb-1">
            Reason for Visit <span className="text-error">*</span>
          </label>
          <input
            type="text"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Brief reason (e.g., Fever for 3 days)"
            className={cn(
              'w-full h-11 px-3 border rounded-lg text-sm text-secondary placeholder:text-muted bg-background',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors',
              errors.reason ? 'border-error' : 'border-border'
            )}
          />
          {errors.reason && <p className="text-xs text-error mt-1">Reason is required</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={handleClose}
          className="h-11 px-4 rounded-lg text-sm text-subtle hover:text-secondary hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 md:flex-none md:px-6 h-11 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium transition-colors duration-150"
        >
          Add to Queue
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-50 transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Desktop: centered modal */}
      <div
        className={cn(
          'fixed z-50 bg-surface rounded-2xl p-6 shadow-xl',
          'hidden md:block',
          'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
          'w-full max-w-md'
        )}
        role="dialog"
        aria-modal="true"
      >
        {formContent}
      </div>

      {/* Mobile: bottom sheet */}
      <div
        className={cn(
          'fixed z-50 bg-surface rounded-t-2xl p-6',
          'md:hidden',
          'bottom-0 left-0 right-0',
          'max-h-[90vh] overflow-y-auto',
          'animate-slide-up'
        )}
        style={{
          paddingBottom: `calc(1.5rem + env(safe-area-inset-bottom, 0px))`,
          animation: 'slideUp 200ms ease-out',
        }}
        role="dialog"
        aria-modal="true"
      >
        {/* Drag handle */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 bg-border rounded-full" />
        </div>
        {formContent}
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
