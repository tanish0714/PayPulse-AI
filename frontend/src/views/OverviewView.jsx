import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IndianRupee,
  ShieldCheck,
  Webhook,
  AlertOctagon,
  Search,
  ArrowUpRight,
  X,
  CreditCard,
  Terminal,
  Copy
} from 'lucide-react';
import KpiCard from '../components/KpiCard';
import StatusBadge, { mapStatusTone } from '../components/StatusBadge';

export default function OverviewView({
  metrics,
  orders,
  payments,
  onOpenSimulator,
  onSelectOrderForDispute
}) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [inspectedOrder, setInspectedOrder] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const summary = metrics?.summary || { totalGmvFormatted: '₹0.00', totalOrders: 0, disputeCount: 0 };
  const ledger = metrics?.ledger || { isBalanced: true, entryCount: 0 };
  const webhooks = metrics?.webhooks || { total: 0, successRate: '100.0', dlq: 0 };
  const queue = metrics?.queue || { waiting: 0, dlqCount: 0 };
  const dlqTotal = queue.dlqCount || webhooks.dlq || 0;

  const filteredOrders = (orders || []).filter((ord) => {
    if (filter !== 'ALL' && ord.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        ord.id?.toLowerCase().includes(q) ||
        ord.customer_name?.toLowerCase().includes(q) ||
        ord.customer_email?.toLowerCase().includes(q) ||
        ord.merchant_order_id?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopy = (val) => {
    navigator.clipboard.writeText(val);
    setCopiedId(val);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const orderPayments = inspectedOrder
    ? (payments || []).filter((p) => p.order_id === inspectedOrder.id)
    : [];

  return (
    <div className="space-y-5">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <KpiCard
          index={0}
          title="Gross Volume (GMV)"
          value={summary.totalGmvFormatted}
          subtitle={`${summary.totalOrders} total orders processed`}
          icon={IndianRupee}
          badge="Settled"
          badgeTone="settled"
        />
        <KpiCard
          index={1}
          title="Ledger Invariant"
          value={ledger.isBalanced ? 'BALANCED' : 'IMBALANCE'}
          subtitle={`Sum(DEBIT) == Sum(CREDIT) · ${ledger.entryCount} entries`}
          icon={ShieldCheck}
          badge={ledger.isBalanced ? 'Zero Variance' : 'Critical'}
          badgeTone={ledger.isBalanced ? 'settled' : 'critical'}
          alert={!ledger.isBalanced}
          monoValue={false}
        />
        <KpiCard
          index={2}
          title="Webhook Delivery"
          value={`${webhooks.successRate}%`}
          subtitle={`${webhooks.total} HMAC-SHA256 verified events`}
          icon={Webhook}
          badge="HMAC-256"
          badgeTone="accent"
        />
        <KpiCard
          index={3}
          title="Queue & DLQ"
          value={`${dlqTotal}`}
          subtitle={`${queue.waiting || 0} queued · ${summary.disputeCount || 0} disputed`}
          icon={AlertOctagon}
          badge={dlqTotal > 0 ? 'Inspect DLQ' : 'Nominal'}
          badgeTone={dlqTotal > 0 ? 'dlq' : 'normal'}
          alert={dlqTotal > 0}
        />
      </div>

      {/* Main Feed + Optional Side Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className={`${inspectedOrder ? 'xl:col-span-8' : 'xl:col-span-12'} surface-panel rounded-xl overflow-hidden transition-all`}>
          {/* Toolbar */}
          <div className="p-4 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-primary-ink">Transaction & Order Stream</h2>
              <p className="text-[11px] text-secondary-ink">
                Click any row to inspect payment attempts, error codes, or launch dispute defense
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-muted-ink absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter ID, customer, ref..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs rounded-lg surface-elevated text-primary-ink placeholder:text-muted-ink focus:outline-none focus:ring-1 focus:ring-[#5E6AD2]"
                />
              </div>

              <div className="flex items-center p-0.5 rounded-lg surface-elevated overflow-x-auto">
                {['ALL', 'PAID', 'FAILED', 'DISPUTED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors whitespace-nowrap ${
                      filter === st
                        ? 'surface-panel text-primary-ink font-medium shadow-sm'
                        : 'text-secondary-ink hover:text-primary-ink'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Card List (< md) */}
          <div className="md:hidden divide-y divide-[var(--border-hairline)]">
            {filteredOrders.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-muted-ink">
                No orders match your filter.
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => setInspectedOrder(ord)}
                  className="p-4 space-y-2.5 active:bg-white/[0.02] cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-medium text-primary-ink truncate">{ord.id}</div>
                      <div className="text-[11px] text-secondary-ink truncate">{ord.customer_name}</div>
                    </div>
                    <StatusBadge label={ord.status} tone={mapStatusTone(ord.status)} />
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-mono font-semibold text-primary-ink tabular-nums">
                      ₹{(ord.amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="font-mono text-[11px] text-muted-ink tabular-nums">
                      {new Date(ord.created_at).toLocaleString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop / Tablet Dense Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline surface-elevated text-[10px] font-mono uppercase tracking-[0.06em] text-muted-ink">
                  <th className="py-2.5 px-4 font-medium">Order / Ref</th>
                  <th className="py-2.5 px-4 font-medium">Customer</th>
                  <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium">Created</th>
                  <th className="py-2.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-muted-ink">
                      No transactions match current filters.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => {
                    const isSelected = inspectedOrder?.id === ord.id;
                    return (
                      <tr
                        key={ord.id}
                        onClick={() => setInspectedOrder(ord)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#5E6AD2]/10'
                            : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono">
                          <div className="text-primary-ink font-medium">{ord.id}</div>
                          <div className="text-[10px] text-muted-ink">{ord.merchant_order_id}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-primary-ink font-medium">{ord.customer_name}</div>
                          <div className="text-[11px] text-muted-ink">{ord.customer_email}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-primary-ink tabular-nums">
                          ₹{(ord.amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label={ord.status} tone={mapStatusTone(ord.status)} />
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-secondary-ink tabular-nums whitespace-nowrap">
                          {new Date(ord.created_at).toLocaleString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectOrderForDispute(ord);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                              ord.status === 'DISPUTED'
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                                : 'surface-elevated text-secondary-ink hover:text-primary-ink'
                            }`}
                          >
                            <span>{ord.status === 'DISPUTED' ? 'Dispute' : 'Inspect AI'}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Inspection Side Panel / Mobile Modal */}
        <AnimatePresence>
          {inspectedOrder && (
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="xl:col-span-4 surface-panel rounded-xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-hairline flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Terminal className="w-3.5 h-3.5 text-[#5E6AD2] shrink-0" />
                  <span className="text-xs font-mono font-medium text-primary-ink truncate">
                    {inspectedOrder.id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedOrder(null)}
                  className="p-1 rounded-md text-secondary-ink hover:text-primary-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4 text-xs">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-muted-ink block">Order Amount</span>
                    <span className="text-xl font-mono font-semibold text-primary-ink tabular-nums">
                      ₹{(inspectedOrder.amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <StatusBadge label={inspectedOrder.status} tone={mapStatusTone(inspectedOrder.status)} />
                </div>

                <div className="p-3 rounded-lg surface-elevated space-y-2 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-ink">Merchant Ref</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(inspectedOrder.merchant_order_id)}
                      className="font-mono text-primary-ink flex items-center gap-1 hover:text-[#5E6AD2]"
                    >
                      {inspectedOrder.merchant_order_id}
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  {copiedId === inspectedOrder.merchant_order_id && (
                    <div className="text-[10px] text-emerald-500 text-right font-mono">Copied to clipboard</div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-ink">Customer</span>
                    <span className="text-primary-ink font-medium">{inspectedOrder.customer_name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-ink">Email</span>
                    <span className="text-secondary-ink truncate">{inspectedOrder.customer_email}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-ink">Currency</span>
                    <span className="font-mono text-primary-ink">{inspectedOrder.currency || 'INR'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-muted-ink flex items-center gap-1.5">
                    <CreditCard className="w-3 h-3" /> Payment Attempts ({orderPayments.length})
                  </div>
                  {orderPayments.length === 0 ? (
                    <div className="p-3 rounded-lg surface-elevated text-[11px] text-muted-ink">
                      No payment records associated yet.
                    </div>
                  ) : (
                    orderPayments.map((pay) => (
                      <div key={pay.id} className="p-3 rounded-lg surface-elevated space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-primary-ink truncate">
                            {pay.gateway_payment_id}
                          </span>
                          <StatusBadge label={pay.status} tone={mapStatusTone(pay.status)} />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-secondary-ink font-mono">
                          <span>{pay.gateway} · {pay.method}</span>
                          {pay.error_code && <span className="text-rose-400">{pay.error_code}</span>}
                        </div>
                        {pay.error_description && (
                          <p className="text-[11px] text-rose-400/90 leading-snug">{pay.error_description}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectOrderForDispute(inspectedOrder)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#5E6AD2] hover:bg-[#6C78E0] text-white transition-colors"
                  >
                    <span>Open in AI Center</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSimulator}
                    className="px-3 py-2 rounded-lg text-xs font-medium surface-elevated text-primary-ink hover:border-hairline-strong"
                  >
                    Simulate
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
