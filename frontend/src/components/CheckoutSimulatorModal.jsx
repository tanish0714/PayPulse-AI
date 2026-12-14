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
  { id: 'SUCCESS', label: 'Payment Captured', tag: '200 OK', desc: 'Captures & posts balanced DEBIT/CREDIT rows', tone: 'emerald' },
  { id: 'FAILED_U16', label: 'Bank Decline (ERR_U16)', tag: 'ERR_U16', desc: 'Daily limit / insufficient remitter balance', tone: 'rose' },
  { id: 'FAILED_RISK', label: 'Risk Engine Block', tag: 'RISK_BLOCK', desc: 'Velocity / gateway fraud score reject', tone: 'amber' },
  { id: 'FAILED_ISSUER_DOWN', label: 'Issuer Switch Timeout', tag: 'ISSUER_DOWN', desc: 'Core banking host unavailable', tone: 'slate' }
];

export default function CheckoutSimulatorModal({ isOpen, onClose, onSuccess }) {
  const [customerName, setCustomerName] = useState('Ananya Sen');
  const [customerEmail, setCustomerEmail] = useState('ananya.sen@example.com');
  const [amountRupees, setAmountRupees] = useState('3499');
  const [scenario, setScenario] = useState('SUCCESS');
  const [method, setMethod] = useState('UPI');
  const [idempotencyKey, setIdempotencyKey] = useState(`idem_${Date.now()}`);

  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // 0: Form, 1: Running, 2: Completed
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
        addLog(`[Redis Cache HIT] 200 OK returned from idempotency cache (X-Cache: HIT)`, 'warning');
      } else {
        addLog(`[Order Created] ${orderRes.order.id} | Amount: ₹${amountRupees} (${amountPaise} paise)`, 'success');
      }

      await new Promise((r) => setTimeout(r, 400));

      addLog(`[Gateway Sim] POST /api/payments/simulate | Scenario: ${scenario} (${method})`, 'info');
      const simRes = await simulatePayment({
        order_id: orderRes.order.id,
        scenario,
        method
      });

      if (simRes.error) {
        throw new Error(simRes.error);
      }

      addLog(
        `[Payment Event] ${simRes.payment.gateway_payment_id} | Status: ${simRes.payment.status}`,
        simRes.payment.status === 'SUCCESS' ? 'success' : 'error'
      );
      addLog(`[HMAC-SHA256] Webhook ${simRes.webhook_event?.event_id} signed & enqueued to worker`, 'info');

      await new Promise((r) => setTimeout(r, 450));

      if (scenario === 'SUCCESS') {
        addLog(`[ACID Worker] Balanced DEBIT/CREDIT entries committed to ledger_entries`, 'success');
      } else {
        addLog(`[Decline Captured] Error code ${simRes.payment.error_code}. Order marked FAILED.`, 'error');
      }

      setResultData({ order: orderRes.order, payment: simRes.payment, webhook: simRes.webhook_event });
      setCurrentStep(2);
      if (onSuccess) onSuccess();
    } catch (err) {
      addLog(`[Error] Simulation aborted: ${err.message}`, 'error');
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
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full sm:max-w-2xl bg-[var(--bg-surface)] border border-hairline sm:rounded-2xl rounded-t-2xl shadow-elevated overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg surface-elevated text-[#5E6AD2] shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-primary-ink text-sm truncate">
                    Checkout & Webhook Pipeline Simulator
                  </h3>
                  <p className="text-[11px] text-secondary-ink truncate">
                    Exercises Redis idempotency, HMAC-SHA256 webhooks & ACID ledger posting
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
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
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
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-secondary-ink mb-1.5">
                        Amount (INR ₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-muted-ink text-xs font-mono">₹</span>
                        <input
                          type="number"
                          min="1"
                          value={amountRupees}
                          onChange={(e) => setAmountRupees(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 text-xs font-mono tabular-nums rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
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
                        className="w-full px-3 py-2 text-xs rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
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
                        <ShieldCheck className="w-3.5 h-3.5 text-[#5E6AD2]" />
                        Idempotency-Key Header
                      </span>
                      <div className="flex items-center gap-2">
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
                          className="text-[11px] font-mono text-[#5E6AD2] hover:text-[#6C78E0] flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" /> Rotate
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={idempotencyKey}
                      onChange={(e) => setIdempotencyKey(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded-md bg-[var(--bg-canvas)] border border-hairline text-primary-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                    />
                    <p className="text-[11px] text-muted-ink">
                      Re-submitting an unchanged key triggers a Redis cache hit (<code className="font-mono">X-Cache: HIT</code>) without duplicate charges.
                    </p>
                  </div>

                  {/* Scenarios */}
                  <div>
                    <label className="block text-[11px] font-medium text-secondary-ink mb-2">
                      Execution Scenario
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SCENARIOS.map((sc) => {
                        const selected = scenario === sc.id;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => setScenario(sc.id)}
                            className={`p-3 rounded-lg border text-left transition-all ${
                              selected
                                ? 'border-[#5E6AD2] bg-[#5E6AD2]/10'
                                : 'border-hairline surface-elevated hover:border-hairline-strong'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-primary-ink">{sc.label}</span>
                              <span className="text-[10px] font-mono text-muted-ink">{sc.tag}</span>
                            </div>
                            <p className="text-[11px] text-secondary-ink mt-1">{sc.desc}</p>
                          </button>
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
                      <Terminal className="w-3.5 h-3.5 text-[#5E6AD2]" />
                      Pipeline Telemetry
                    </span>
                    {isLoading && (
                      <span className="flex items-center gap-1.5 text-[11px] font-mono text-[#5E6AD2]">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Executing...
                      </span>
                    )}
                  </div>

                  <div className="bg-[#08090C] border border-white/10 rounded-lg p-3.5 font-mono text-[11px] text-slate-300 max-h-60 overflow-y-auto space-y-1.5">
                    {logs.map((l, i) => (
                      <div key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-slate-500 shrink-0 tabular-nums">[{l.time}]</span>
                        <span
                          className={
                            l.type === 'success'
                              ? 'text-emerald-400'
                              : l.type === 'error'
                              ? 'text-rose-400'
                              : l.type === 'warning'
                              ? 'text-amber-300'
                              : 'text-slate-300'
                          }
                        >
                          {l.msg}
                        </span>
                      </div>
                    ))}
                  </div>

                  {resultData && (
                    <div className="p-3.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div className="text-xs text-primary-ink space-y-0.5">
                        <div className="font-medium">Execution Complete</div>
                        <p className="text-[11px] text-secondary-ink font-mono">
                          Order {resultData.order.id} • Payment {resultData.payment.gateway_payment_id}
                        </p>
                      </div>
                    </div>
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
                  <button
                    type="button"
                    onClick={handleExecute}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#5E6AD2] hover:bg-[#6C78E0] text-white transition-colors"
                  >
                    <span>Run Simulation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(0)}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg surface-panel text-primary-ink hover:border-hairline-strong"
                  >
                    Re-run / Same Key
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
                      className="px-4 py-2 text-xs font-medium rounded-lg bg-[#5E6AD2] hover:bg-[#6C78E0] text-white"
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
