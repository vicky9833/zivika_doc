'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { QueueStats } from '@/components/queue/QueueStats';
import { QueueList } from '@/components/queue/QueueList';
import { AddPatientModal } from '@/components/queue/AddPatientModal';

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function QueuePage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="max-w-3xl mx-auto">
        {/* ── Top Row: Date + Add Button ────────────────── */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
          {/* Date */}
          <p className="text-sm text-muted">{formatTodayDate()}</p>

          {/* Add Patient Button */}
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center gap-2 h-11 px-5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-medium transition-colors duration-150 w-full md:w-auto"
          >
            <Plus size={18} strokeWidth={2} />
            Add Patient
          </button>
        </div>

        {/* ── Page Title ────────────────────────────────── */}
        <h1 className="text-xl font-semibold text-secondary mb-4">Patient Queue</h1>

        {/* ── Stats ────────────────────────────────────── */}
        <QueueStats />

        {/* ── Queue List ───────────────────────────────── */}
        <QueueList onAddPatient={() => setModalOpen(true)} />
      </div>

      {/* ── Add Patient Modal / Bottom Sheet ─────────── */}
      <AddPatientModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
