'use client';

import { useEffect, useRef } from 'react';
import { FileText, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDoctorStore } from '@/stores/useDoctorStore';

interface SuccessOverlayProps {
  isVisible: boolean;
  patientName: string;
  followUpDate: string;
  onNextPatient: () => void;
  onViewPDF: () => void;
}

export function SuccessOverlay({
  isVisible,
  patientName,
  followUpDate,
  onNextPatient,
  onViewPDF,
}: SuccessOverlayProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);  const doctorName = useDoctorStore((s) => s.doctorName);
  const clinicName = useDoctorStore((s) => s.clinicName);
  useEffect(() => {
    if (isVisible) {
      timerRef.current = setTimeout(() => {
        onNextPatient();
      }, 5000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVisible, onNextPatient]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div
        className={cn(
          'bg-white rounded-2xl p-8 mx-4 w-full max-w-sm shadow-2xl',
          'animate-[successCard_0.3s_ease-out_both]'
        )}
        style={{
          animation: 'successCard 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        }}
      >
        <style>{`
          @keyframes successCard {
            from { opacity: 0; transform: scale(0.85) translateY(16px); }
            to   { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes draw-circle {
            to { stroke-dashoffset: 0; }
          }
          @keyframes draw-check {
            to { stroke-dashoffset: 0; }
          }
        `}</style>

        {/* Draw-on checkmark */}
        <div className="flex justify-center mb-5">
          <svg viewBox="0 0 52 52" className="w-20 h-20" fill="none">
            <circle
              cx="26" cy="26" r="23"
              stroke="#16a34a" strokeWidth="2.5"
              style={{
                fill: '#f0fdf4',
                strokeDasharray: 145,
                strokeDashoffset: 145,
                animation: 'draw-circle 600ms ease-out 0.15s forwards',
              }}
            />
            <path
              d="M14 27 L22 35 L38 19"
              stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              style={{
                strokeDasharray: 34,
                strokeDashoffset: 34,
                animation: 'draw-check 400ms ease-out 0.75s forwards',
              }}
            />
          </svg>
        </div>

        {/* Heading */}
        <h2 className="text-xl font-bold text-secondary text-center mb-1">
          Prescription Sent!
        </h2>
        <p className="text-sm text-muted text-center mb-4">
          Consultation complete
        </p>

        {/* ── WhatsApp preview bubble ─────────────────────────────── */}
        <div className="flex justify-center mb-5">
          <div
            className="rounded-xl p-3 w-full max-w-[280px] relative fade-slide-up"
            style={{ backgroundColor: '#dcf8c6' }}
          >
            {/* Chat header */}
            <div className="flex items-center gap-1.5 mb-2">
              <MessageCircle size={13} strokeWidth={2} className="text-[#25d366]" fill="#25d366" />
              <span className="text-[11px] font-semibold text-[#128c7e]">Zivika Scribe</span>
            </div>

            {/* Message body */}
            <p className="text-[12px] text-[#303030] leading-relaxed">
              Dear {patientName}, here is your prescription from {doctorName}.
              {followUpDate ? ` Follow-up on: ${followUpDate}.` : ''}{' '}
              — {clinicName}
            </p>

            {/* Attachment indicator */}
            <div className="mt-2 flex items-center gap-1.5 bg-white/60 rounded-lg px-2 py-1.5">
              <FileText size={12} strokeWidth={2} className="text-[#667781] shrink-0" />
              <span className="text-[11px] text-[#303030] truncate">
                📎 Prescription_{patientName.replace(/\s+/g, '_')}.pdf
              </span>
            </div>

            {/* Timestamp */}
            <div className="mt-1 flex justify-end">
              <span className="text-[10px] text-[#667781]">
                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>

        {/* Status items */}
        <div className="space-y-2.5 mb-6">
          <StatusItem
            icon="✅"
            text={`Sent to ${patientName} on WhatsApp`}
          />
          <StatusItem icon="📁" text="Saved to patient records" />
          {followUpDate && (
            <StatusItem
              icon="📅"
              text={`Follow-up reminder set for ${followUpDate}`}
            />
          )}
          <StatusItem icon="💰" text="Fee logged in collections" />
        </div>

        {/* Actions */}
        <button
          type="button"
          onClick={onNextPatient}
          className="w-full h-11 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-semibold transition-colors duration-150 mb-3"
        >
          Next Patient →
        </button>

        <button
          type="button"
          onClick={onViewPDF}
          className="w-full flex items-center justify-center gap-1.5 text-sm text-accent font-medium hover:text-blue-700 transition-colors duration-150 py-1"
        >
          <FileText size={15} strokeWidth={1.75} />
          View PDF
        </button>

        {/* Auto-dismiss hint */}
        <p className="text-[10px] text-muted text-center mt-3">
          Auto-dismissing in 5 seconds...
        </p>
      </div>
    </div>
  );
}

function StatusItem({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-base shrink-0">{icon}</span>
      <p className="text-sm text-secondary">{text}</p>
    </div>
  );
}
