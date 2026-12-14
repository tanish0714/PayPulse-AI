import React from 'react';

const TONE_STYLES = {
  settled:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  pending:
    'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25',
  failed:
    'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  retrying:
    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
  dlq:
    'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30',
  critical:
    'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  warning:
    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
  normal:
    'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20',
  accent:
    'bg-[#5E6AD2]/10 text-[#4F5BC4] dark:text-[#9AA3F2] border-[#5E6AD2]/30',
};

const DOT_COLORS = {
  settled: 'bg-emerald-500',
  pending: 'bg-slate-400',
  failed: 'bg-rose-500',
  retrying: 'bg-amber-500',
  dlq: 'bg-orange-500',
  critical: 'bg-rose-500',
  warning: 'bg-amber-500',
  normal: 'bg-slate-400',
  accent: 'bg-[#5E6AD2]',
};

export function mapStatusTone(status) {
  const s = (status || '').toUpperCase();
  if (['PAID', 'PROCESSED', 'SUCCESS', 'BALANCED', 'VERIFIED', 'CONFIRMED', 'HEALTHY'].includes(s)) return 'settled';
  if (['QUEUED', 'PENDING', 'STANDBY'].includes(s)) return 'pending';
  if (['FAILED', 'IMBALANCE', 'CRITICAL', 'ERROR'].includes(s)) return 'failed';
  if (['RETRYING', 'DISPUTED', 'WARNING'].includes(s)) return 'retrying';
  if (['DLQ', 'DEAD LETTER'].includes(s)) return 'dlq';
  return 'normal';
}

export default function StatusBadge({ label, tone, dot = true, pulse = false, className = '' }) {
  const resolvedTone = tone || mapStatusTone(label);
  const style = TONE_STYLES[resolvedTone] || TONE_STYLES.normal;
  const dotStyle = DOT_COLORS[resolvedTone] || DOT_COLORS.normal;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium tracking-tight border whitespace-nowrap ${style} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotStyle} ${pulse ? 'animate-pulse' : ''}`} />
      )}
      <span>{label}</span>
    </span>
  );
}
