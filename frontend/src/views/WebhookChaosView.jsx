import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  RotateCw,
  ShieldAlert,
  CheckCircle2,
  X,
  Code2
} from 'lucide-react';
import { toggleChaosMode } from '../services/api';
import StatusBadge, { mapStatusTone } from '../components/StatusBadge';

export default function WebhookChaosView({ webhookData, chaosStatus, onRefresh }) {
  const [isUpdatingChaos, setIsUpdatingChaos] = useState(false);
  const [chaosEnabled, setChaosEnabled] = useState(chaosStatus?.enabled || false);
  const [failureRate, setFailureRate] = useState(chaosStatus?.failureRate ?? 0.4);
  const [duplicateRate, setDuplicateRate] = useState(chaosStatus?.duplicateRate ?? 0.5);
  const [latencyMs, setLatencyMs] = useState(chaosStatus?.latencyMs ?? 3000);
  const [inspectedEvent, setInspectedEvent] = useState(null);

  useEffect(() => {
    if (chaosStatus) {
      setChaosEnabled(Boolean(chaosStatus.enabled));
    }
  }, [chaosStatus]);

  const events = webhookData?.events || [];
  const metrics = webhookData?.metrics || { total: 0, processed: 0, failed: 0, queued: 0, dlq: 0 };

  const handleToggleChaos = async (overrideParams = null) => {
    setIsUpdatingChaos(true);
    try {
      const nextState = overrideParams?.enabled !== undefined ? overrideParams.enabled : !chaosEnabled;
      const res = await toggleChaosMode({
        enabled: nextState,
        failureRate: parseFloat(overrideParams?.failureRate ?? failureRate),
        duplicateRate: parseFloat(overrideParams?.duplicateRate ?? duplicateRate),
        latencyMs: parseInt(overrideParams?.latencyMs ?? latencyMs, 10)
      });
      setChaosEnabled(res.chaos.enabled);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to toggle chaos:', err);
    } finally {
      setIsUpdatingChaos(false);
    }
  };

  const dlqEvents = events.filter((e) => e.status === 'DLQ');

  return (
    <div className="space-y-5">
      {/* Chaos Control */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`surface-panel rounded-xl p-4 sm:p-5 transition-colors ${
          chaosEnabled ? 'border-amber-500/40 ring-1 ring-amber-500/20' : ''
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-hairline">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`p-2.5 rounded-lg surface-elevated shrink-0 ${
                chaosEnabled ? 'text-amber-400' : 'text-secondary-ink'
              }`}
            >
              <Zap className={`w-4 h-4 ${chaosEnabled ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                  Fault Injection &amp; Queue Resilience
                </h2>
                <StatusBadge
                  label={chaosEnabled ? 'ACTIVE' : 'STANDBY'}
                  tone={chaosEnabled ? 'warning' : 'pending'}
                  pulse={chaosEnabled}
                />
              </div>
              <p className="text-[11px] text-secondary-ink mt-0.5">
                Simulate duplicate callbacks, worker latency, and transient 500s to test retries and DLQ isolation
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => handleToggleChaos()}
            disabled={isUpdatingChaos}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
              chaosEnabled
                ? 'bg-amber-400 hover:bg-amber-300 text-zinc-950'
                : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95'
            }`}
          >
            {isUpdatingChaos ? 'Updating...' : chaosEnabled ? 'Disable Fault Injection' : 'Enable Fault Injection'}
          </motion.button>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          <div className="p-3 rounded-lg surface-elevated space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-secondary-ink font-medium">Duplicate Delivery Rate</span>
              <span className="font-mono text-primary-ink tabular-nums">{Math.round(duplicateRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={duplicateRate}
              onChange={(e) => setDuplicateRate(parseFloat(e.target.value))}
              className="w-full accent-teal-400"
            />
            <div className="text-[10px] font-mono text-muted-ink">Filtered via Redis 24h key</div>
          </div>

          <div className="p-3 rounded-lg surface-elevated space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-secondary-ink font-medium">Worker Latency</span>
              <span className="font-mono text-primary-ink tabular-nums">{latencyMs} ms</span>
            </div>
            <input
              type="range"
              min="0"
              max="5000"
              step="500"
              value={latencyMs}
              onChange={(e) => setLatencyMs(parseInt(e.target.value, 10))}
              className="w-full accent-teal-400"
            />
            <div className="text-[10px] font-mono text-muted-ink">200 OK returned upfront</div>
          </div>

          <div className="p-3 rounded-lg surface-elevated space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-secondary-ink font-medium">Transient 500 Rate</span>
              <span className="font-mono text-primary-ink tabular-nums">{Math.round(failureRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={failureRate}
              onChange={(e) => setFailureRate(parseFloat(e.target.value))}
              className="w-full accent-teal-400"
            />
            <div className="text-[10px] font-mono text-muted-ink">Quarantined to DLQ after 3 tries</div>
          </div>
        </div>
      </motion.div>

      {/* DLQ Quarantine */}
      {dlqEvents.length > 0 && (
        <div className="surface-panel rounded-xl p-4 border-orange-500/35 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-400" />
              <h3 className="font-display text-xs font-semibold text-primary-ink">
                Dead Letter Queue (Quarantined Jobs)
              </h3>
            </div>
            <StatusBadge label={`${metrics.dlq || dlqEvents.length} QUARANTINED`} tone="dlq" />
          </div>

          <div className="space-y-2">
            {dlqEvents.map((e) => (
              <div
                key={e.id}
                onClick={() => setInspectedEvent(e)}
                className="p-3 rounded-lg surface-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer hover:border-hairline-strong"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs font-medium text-primary-ink truncate">{e.event_id}</div>
                  <div className="text-[11px] font-mono text-rose-400 truncate">
                    {e.error_message || 'Exceeded max exponential backoff attempts (3)'}
                  </div>
                </div>
                <div className="text-[11px] font-mono text-muted-ink tabular-nums shrink-0">
                  Retries: {e.retry_count}/3 · {new Date(e.created_at).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Webhook Audit Log + Payload Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className={`${inspectedEvent ? 'xl:col-span-7' : 'xl:col-span-12'} surface-panel rounded-xl overflow-hidden`}>
          <div className="p-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                Webhook Delivery Log
              </h3>
              <p className="text-[11px] text-secondary-ink mt-0.5 tabular-nums">
                {metrics.total} total · {metrics.processed} processed · {metrics.queued || 0} queued · {metrics.dlq || 0} DLQ
              </p>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium surface-elevated text-secondary-ink hover:text-primary-ink"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-[var(--border-hairline)]">
            {events.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-ink">No webhook events logged.</div>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setInspectedEvent(ev)}
                  className="p-4 space-y-2 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-primary-ink truncate">{ev.event_id}</span>
                    <StatusBadge
                      label={ev.status === 'FAILED' ? 'RETRYING' : ev.status}
                      tone={mapStatusTone(ev.status === 'FAILED' ? 'RETRYING' : ev.status)}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-secondary-ink">
                    <span>{ev.event_type}</span>
                    <span className="tabular-nums">Retries {ev.retry_count}/3</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline surface-elevated text-[10px] font-mono uppercase tracking-[0.07em] text-muted-ink">
                  <th className="py-2.5 px-4 font-medium">Event ID</th>
                  <th className="py-2.5 px-4 font-medium">Event Type</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium">Attempts</th>
                  <th className="py-2.5 px-4 font-medium">HMAC</th>
                  <th className="py-2.5 px-4 font-medium text-right">Ingested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs font-mono">
                {events.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-muted-ink font-sans">
                      No callbacks logged yet. Run a checkout simulation to inspect signed webhooks.
                    </td>
                  </tr>
                ) : (
                  events.map((ev) => (
                    <tr
                      key={ev.id}
                      onClick={() => setInspectedEvent(ev)}
                      className={`cursor-pointer transition-colors ${
                        inspectedEvent?.id === ev.id
                          ? 'bg-teal-400/10'
                          : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                      }`}
                    >
                      <td className="py-3 px-4 font-medium text-primary-ink">{ev.event_id}</td>
                      <td className="py-3 px-4 text-secondary-ink">{ev.event_type}</td>
                      <td className="py-3 px-4 font-sans">
                        <StatusBadge
                          label={ev.status === 'FAILED' ? 'RETRYING' : ev.status}
                          tone={mapStatusTone(ev.status === 'FAILED' ? 'RETRYING' : ev.status)}
                        />
                      </td>
                      <td className="py-3 px-4 text-secondary-ink tabular-nums">{ev.retry_count} / 3</td>
                      <td className="py-3 px-4 font-sans">
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-[11px] text-muted-ink tabular-nums">
                        {new Date(ev.created_at).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payload Inspector */}
        <AnimatePresence>
          {inspectedEvent && (
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              className="xl:col-span-5 surface-panel rounded-xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-hairline flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Code2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="text-xs font-mono font-medium text-primary-ink truncate">
                    {inspectedEvent.event_id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedEvent(null)}
                  className="p-1 rounded-md text-secondary-ink hover:text-primary-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {inspectedEvent.error_message && (
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-[11px] font-mono text-rose-400">
                    {inspectedEvent.error_message}
                  </div>
                )}
                <pre className="p-3 rounded-lg bg-[#060608] border border-white/10 text-[11px] font-mono text-zinc-300 overflow-x-auto max-h-80">
                  {JSON.stringify(inspectedEvent.payload, null, 2)}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
