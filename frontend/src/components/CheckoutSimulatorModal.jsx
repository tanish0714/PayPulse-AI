import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Terminal,
  Copy
} from 'lucide-react';
import { createOrder, simulatePayment } from '../services/api';

const SCENARIOS = [
  { id: 'SUCCESS', label: 'Capture Payment', tag: '200 OK', desc: 'Settles order and writes balanced debit/credit rows' },
  { id: 'FAILED_U16', label: 'Bank Decline (U16)', tag: 'ERR_U16', desc: 'Simulates daily UPI limit or low account balance' },
  { id: 'FAILED_RISK', label: 'Risk Rejection', tag: 'RISK_BLOCK', desc: 'Simulates velocity or gateway fraud score block' },
  { id: 'FAILED_ISSUER_DOWN', label: 'Issuer Outage', tag: 'ISSUER_DOWN', desc: 'Simulates core banking switch timeout' }
];

export default function CheckoutSimulatorModal({ isOpen, onClose, onSuccess }) {
  const [customerName, setCustomerName] = useState('Ananya Sen');
  const [customerEmail, setCustomerEmail] = useState('ananya.sen@example.com');
  const [amountRupees, setAmountRupees] = useState('3499');
  const [scenario, setScenario] = useState('SUCCESS');
  const [method, setMethod] = useState('UPI');
  const [idempotencyKey, setIdempotencyKey] = useState(`idem_${Date.now()}`);

  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [logs, setLogs] = useState([]);
  const [resultData, setResultData] = useState(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const handleGenerateNewKey = () => {
    setIdempotencyKey(`idem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(idempotencyKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1500);
  };

  const addLog = (msg, type = 'info') => {
    setLogs((prev) => [...prev, { time: new Date().toLocaleTimeString(), msg, type }]);
  };

  const handleExecute = async () => {
    setIsLoading(true);
    setCurrentStep(1);
    setLogs([]);
    setResultData(null);

    const amountPaise = Math.round(parseFloat(amountRupees || '0') * 100);

    try {
      addLog(`[Idempotency] POST /api/orders/create | Key: ${idempotencyKey}`, 'info');
      const orderRes = await createOrder(
        {
          customer_name: customerName,
          customer_email: customerEmail,
          amount: amountPaise,
          currency: 'INR'
        },
        idempotencyKey
      );

      if (orderRes.error) {
        throw new Error(orderRes.error);
      }

      if (orderRes.cached) {
        addLog(`[Redis Cache HIT] Served prior order ${orderRes.order.id} (X-Cache: HIT)`, 'warning');
      } else {
        addLog(`[Order Created] ${orderRes.order.id} · ₹${amountRupees} (${amountPaise} paise)`, 'success');
      }

      await new Promise((r) => setTimeout(r, 380));

      addLog(`[Gateway] Simulating ${scenario} via ${method}`, 'info');
      const simRes = await simulatePayment({
        order_id: orderRes.order.id,
        scenario,
        method
      });

      if (simRes.error) {
        throw new Error(simRes.error);
      }

      addLog(
        `[Payment] ${simRes.payment.gateway_payment_id} · ${simRes.payment.status}`,
        simRes.payment.status === 'SUCCESS' ? 'success' : 'error'
      );
      addLog(`[Webhook] ${simRes.webhook_event?.event_id} signed (HMAC-SHA256) & queued`, 'info');

      await new Promise((r) => setTimeout(r, 400));

      if (scenario === 'SUCCESS') {
        addLog(`[Ledger Worker] Balanced DEBIT/CREDIT postings committed`, 'success');
      } else {
        addLog(`[Decline Logged] ${simRes.payment.error_code} recorded; order marked FAILED`, 'error');
      }

      setResultData({ order: orderRes.order, payment: simRes.payment, webhook: simRes.webhook_event });
      setCurrentStep(2);
      if (onSuccess) onSuccess();
    } catch (err) {
      addLog(`[Error] ${err.message}`, 'error');
      setCurrentStep(2);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative z-10 w-full sm:max-w-2xl bg-[var(--bg-surface)] border border-hairline sm:rounded-2xl rounded-t-2xl shadow-elevated overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg surface-elevated text-teal-400 shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-primary-ink text-sm truncate">
                    Test Checkout &amp; Webhook Run
                  </h3>
                  <p className="text-[11px] text-secondary-ink truncate">
                    Create an order, fire a signed webhook, and watch the ledger settle
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-secondary-ink hover:text-primary-ink surface-elevated transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {currentStep === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-secondary-ink mb-1.5">
                        Customer Name
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-secondary-ink mb-1.5">
                        Customer Email
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-secondary-ink mb-1.5">
                        Amount (INR)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-muted-ink text-xs font-mono">₹</span>
                        <input
                          type="number"
                          min="1"
                          value={amountRupees}
                          onChange={(e) => setAmountRupees(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 text-xs font-mono tabular-nums rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-secondary-ink mb-1.5">
                        Payment Rail
                      </label>
                      <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
                      >
                        <option value="UPI">UPI Intent</option>
                        <option value="CARD">Card (3DS 2.0)</option>
                        <option value="NETBANKING">NetBanking</option>
                      </select>
                    </div>
                  </div>

                  {/* Idempotency Header */}
                  <div className="p-3 rounded-lg surface-elevated space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-medium text-primary-ink flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                        Idempotency-Key Header
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopyKey}
                          className="text-[11px] font-mono text-secondary-ink hover:text-primary-ink flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" /> {copiedKey ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={handleGenerateNewKey}
                          className="text-[11px] font-mono text-teal-500 dark:text-teal-400 hover:opacity-80 flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" /> New Key
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={idempotencyKey}
                      onChange={(e) => setIdempotencyKey(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded-md bg-[var(--bg-canvas)] border border-hairline text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
                    />
                    <p className="text-[11px] text-muted-ink">
                      Re-running with the same key hits Redis cache (<code className="font-mono">X-Cache: HIT</code>) without creating a duplicate order.
                    </p>
                  </div>

                  {/* Scenarios */}
                  <div>
                    <label className="block text-[11px] font-medium text-secondary-ink mb-2">
                      Outcome Scenario
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SCENARIOS.map((sc) => {
                        const selected = scenario === sc.id;
                        return (
                          <motion.button
                            whileTap={{ scale: 0.985 }}
                            key={sc.id}
                            type="button"
                            onClick={() => setScenario(sc.id)}
                            className={`p-3 rounded-lg border text-left transition-all ${
                              selected
                                ? 'border-teal-400/60 bg-teal-400/10'
                                : 'border-hairline surface-elevated hover:border-hairline-strong'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-primary-ink">{sc.label}</span>
                              <span className="text-[10px] font-mono text-muted-ink">{sc.tag}</span>
                            </div>
                            <p className="text-[11px] text-secondary-ink mt-1">{sc.desc}</p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {(currentStep === 1 || currentStep === 2) && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-secondary-ink">
                      <Terminal className="w-3.5 h-3.5 text-teal-400" />
                      Execution Trace
                    </span>
                    {isLoading && (
                      <span className="flex items-center gap-1.5 text-[11px] font-mono text-teal-400">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Running...
                      </span>
                    )}
                  </div>

                  <div className="bg-[#060608] border border-white/10 rounded-lg p-3.5 font-mono text-[11px] text-zinc-300 max-h-60 overflow-y-auto space-y-1.5">
                    {logs.map((l, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-start gap-2 leading-relaxed"
                      >
                        <span className="text-zinc-500 shrink-0 tabular-nums">[{l.time}]</span>
                        <span
                          className={
                            l.type === 'success'
                              ? 'text-emerald-400'
                              : l.type === 'error'
                              ? 'text-rose-400'
                              : l.type === 'warning'
                              ? 'text-amber-300'
                              : 'text-zinc-300'
                          }
                        >
                          {l.msg}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {resultData && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="text-xs text-primary-ink space-y-0.5">
                        <div className="font-medium">Transaction Recorded</div>
                        <p className="text-[11px] text-secondary-ink font-mono">
                          Order {resultData.order.id} · Payment {resultData.payment.gateway_payment_id}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-hairline surface-elevated flex items-center justify-between gap-3">
              {currentStep === 0 ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 text-xs font-medium text-secondary-ink hover:text-primary-ink"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={handleExecute}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95 transition-all"
                  >
                    <span>Run Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(0)}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg surface-panel text-primary-ink hover:border-hairline-strong"
                  >
                    Replay Same Key
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStep(0);
                        handleGenerateNewKey();
                      }}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg surface-panel text-secondary-ink hover:text-primary-ink"
                    >
                      New Key
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    >
                      Done
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
