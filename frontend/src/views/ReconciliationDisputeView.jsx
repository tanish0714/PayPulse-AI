import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Scale,
  ShieldCheck,
  Sparkles,
  Copy,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Download
} from 'lucide-react';
import {
  runReconciliation,
  generateDisputePacket,
  generateDeclineRecovery
} from '../services/api';
import StatusBadge from '../components/StatusBadge';

const SAMPLE_LEDGER = [
  { reference_id: 'ord_demo_101', amount: 249900, gateway_fee: 5898, description: 'UPI order' },
  { reference_id: 'ord_demo_102', amount: 1499900, gateway_fee: 35398, description: 'Card order' },
  { reference_id: 'ord_demo_103', amount: 450000, gateway_fee: 10620, description: 'Held order' }
];

const SAMPLE_SETTLEMENT = [
  { reference_id: 'ord_demo_101', amount: 249900, fee: 7500, description: 'Settled at Tier-1 MDR rate' },
  { reference_id: 'ord_demo_102', amount: 1499900, fee: 35398, description: 'Settled Card payment' },
  { reference_id: 'ord_settle_orphan_99', amount: 120000, fee: 2832, description: 'Unrecorded gateway capture' }
];

export default function ReconciliationDisputeView({ orders = [], preselectedOrder }) {
  const [activeSubTab, setActiveSubTab] = useState(preselectedOrder ? 'dispute' : 'reconcile');

  // Reconciliation
  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileResult, setReconcileResult] = useState(null);
  const [reconcileError, setReconcileError] = useState(null);

  // Dispute
  const [selectedOrderId, setSelectedOrderId] = useState(preselectedOrder?.id || 'ord_demo_103');
  const [isGeneratingDispute, setIsGeneratingDispute] = useState(false);
  const [disputePacket, setDisputePacket] = useState(null);
  const [copiedLetter, setCopiedLetter] = useState(false);

  // Decline Recovery
  const [declineCode, setDeclineCode] = useState('ERR_U16');
  const [isDiagnosingDecline, setIsDiagnosingDecline] = useState(false);
  const [declineResult, setDeclineResult] = useState(null);

  useEffect(() => {
    if (preselectedOrder?.id) {
      setSelectedOrderId(preselectedOrder.id);
      setActiveSubTab('dispute');
    }
  }, [preselectedOrder]);

  const handleRunReconciliation = async () => {
    setIsReconciling(true);
    setReconcileError(null);
    try {
      const res = await runReconciliation(SAMPLE_LEDGER, SAMPLE_SETTLEMENT);
      setReconcileResult(res);
    } catch (err) {
      setReconcileError(err.message || 'Failed to run reconciliation');
    } finally {
      setIsReconciling(false);
    }
  };

  const handleGenerateDispute = async () => {
    setIsGeneratingDispute(true);
    setCopiedLetter(false);
    try {
      const currentOrder = orders.find((o) => o.id === selectedOrderId) || {
        id: selectedOrderId,
        customer_name: 'Vikram Sethi',
        customer_email: 'vikram.sethi@gmail.com',
        amount: 450000
      };

      const res = await generateDisputePacket({
        order_id: currentOrder.id,
        customer_name: currentOrder.customer_name,
        customer_email: currentOrder.customer_email,
        amount: currentOrder.amount,
        currency: currentOrder.currency || 'INR',
        dispute_reason: 'Fraudulent Transaction - Cardholder claims unauthorized transaction',
        reason_code: '10.4',
        ip_address: '103.21.244.12',
        device_fingerprint: 'fp_chrome_win11_89f02'
      });

      const normalized = res?.rebuttal_packet
        ? {
            ...res,
            ...res.rebuttal_packet,
            reason_code: res.rebuttal_packet.reason_code || '10.4',
            reason_name: res.rebuttal_packet.reason_name || 'Card-Absent Fraud Defense'
          }
        : res;

      setDisputePacket(normalized);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingDispute(false);
    }
  };

  const handleDiagnoseDecline = async () => {
    setIsDiagnosingDecline(true);
    try {
      const res = await generateDeclineRecovery({
        error_code: declineCode,
        method: 'UPI',
        amount: 185000
      });
      setDeclineResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDiagnosingDecline(false);
    }
  };

  const handleCopyLetter = () => {
    if (disputePacket?.formal_letter) {
      navigator.clipboard.writeText(disputePacket.formal_letter);
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2000);
    }
  };

  const handleDownloadLetter = () => {
    if (!disputePacket?.formal_letter) return;
    const blob = new Blob([disputePacket.formal_letter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${disputePacket.case_id || 'chargeback-rebuttal'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reconSummary = reconcileResult?.summary || reconcileResult?.reconciliation_summary;

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar with sliding pill */}
      <div className="surface-panel rounded-xl p-1.5 grid grid-cols-3 sm:flex sm:items-center gap-1">
        {[
          { id: 'reconcile', label: 'Settlement Reconciliation', shortLabel: 'Reconcile', icon: Scale },
          { id: 'dispute', label: 'Chargeback Defense', shortLabel: 'Disputes', icon: ShieldCheck },
          { id: 'decline', label: 'Decline Recovery', shortLabel: 'Declines', icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`relative flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap ${
                active ? 'text-primary-ink' : 'text-secondary-ink hover:text-primary-ink'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="ai-subtab-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-lg surface-elevated border border-hairline-strong"
                />
              )}
              <Icon className={`relative z-10 w-3.5 h-3.5 shrink-0 ${active ? 'text-teal-400' : 'text-muted-ink'}`} />
              <span className="relative z-10 hidden sm:inline">{tab.label}</span>
              <span className="relative z-10 sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 1. RECONCILIATION */}
      {activeSubTab === 'reconcile' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="surface-panel rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                    Settlement vs. Internal Ledger
                  </h2>
                  <StatusBadge label="Exact Paise Diff + Gemini" tone="accent" dot={false} />
                </div>
                <p className="text-[11px] text-secondary-ink mt-0.5">
                  Computes deterministic line-item variances before diagnosing root causes
                </p>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleRunReconciliation}
                disabled={isReconciling}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95 transition-all shrink-0"
              >
                {isReconciling ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Reconciling...</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Run Reconciliation</span>
                  </>
                )}
              </motion.button>
            </div>

            {reconcileError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-400">
                {reconcileError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-lg surface-elevated space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-medium text-primary-ink">INTERNAL_LEDGER (3)</span>
                  <span className="font-mono text-secondary-ink tabular-nums">₹21,998.00</span>
                </div>
                <div className="divide-y divide-[var(--border-hairline)] font-mono text-[11px]">
                  {SAMPLE_LEDGER.map((l) => (
                    <div key={l.reference_id} className="py-1.5 flex items-center justify-between gap-2">
                      <div className="min-w-0 truncate">
                        <span className="text-primary-ink">{l.reference_id}</span>
                        <span className="text-muted-ink ml-2">({l.description})</span>
                      </div>
                      <span className="text-primary-ink tabular-nums shrink-0">
                        ₹{(l.amount / 100).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-lg surface-elevated space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-medium text-primary-ink">GATEWAY_SETTLEMENT (3)</span>
                  <span className="font-mono text-secondary-ink tabular-nums">₹18,698.00</span>
                </div>
                <div className="divide-y divide-[var(--border-hairline)] font-mono text-[11px]">
                  {SAMPLE_SETTLEMENT.map((s) => (
                    <div key={s.reference_id} className="py-1.5 flex items-center justify-between gap-2">
                      <div className="min-w-0 truncate">
                        <span className="text-primary-ink">{s.reference_id}</span>
                        <span className="text-muted-ink ml-2">({s.description})</span>
                      </div>
                      <span className="text-primary-ink tabular-nums shrink-0">
                        ₹{(s.amount / 100).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {reconcileResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="surface-panel rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-hairline">
                <div>
                  <h3 className="font-display text-sm font-semibold text-primary-ink">
                    Variances &amp; Corrective Action
                  </h3>
                  {reconSummary && (
                    <p className="text-[11px] font-mono text-secondary-ink mt-0.5 tabular-nums">
                      Matched: {reconSummary.matched_records_count ?? reconSummary.matched_records ?? 0} ·
                      Net Variance: ₹{((reconSummary.net_financial_variance_paise || 0) / 100).toFixed(2)}
                    </p>
                  )}
                </div>
                <StatusBadge
                  label={`${reconcileResult.discrepancies?.length || 0} DISCREPANCIES`}
                  tone={(reconcileResult.discrepancies?.length || 0) > 0 ? 'warning' : 'settled'}
                />
              </div>

              <div className="space-y-2">
                {reconcileResult.discrepancies?.map((d, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg surface-elevated border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-mono font-medium text-amber-400">
                        {d.reference_id || d.order_id} · {d.type || 'SETTLEMENT_VARIANCE'}
                      </div>
                      <p className="text-[11px] text-secondary-ink">{d.description || d.issue}</p>
                    </div>
                    <span className="font-mono font-semibold text-rose-400 tabular-nums shrink-0">
                      ₹{((d.variance_paise || 0) / 100).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-lg bg-[#060608] border border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
                  Audit Summary &amp; Recommended Journal
                </div>
                <div className="text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {reconcileResult.ai_root_cause_analysis}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* 2. DISPUTE REBUTTAL */}
      {activeSubTab === 'dispute' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-panel rounded-xl p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                Chargeback Defense Packet
              </h2>
              <p className="text-[11px] text-secondary-ink mt-0.5">
                Assembles 3DS 2.0 logs, device fingerprints, and card-network rules into a formal rebuttal
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="px-3 py-2 text-xs font-mono rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
              >
                {orders.length === 0 ? (
                  <option value="ord_demo_103">ord_demo_103 — Vikram Sethi</option>
                ) : (
                  orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.customer_name} (₹{(o.amount / 100).toFixed(2)})
                    </option>
                  ))
                )}
              </select>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleGenerateDispute}
                disabled={isGeneratingDispute}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95 transition-all shrink-0"
              >
                {isGeneratingDispute ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Drafting...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Build Rebuttal Packet</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {disputePacket && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-4 border-t border-hairline"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg surface-elevated">
                  <span className="block text-[10px] font-mono uppercase text-muted-ink">Case ID</span>
                  <span className="font-mono text-xs font-semibold text-primary-ink">
                    {disputePacket.case_id}
                  </span>
                </div>
                <div className="p-3 rounded-lg surface-elevated">
                  <span className="block text-[10px] font-mono uppercase text-muted-ink">Reason Code</span>
                  <span className="font-mono text-xs font-semibold text-primary-ink">
                    {disputePacket.reason_code} · {disputePacket.reason_name}
                  </span>
                </div>
                <div className="p-3 rounded-lg surface-elevated">
                  <span className="block text-[10px] font-mono uppercase text-muted-ink">Win Likelihood</span>
                  <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                    {Math.round((disputePacket.win_probability_score || 0.85) * 100)}% Estimated
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted-ink mb-2">
                  Supporting Evidence
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {disputePacket.evidence_checklist?.map((ev, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg surface-elevated flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex items-center gap-2 text-primary-ink min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{ev.item}</span>
                      </span>
                      <StatusBadge label={ev.status || (ev.verified ? 'VERIFIED' : 'ATTACHED')} tone="settled" dot={false} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-muted-ink">
                    Bank-Ready Rebuttal Letter
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLetter}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium surface-elevated text-primary-ink hover:border-hairline-strong"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedLetter ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadLetter}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium surface-elevated text-primary-ink hover:border-hairline-strong"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download .txt</span>
                    </button>
                  </div>
                </div>

                <pre className="p-4 rounded-lg bg-[#060608] border border-white/10 text-zinc-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                  {disputePacket.formal_letter}
                </pre>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* 3. SMART DECLINE RECOVERY */}
      {activeSubTab === 'decline' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-panel rounded-xl p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                Decline Code Diagnostics &amp; Recovery
              </h2>
              <p className="text-[11px] text-secondary-ink mt-0.5">
                Translates raw issuer/NPCI decline codes into clear explanations and fallback routing
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={declineCode}
                onChange={(e) => setDeclineCode(e.target.value)}
                className="px-3 py-2 text-xs font-mono rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
              >
                <option value="ERR_U16">ERR_U16 — UPI Limit / Deficit</option>
                <option value="RISK_BLOCK">RISK_BLOCK — Velocity Flag</option>
                <option value="ISSUER_DOWN">ISSUER_DOWN — Core Bank Outage</option>
                <option value="INSUFFICIENT_FUNDS">INSUFFICIENT_FUNDS — Card Limit</option>
              </select>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleDiagnoseDecline}
                disabled={isDiagnosingDecline}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95 transition-all shrink-0"
              >
                {isDiagnosingDecline ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Diagnosing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Analyze Decline</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {declineResult && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3 pt-4 border-t border-hairline"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="font-mono text-xs font-semibold text-rose-400">
                    {declineResult.error_code}
                  </span>
                  <h3 className="font-display text-sm font-semibold text-primary-ink mt-0.5">
                    {declineResult.title || 'Gateway Decline Diagnosis'}
                  </h3>
                </div>
                <StatusBadge
                  label={`${Math.round(
                    ((declineResult.recovery_strategy?.estimated_recovery_rate ??
                      declineResult.recovery_strategy?.recovery_probability ??
                      0.75) * 100)
                  )}% RECOVERY RATE`}
                  tone="accent"
                  dot={false}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg surface-elevated space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-muted-ink">What Happened</div>
                  <p className="text-xs text-primary-ink leading-relaxed">
                    {declineResult.plain_english_explanation}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg surface-elevated space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-muted-ink">Recovery Next Step</div>
                  <p className="text-xs text-primary-ink leading-relaxed">
                    {declineResult.recovery_strategy?.suggested_action ||
                      declineResult.recovery_strategy?.auto_action}
                  </p>
                  <div className="pt-1 font-mono text-[11px] text-teal-400">
                    Fallback Rail: {declineResult.recovery_strategy?.primary_recommendation}
                    {declineResult.recovery_strategy?.suggested_method
                      ? ` (${declineResult.recovery_strategy.suggested_method})`
                      : ''}
                  </div>
                </div>
              </div>

              {declineResult.recovery_strategy?.ai_custom_analysis && (
                <div className="p-3.5 rounded-lg bg-[#060608] border border-white/10 text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {declineResult.recovery_strategy.ai_custom_analysis}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
