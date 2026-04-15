'use client';

import { useMemo } from 'react';
import {
  Users,
  CheckCircle,
  IndianRupee,
  Clock,
  BarChart3,
  Banknote,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import { useQueueStore } from '@/stores/useQueueStore';
import { cn } from '@/lib/utils';

// ── Stat Card ──────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}

function StatCard({ label, value, subtext, icon: Icon, iconBg, iconColor }: StatCardProps) {
  return (
    <div className="bg-surface rounded-xl border border-border p-4 relative overflow-hidden">
      <div className={cn('absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shrink-0', iconBg)}>
        <Icon size={18} strokeWidth={2} className={iconColor} />
      </div>
      <p className="text-xs font-medium text-muted mb-1.5 pr-10 leading-tight">{label}</p>
      <p className="text-3xl font-bold text-secondary leading-none">{value}</p>
      {subtext && <p className="text-[11px] text-muted mt-1.5">{subtext}</p>}
    </div>
  );
}

// ── Weekly dummy data ─────────────────────────────────────────────────────────

const WEEK_DATA = [
  { day: 'Mon', count: 12 },
  { day: 'Tue', count: 15 },
  { day: 'Wed', count: 8 },
  { day: 'Thu', count: 18 },
  { day: 'Fri', count: 22 },
  { day: 'Sat', count: 25 },
  { day: 'Sun', count: 5 },
];
const WEEK_MAX = Math.max(...WEEK_DATA.map((d) => d.count));
const WEEK_TOTAL = WEEK_DATA.reduce((s, d) => s + d.count, 0);

// ── Diagnosis dummy data ──────────────────────────────────────────────────────

const DIAGNOSES = [
  { name: 'Viral Upper Respiratory Infection', pct: 28 },
  { name: 'Type 2 Diabetes Mellitus', pct: 18 },
  { name: 'Hypertension', pct: 15 },
  { name: 'Acute Gastroenteritis', pct: 12 },
  { name: 'Dermatitis / Skin Allergy', pct: 10 },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const patients = useQueueStore((s) => s.patients);

  const today = useMemo(() => new Date().toDateString(), []);

  const todayPatients = useMemo(
    () => patients.filter((p) => new Date(p.addedAt).toDateString() === today),
    [patients, today]
  );

  const todayDone = useMemo(
    () => todayPatients.filter((p) => p.status === 'done'),
    [todayPatients]
  );

  const todayRevenue = useMemo(
    () => todayDone.reduce((sum, p) => sum + (p.consultationFee ?? 0), 0),
    [todayDone]
  );

  const avgConsultMins = useMemo(() => {
    const withTime = todayDone.filter(
      (p) => p.consultationStartedAt && p.consultationEndedAt
    );
    if (withTime.length === 0) return 2;
    const total = withTime.reduce(
      (sum, p) => {
        const ms =
          new Date(p.consultationEndedAt!).getTime() -
          new Date(p.consultationStartedAt!).getTime();
        // Cap each session between 0.5 and 3 minutes to guard against bad timestamps
        const mins = Math.min(3, Math.max(0.5, ms / 60000));
        return sum + mins;
      },
      0
    );
    return Math.round(total / withTime.length);
  }, [todayDone]);

  const cashPatients = todayDone.filter((p) => p.paymentMode === 'cash');
  const upiPatients = todayDone.filter((p) => p.paymentMode === 'upi');
  const cashTotal = cashPatients.reduce((sum, p) => sum + (p.consultationFee ?? 0), 0);
  const upiTotal = upiPatients.reduce((sum, p) => sum + (p.consultationFee ?? 0), 0);

  return (
    <div className="max-w-3xl mx-auto pb-8 page-enter">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-lg bg-primary-light flex items-center justify-center">
          <BarChart3 size={20} strokeWidth={2} className="text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-secondary leading-tight">Analytics</h1>
          <p className="text-xs text-muted">Practice insights &amp; performance</p>
        </div>
      </div>

      {/* ── Top Stats: 2×2 mobile, 4-in-row desktop ──────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard
          label="Today's Patients"
          value={todayPatients.length}
          subtext="in queue today"
          icon={Users}
          iconBg="bg-primary-light"
          iconColor="text-primary"
        />
        <StatCard
          label="Consultations Done"
          value={todayDone.length}
          subtext="completed today"
          icon={CheckCircle}
          iconBg="bg-green-50"
          iconColor="text-success"
        />
        <StatCard
          label="Today's Revenue"
          value={fmt(todayRevenue)}
          subtext="collected today"
          icon={IndianRupee}
          iconBg="bg-primary-light"
          iconColor="text-primary"
        />
        <StatCard
          label="Avg. Consult Time"
          value={`~${avgConsultMins} min`}
          subtext="per patient"
          icon={Clock}
          iconBg="bg-blue-50"
          iconColor="text-accent"
        />
      </div>

      {/* ── Weekly Overview Chart ─────────────────────────────────────────── */}
      <div className="bg-surface rounded-xl border border-border p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-secondary">Weekly Overview</h2>
          <div className="flex items-center gap-1.5">
            <TrendingUp size={13} strokeWidth={2} className="text-primary" />
            <span className="text-xs text-muted">Last 7 days</span>
          </div>
        </div>

        {/* Bar chart — pure CSS */}
        <div className="flex items-end gap-1" style={{ height: 108 }}>
          {WEEK_DATA.map(({ day, count }) => (
            <div key={day} className="flex flex-col items-center flex-1 gap-1.5 h-full justify-end">
              <span className="text-[10px] font-semibold text-secondary/70">{count}</span>
              <div
                className="w-full bg-primary rounded-t-lg transition-all duration-300"
                style={{ height: `${Math.round((count / WEEK_MAX) * 72)}px` }}
              />
              <span className="text-[10px] text-muted leading-none">{day}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-border text-center">
          <p className="text-xs text-muted">
            Total this week:{' '}
            <span className="font-semibold text-secondary">{WEEK_TOTAL} patients</span>
          </p>
        </div>
      </div>

      {/* ── Common Diagnoses ─────────────────────────────────────────────── */}
      <div className="bg-surface rounded-xl border border-border p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-secondary">Common Diagnoses</h2>
          <span className="text-[11px] font-medium text-primary bg-primary-light px-2 py-0.5 rounded-full">
            Top 5
          </span>
        </div>
        <div className="flex flex-col gap-3.5">
          {DIAGNOSES.map(({ name, pct }, i) => (
            <div key={name}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-secondary leading-tight pr-3">{name}</span>
                <span className="text-xs font-semibold text-secondary shrink-0">{pct}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${pct}%`, opacity: 1 - i * 0.14 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Payment Summary ───────────────────────────────────────────────── */}
      <div className="bg-surface rounded-xl border border-border p-4 mb-4">
        <h2 className="text-sm font-semibold text-secondary mb-4">Payment Summary</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* Cash */}
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                <Banknote size={16} strokeWidth={2} className="text-amber-600" />
              </div>
              <span className="text-xs font-medium text-secondary">Cash</span>
            </div>
            <p className="text-xl font-bold text-secondary">{fmt(cashTotal)}</p>
            <p className="text-[11px] text-muted mt-0.5">
              {cashPatients.length} payment{cashPatients.length !== 1 ? 's' : ''}
            </p>
          </div>
          {/* UPI */}
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <Smartphone size={16} strokeWidth={2} className="text-accent" />
              </div>
              <span className="text-xs font-medium text-secondary">UPI</span>
            </div>
            <p className="text-xl font-bold text-secondary">{fmt(upiTotal)}</p>
            <p className="text-[11px] text-muted mt-0.5">
              {upiPatients.length} payment{upiPatients.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="pt-3 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted">Total Revenue</span>
          <span className="text-lg font-bold text-secondary">{fmt(cashTotal + upiTotal)}</span>
        </div>
      </div>

      {/* ── Follow-Up Compliance ──────────────────────────────────────────── */}
      <div className="bg-surface rounded-xl border border-border p-4">
        <h2 className="text-sm font-semibold text-secondary mb-4">Follow-Up Compliance</h2>
        <div className="flex items-center gap-5 mb-4">
          {/* CSS conic-gradient circle */}
          <div
            className="shrink-0 flex items-center justify-center"
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'conic-gradient(#0d9488 32%, #e2e8f0 0)',
            }}
          >
            <div className="w-[58px] h-[58px] rounded-full bg-white flex items-center justify-center">
              <span className="text-base font-bold text-secondary">32%</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-secondary">Follow-up Rate</p>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              32 of 100 patients returned for scheduled follow-ups
            </p>
          </div>
        </div>
        <div className="bg-primary-light/40 rounded-xl p-3">
          <p className="text-xs text-muted italic leading-relaxed">
            Automated WhatsApp reminders improve follow-up rates by 40%
          </p>
        </div>
      </div>
    </div>
  );
}

