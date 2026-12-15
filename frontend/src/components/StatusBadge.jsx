import React from 'react';

const TONE_STYLES = {
  settled:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  pending:
    'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/25',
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
    'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/20',
  accent:
    'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25',
};

const DOT_COLORS = {
  settled: 'bg-emerald-400',
  pending: 'bg-zinc-400',
  failed: 'bg-rose-400',
  retrying: 'bg-amber-400',
  dlq: 'bg-orange-400',
  critical: 'bg-rose-500',
  warning: 'bg-amber-400',
  normal: 'bg-zinc-400',
  accent: 'bg-teal-400',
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
