'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MedicineEntry } from '@/stores/useConsultationStore';

interface PrescriptionTableProps {
  medicines: MedicineEntry[];
  onChange: (updated: MedicineEntry[]) => void;
}

const COLUMNS: { key: keyof Omit<MedicineEntry, 'id'>; label: string; widthClass: string; mobileLabel: string }[] = [
  { key: 'name',         label: 'Medicine',     widthClass: 'flex-[3]',  mobileLabel: '' },
  { key: 'dosage',       label: 'Dosage',       widthClass: 'flex-[1.5]', mobileLabel: 'Dosage' },
  { key: 'frequency',    label: 'Frequency',    widthClass: 'flex-[1.5]', mobileLabel: 'Freq.' },
  { key: 'duration',     label: 'Duration',     widthClass: 'flex-[1.5]', mobileLabel: 'Duration' },
  { key: 'instructions', label: 'Instructions', widthClass: 'flex-[2]',  mobileLabel: 'Instructions' },
];

function generateId() {
  return `med-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ── Editable table cell ──────────────────────────────────────────────────────
function EditableCell({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const enter = useCallback(() => {
    setDraft(value);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [value]);

  const exit = useCallback(() => {
    setEditing(false);
    onChange(draft);
  }, [draft, onChange]);

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={exit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); exit(); }
          if (e.key === 'Escape') { setDraft(value); setEditing(false); }
        }}
        placeholder={placeholder}
        className={cn(
          'w-full text-sm text-secondary bg-primary/5 border border-primary/30 rounded px-2 py-1',
          'focus:outline-none focus:border-primary/50 transition-colors duration-150',
          className
        )}
      />
    );
  }

  return (
    <div
      onClick={enter}
      className={cn(
        'text-sm cursor-pointer rounded px-2 py-1 hover:bg-slate-50 transition-colors duration-100 min-h-[32px] flex items-center',
        value ? 'text-secondary' : 'text-muted italic',
        className
      )}
    >
      {value || (placeholder ?? '—')}
    </div>
  );
}

// ── Desktop table row ────────────────────────────────────────────────────────
function DesktopRow({
  medicine,
  index,
  onUpdate,
  onDelete,
}: {
  medicine: MedicineEntry;
  index: number;
  onUpdate: (id: string, key: keyof MedicineEntry, value: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-stretch border-b border-border/50 group">
      <div className="w-8 shrink-0 flex items-center justify-center text-xs text-muted font-medium py-2">
        {index + 1}
      </div>
      {COLUMNS.map(({ key, widthClass, label }) => (
        <div key={key} className={cn(widthClass, 'py-1 pr-1')}>
          <EditableCell
            value={medicine[key]}
            onChange={(v) => onUpdate(medicine.id, key, v)}
            placeholder={label}
          />
        </div>
      ))}
      <div className="w-8 shrink-0 flex items-center justify-center py-2">
        <button
          type="button"
          onClick={() => onDelete(medicine.id)}
          className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded flex items-center justify-center text-muted hover:text-error hover:bg-red-50 transition-all duration-150"
          title="Remove medicine"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Mobile medicine card ──────────────────────────────────────────────────────
function MobileCard({
  medicine,
  index,
  onUpdate,
  onDelete,
}: {
  medicine: MedicineEntry;
  index: number;
  onUpdate: (id: string, key: keyof MedicineEntry, value: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="border-b border-border/50 py-3 px-1 relative">
      {/* Delete button */}
      <button
        type="button"
        onClick={() => onDelete(medicine.id)}
        className="absolute top-3 right-1 w-6 h-6 rounded flex items-center justify-center text-muted hover:text-error hover:bg-red-50 transition-colors duration-150"
        title="Remove"
      >
        <X size={14} />
      </button>

      {/* Medicine name — full width */}
      <div className="flex items-start gap-2 mb-2 pr-8">
        <span className="text-xs text-muted font-medium w-4 shrink-0 mt-1">{index + 1}.</span>
        <EditableCell
          value={medicine.name}
          onChange={(v) => onUpdate(medicine.id, 'name', v)}
          placeholder="Medicine name"
          className="font-medium text-secondary text-[14px]"
        />
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 pl-6">
        {COLUMNS.filter((c) => c.key !== 'name').map(({ key, mobileLabel }) => (
          <div key={key} className="flex flex-col gap-0.5">
            <span className="text-[10px] text-muted font-medium uppercase tracking-wide">{mobileLabel}</span>
            <EditableCell
              value={medicine[key]}
              onChange={(v) => onUpdate(medicine.id, key, v)}
              placeholder={mobileLabel}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function PrescriptionTable({ medicines, onChange }: PrescriptionTableProps) {
  function handleUpdate(id: string, key: keyof MedicineEntry, value: string) {
    onChange(medicines.map((m) => (m.id === id ? { ...m, [key]: value } : m)));
  }

  function handleDelete(id: string) {
    onChange(medicines.filter((m) => m.id !== id));
  }

  function handleAdd() {
    const newEntry: MedicineEntry = {
      id: generateId(),
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
    };
    onChange([...medicines, newEntry]);
  }

  return (
    <div>
      {/* Desktop table — hidden on mobile */}
      <div className="hidden md:block">
        {/* Header */}
        <div className="flex items-center bg-primary/5 rounded-t-lg px-0 py-2 border-b border-border/70">
          <div className="w-8 shrink-0 text-center text-[11px] font-semibold text-muted uppercase">#</div>
          {COLUMNS.map(({ key, label, widthClass }) => (
            <div key={key} className={cn(widthClass, 'text-[11px] font-semibold text-muted uppercase tracking-wide px-2')}>
              {label}
            </div>
          ))}
          <div className="w-8 shrink-0" />
        </div>

        {/* Rows */}
        {medicines.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted italic border-b border-border/50">
            No medicines added yet
          </div>
        ) : (
          medicines.map((med, i) => (
            <DesktopRow
              key={med.id}
              medicine={med}
              index={i}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {/* Mobile cards — visible only on mobile */}
      <div className="md:hidden">
        {medicines.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted italic">
            No medicines added yet
          </div>
        ) : (
          medicines.map((med, i) => (
            <MobileCard
              key={med.id}
              medicine={med}
              index={i}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {/* Add medicine button */}
      <button
        type="button"
        onClick={handleAdd}
        className="mt-3 flex items-center gap-1.5 text-sm text-primary font-medium hover:text-primary-dark transition-colors duration-150 px-2 py-1 rounded hover:bg-primary-light"
      >
        <Plus size={16} strokeWidth={2.5} />
        Add Medicine
      </button>
    </div>
  );
}
