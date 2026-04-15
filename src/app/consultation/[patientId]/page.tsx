'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Mic,
  Square,
  Pause,
  Play,
  FileText,
  ChevronDown,
  ChevronUp,
  StopCircle,
  FileCheck,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueueStore } from '@/stores/useQueueStore';
import {
  useConsultationStore,
  getTranscriptLines,
} from '@/stores/useConsultationStore';
import { useDoctorStore } from '@/stores/useDoctorStore';

// ─────────────────────────────────────────────────────────────────────────────
// Timer hook — ticks every second while recording
// ─────────────────────────────────────────────────────────────────────────────

function useTimer(active: boolean) {
  const updateDuration = useConsultationStore((s) => s.updateDuration);
  const duration = useConsultationStore((s) => s.duration);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (active) {
      tickRef.current = setInterval(() => {
        updateDuration(useConsultationStore.getState().duration + 1);
      }, 1000);
    } else {
      if (tickRef.current) clearInterval(tickRef.current);
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [active, updateDuration]);

  const mm = Math.floor(duration / 60).toString().padStart(2, '0');
  const ss = (duration % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Transcript simulation hook
// ─────────────────────────────────────────────────────────────────────────────

function useTranscriptSimulation(isRecording: boolean, reason: string) {
  const updateTranscript = useConsultationStore((s) => s.updateTranscript);
  const lineIndexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linesRef = useRef<string[]>([]);

  useEffect(() => {
    linesRef.current = getTranscriptLines(reason);
  }, [reason]);

  useEffect(() => {
    if (isRecording) {
      lineIndexRef.current = 0;
      // Start appending after 2s delay
      delayRef.current = setTimeout(() => {
        timerRef.current = setInterval(() => {
          if (lineIndexRef.current < linesRef.current.length) {
            updateTranscript(linesRef.current[lineIndexRef.current]);
            lineIndexRef.current++;
          } else {
            if (timerRef.current) clearInterval(timerRef.current);
          }
        }, 3000);
      }, 2000);
    } else {
      if (delayRef.current) clearTimeout(delayRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (delayRef.current) clearTimeout(delayRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, updateTranscript]);
}

// ─────────────────────────────────────────────────────────────────────────────
// Sound-wave bars component (CSS-only animation)
// ─────────────────────────────────────────────────────────────────────────────

function SoundWave({ side }: { side: 'left' | 'right' }) {
  const delays = side === 'left' ? ['0ms', '150ms', '300ms'] : ['300ms', '150ms', '0ms'];
  return (
    <div className={cn('flex items-center gap-[3px]', side === 'left' ? 'flex-row-reverse mr-2' : 'ml-2')}>
      {delays.map((delay, i) => (
        <div
          key={i}
          className="w-[3px] rounded-full bg-error sound-wave-bar"
          style={{ animationDelay: delay }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Vitals panel
// ─────────────────────────────────────────────────────────────────────────────

function VitalsPanel() {
  const vitals = useConsultationStore((s) => s.vitals);
  const updateVitals = useConsultationStore((s) => s.updateVitals);
  const [open, setOpen] = useState(false);

  const fields: { key: keyof typeof vitals; label: string; placeholder: string; unit: string }[] = [
    { key: 'bloodPressure', label: 'BP', placeholder: '120/80', unit: 'mmHg' },
    { key: 'pulse', label: 'Pulse', placeholder: '72', unit: 'bpm' },
    { key: 'temperature', label: 'Temp', placeholder: '98.6', unit: '°F' },
    { key: 'weight', label: 'Weight', placeholder: '65', unit: 'kg' },
    { key: 'spo2', label: 'SpO₂', placeholder: '98', unit: '%' },
  ];

  return (
    <div className="mt-4 border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-surface hover:bg-slate-50 transition-colors"
      >
        <span className="text-sm font-medium text-subtle">Add Vitals</span>
        {open ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-2 bg-surface grid grid-cols-2 md:grid-cols-3 gap-3">
          {fields.map(({ key, label, placeholder, unit }) => (
            <div key={key}>
              <label className="text-[10px] font-medium text-muted block mb-1">
                {label} <span className="font-normal opacity-70">{unit}</span>
              </label>
              <input
                type="text"
                value={vitals[key]}
                onChange={(e) => updateVitals({ [key]: e.target.value })}
                placeholder={placeholder}
                className="w-full h-9 rounded-lg border border-border bg-white px-2.5 text-sm text-secondary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Live Transcript panel
// ─────────────────────────────────────────────────────────────────────────────

function TranscriptPanel({ recordingMode, transcript }: { recordingMode: 'full-ambient' | 'prescription-only'; transcript: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const lines = transcript.split('\n').filter(Boolean);

  return (
    <div className="bg-surface border border-border rounded-xl p-4 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <FileText size={15} strokeWidth={1.75} className="text-muted shrink-0" />
        <span className="text-sm font-semibold text-secondary">Live Transcript</span>
      </div>

      {recordingMode === 'prescription-only' ? (
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <p className="text-sm text-muted leading-relaxed">
            Transcript is disabled in Prescription Only mode.
            <br />
            <span className="text-xs opacity-75">You can dictate medicines after ending the consultation.</span>
          </p>
        </div>
      ) : (
        <>
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-slate-50/50 rounded-lg p-3 min-h-[140px] max-h-[240px] md:max-h-[500px] space-y-2"
          >
            {lines.length === 0 ? (
              <p className="text-xs text-muted italic text-center mt-4">
                Transcript will appear here when recording starts...
              </p>
            ) : (
              lines.map((line, i) => {
                const isDoctor = line.startsWith('Doctor:');
                const isPatient = line.startsWith('Patient:');
                const [prefix, ...rest] = line.split(':');
                const content = rest.join(':').trim();

                return (
                  <p
                    key={i}
                    className={cn(
                      'text-sm leading-relaxed pl-2 border-l-2 transcript-line',
                      isDoctor ? 'border-primary' : isPatient ? 'border-slate-300' : 'border-transparent'
                    )}
                  >
                    {(isDoctor || isPatient) ? (
                      <>
                        <span className={cn('font-semibold', isDoctor ? 'text-primary' : 'text-secondary')}>
                          {prefix}:{' '}
                        </span>
                        <span className="text-secondary font-normal">{content}</span>
                      </>
                    ) : (
                      <span className="text-secondary">{line}</span>
                    )}
                  </p>
                );
              })
            )}
          </div>
          <p className="text-[10px] text-muted italic text-right mt-2">
            Powered by Sarvam AI
          </p>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function ConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.patientId as string;

  const patient = useQueueStore((s) => s.patients.find((p) => p.id === patientId));
  const defaultMode = useDoctorStore((s) => s.defaultRecordingMode);

  const {
    patientName,
    patientAge,
    patientGender,
    reason,
    recordingMode,
    recordingStatus,
    transcript,
    isActive,
    startConsultation,
    setRecordingMode,
    startRecording,
    pauseRecording,
    resumeRecording,
    endConsultation,
  } = useConsultationStore();

  const markInConsultation = useQueueStore((s) => s.markInConsultation);

  // Auto-start if not already active for this patient
  useEffect(() => {
    if (!isActive || useConsultationStore.getState().patientId !== patientId) {
      if (patient) {
        markInConsultation(patientId);
        startConsultation(
          { id: patient.id, name: patient.name, age: patient.age, gender: patient.gender, reason: patient.reason },
          defaultMode
        );
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  const isRecording = recordingStatus === 'recording';
  const isProcessing = recordingStatus === 'processing';
  const isCompleted = recordingStatus === 'completed';

  const timer = useTimer(isRecording);
  useTranscriptSimulation(isRecording, reason);

  const [showBackConfirm, setShowBackConfirm] = useState(false);

  const handleBack = useCallback(() => {
    if (isRecording) {
      setShowBackConfirm(true);
    } else {
      router.push('/scribe');
    }
  }, [isRecording, router]);

  const handleMainButton = useCallback(() => {
    if (recordingStatus === 'idle' || recordingStatus === 'paused') {
      if (recordingStatus === 'idle') startRecording();
      else resumeRecording();
    } else if (recordingStatus === 'recording') {
      pauseRecording();
    }
  }, [recordingStatus, startRecording, resumeRecording, pauseRecording]);

  const canChangeMode = recordingStatus === 'idle' || recordingStatus === 'paused';

  const displayName = patientName || patient?.name || 'Patient';
  const displayAge = patientAge || patient?.age || 0;
  const displayGender = patientGender || patient?.gender || 'M';
  const displayReason = reason || patient?.reason || '';

  const genderLabel = displayGender === 'M' ? 'M' : displayGender === 'F' ? 'F' : 'O';

  // Recording indicator config
  const indicatorConfig = {
    idle: { dot: 'bg-muted', label: 'Ready', labelColor: 'text-muted' },
    recording: { dot: 'bg-error animate-pulse', label: 'Recording', labelColor: 'text-error' },
    paused: { dot: 'bg-warning', label: 'Paused', labelColor: 'text-warning' },
    processing: { dot: '', label: 'Generating notes...', labelColor: 'text-accent' },
    completed: { dot: 'bg-success', label: 'Notes ready', labelColor: 'text-success' },
  }[recordingStatus];

  // Big button config
  const bigButtonConfig = {
    idle: {
      bg: 'bg-primary ring-4 ring-primary/20 breathe',
      icon: <Mic size={36} strokeWidth={1.75} className="text-white" />,
      statusText: 'Tap to start recording',
    },
    recording: {
      bg: 'bg-gradient-to-br from-red-500 to-red-600 ring-4 ring-error/20',
      icon: <Square size={28} strokeWidth={0} className="text-white fill-white rounded-sm" />,
      statusText: 'Listening to consultation...',
    },
    paused: {
      bg: 'bg-warning ring-4 ring-warning/20',
      icon: <Play size={32} strokeWidth={2} className="text-white" />,
      statusText: 'Recording paused',
    },
    processing: {
      bg: 'bg-accent ring-4 ring-accent/20',
      icon: <Loader2 size={32} strokeWidth={2} className="text-white animate-spin" />,
      statusText: 'AI is generating clinical notes...',
    },
    completed: {
      bg: 'bg-success ring-4 ring-success/20',
      icon: <FileCheck size={30} strokeWidth={1.75} className="text-white" />,
      statusText: 'Notes generated successfully',
    },
  }[recordingStatus];

  return (
    <>
      {/* ── CSS animations ──────────────────────────────────────────────── */}
      <style>{`
        @keyframes soundWaveAnim {
          0%, 100% { height: 4px; }
          50% { height: 22px; }
        }
        .sound-wave-bar {
          animation: soundWaveAnim 0.8s ease-in-out infinite;
          height: 4px;
          min-height: 4px;
        }
      `}</style>

      <div className="min-h-screen bg-background flex flex-col">

        {/* ── Top Bar ─────────────────────────────────────────────────────── */}
        <header className="fixed top-0 left-0 right-0 h-14 bg-surface border-b border-border z-50 flex items-center justify-between px-4">
          {/* Left: back + patient */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={handleBack}
              className="touch-target -ml-2 w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors shrink-0"
            >
              <ArrowLeft size={20} strokeWidth={2} className="text-secondary" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-secondary truncate leading-tight">
                {displayName}
              </p>
              {(displayAge > 0 || displayReason) && (
                <p className="text-[10px] text-muted truncate leading-tight">
                  {displayAge > 0 ? `${displayAge}y · ${genderLabel}` : ''}{displayAge > 0 && displayReason ? ' · ' : ''}{displayReason}
                </p>
              )}
            </div>
          </div>

          {/* Center: recording indicator */}
          <div className="flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2">
            {recordingStatus === 'processing' ? (
              <Loader2 size={12} strokeWidth={2.5} className="text-accent animate-spin" />
            ) : (
              <div className={cn('w-2 h-2 rounded-full', indicatorConfig.dot)} />
            )}
            <span className={cn('text-xs font-medium', indicatorConfig.labelColor)}>
              {indicatorConfig.label}
            </span>
          </div>

          {/* Right: timer */}
          <div className="flex items-center gap-1.5 font-mono text-sm font-medium text-secondary shrink-0">
            {isRecording && <span className="w-1.5 h-1.5 rounded-full bg-error animate-pulse inline-block" />}
            {timer}
          </div>
        </header>

        {/* ── Back confirmation overlay ──────────────────────────────────── */}
        {showBackConfirm && (
          <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">
            <div className="bg-surface rounded-2xl p-6 max-w-sm w-full shadow-xl">
              <p className="text-base font-semibold text-secondary mb-1">Leave consultation?</p>
              <p className="text-sm text-muted mb-5">Recording is active. If you leave, the session will be paused.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => { pauseRecording(); router.push('/scribe'); }}
                  className="flex-1 h-11 border border-border rounded-xl text-sm text-secondary hover:bg-slate-50 transition-colors"
                >
                  Leave & Pause
                </button>
                <button
                  onClick={() => setShowBackConfirm(false)}
                  className="flex-1 h-11 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors"
                >
                  Keep Recording
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Main Content ─────────────────────────────────────────────────── */}
        <main className="flex-1 pt-14 pb-24 px-4 max-w-5xl mx-auto w-full flex flex-col md:flex-row gap-5 md:gap-6 mt-4 md:mt-6">

          {/* ── Left Panel: Recording Controls ──────────────────────────── */}
          <div className="md:w-[55%] flex flex-col gap-4">

            {/* Recording mode toggle */}
            <div className="flex gap-2">
              {(['full-ambient', 'prescription-only'] as const).map((mode) => {
                const selected = recordingMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => canChangeMode && setRecordingMode(mode)}
                    className={cn(
                      'flex-1 h-10 flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors',
                      selected
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border text-subtle hover:text-secondary',
                      !canChangeMode && 'opacity-60 cursor-not-allowed'
                    )}
                  >
                    {mode === 'full-ambient' ? <Mic size={15} strokeWidth={2} /> : <FileText size={15} strokeWidth={2} />}
                    {mode === 'full-ambient' ? 'Full Ambient' : 'Prescription Only'}
                  </button>
                );
              })}
            </div>

            {/* Big recording button */}
            <div className="flex flex-col items-center py-4">
              <div className="relative flex items-center justify-center">
                {/* Concentric pulse rings while recording */}
                {isRecording && (
                  <>
                    <span className="absolute w-[88px] h-[88px] md:w-[104px] md:h-[104px] rounded-full bg-error/30 recording-ring-1" />
                    <span className="absolute w-[88px] h-[88px] md:w-[104px] md:h-[104px] rounded-full bg-error/20 recording-ring-2" />
                    <span className="absolute w-[88px] h-[88px] md:w-[104px] md:h-[104px] rounded-full bg-error/10 recording-ring-3" />
                  </>
                )}
                {/* Sound wave bars (only while recording) */}
                {isRecording && (
                  <>
                    <SoundWave side="left" />
                    <SoundWave side="right" />
                  </>
                )}

                <button
                  onClick={handleMainButton}
                  disabled={isProcessing || isCompleted}
                  className={cn(
                    'w-[88px] h-[88px] md:w-[104px] md:h-[104px] rounded-full flex items-center justify-center shadow-lg transition-all duration-200',
                    bigButtonConfig.bg,
                    isProcessing || isCompleted ? 'cursor-not-allowed' : 'hover:scale-105 active:scale-95'
                  )}
                >
                  {bigButtonConfig.icon}
                </button>
              </div>

              <p className="text-sm text-muted text-center mt-3 min-h-[20px]">
                {bigButtonConfig.statusText}
              </p>

              {/* Pause/resume sub-button (visible during active recording) */}
              {isRecording && (
                <button
                  onClick={pauseRecording}
                  className="mt-2 w-11 h-11 rounded-full border border-border bg-surface flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <Pause size={18} strokeWidth={2} className="text-muted" />
                </button>
              )}
              {recordingStatus === 'paused' && (
                <button
                  onClick={resumeRecording}
                  className="mt-2 w-11 h-11 rounded-full border border-border bg-surface flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <Play size={18} strokeWidth={2} className="text-muted" />
                </button>
              )}
            </div>

            {/* Vitals */}
            <VitalsPanel />
          </div>

          {/* ── Right Panel: Live Transcript ─────────────────────────────── */}
          <div className="flex-1 min-h-[200px]">
            <TranscriptPanel recordingMode={recordingMode} transcript={transcript} />
          </div>
        </main>

        {/* ── Bottom Bar ──────────────────────────────────────────────────── */}
        <div
          className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border px-4 py-3 z-40"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
        >
          {(recordingStatus === 'recording' || recordingStatus === 'paused' || recordingStatus === 'idle') && (
            <button
              onClick={endConsultation}
              className="w-full h-12 bg-error hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <StopCircle size={20} strokeWidth={1.75} />
              End Consultation
            </button>
          )}

          {isProcessing && (
            <button
              disabled
              className="w-full h-12 bg-accent/10 text-accent rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <Loader2 size={18} strokeWidth={2} className="animate-spin" />
              Generating clinical notes...
            </button>
          )}

          {isCompleted && (
            <button
              onClick={() => router.push(`/review/${patientId}`)}
              className="w-full h-12 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <FileCheck size={20} strokeWidth={1.75} />
              Review &amp; Approve Notes
            </button>
          )}
        </div>
      </div>
    </>
  );
}
