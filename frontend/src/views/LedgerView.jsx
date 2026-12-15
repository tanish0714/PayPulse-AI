import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Scale,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Layers
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export default function LedgerView({ ledgerData }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [accountFilter, setAccountFilter] = useState('ALL');

  const entries = ledgerData?.entries || [];
  const summary = ledgerData?.summary || {
    totalDebit: 0,
    totalCredit: 0,
    isBalanced: true,
    accountBalances: {}
  };

  const isBalanced = summary.isBalanced !== false;
  const variancePaise = (summary.totalDebit || 0) - (summary.totalCredit || 0);
  const totalDebitRupees = ((summary.totalDebit || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2
  });
  const totalCreditRupees = ((summary.totalCredit || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2
  });

  const filteredEntries = entries.filter((e) => {
    if (accountFilter !== 'ALL' && e.account_type !== accountFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        e.transaction_group_id?.toLowerCase().includes(q) ||
        e.reference_id?.toLowerCase().includes(q) ||
        (e.description && e.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const groupedEntries = filteredEntries.reduce((acc, entry) => {
    if (!acc[entry.transaction_group_id]) {
      acc[entry.transaction_group_id] = [];
    }
    acc[entry.transaction_group_id].push(entry);
    return acc;
  }, {});

  const accounts = [
    {
      name: 'CUSTOMER_ESCROW',
      desc: 'Buyer funds held prior to gateway clearing',
      data: summary.accountBalances?.CUSTOMER_ESCROW || { debit: 0, credit: 0, net: 0 }
    },
    {
      name: 'MERCHANT_BALANCE',
      desc: 'Net settled revenue allocated to merchant payable',
      data: summary.accountBalances?.MERCHANT_BALANCE || { debit: 0, credit: 0, net: 0 }
    },
    {
      name: 'GATEWAY_FEE',
      desc: 'Processor MDR and GST accrual',
      data: summary.accountBalances?.GATEWAY_FEE || { debit: 0, credit: 0, net: 0 }
    }
  ];

  return (
    <div className="space-y-5">
      {/* Parity Strip */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={`surface-panel rounded-xl p-4 sm:p-5 ${
          !isBalanced ? 'border-rose-500/40 ring-1 ring-rose-500/20' : ''
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-lg surface-elevated text-teal-400 shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
                  Double-Entry General Ledger
                </h2>
                <StatusBadge
                  label={isBalanced ? 'BOOKS BALANCED' : 'LEDGER DRIFT'}
                  tone={isBalanced ? 'settled' : 'critical'}
                  pulse={!isBalanced}
                />
              </div>
              <p className="text-[11px] font-mono text-secondary-ink mt-1">
                SUM(DEBIT) == SUM(CREDIT) across {entries.length} immutable postings
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 p-3 rounded-lg surface-elevated">
            <div>
              <span className="block text-[10px] font-mono uppercase text-muted-ink">Debits</span>
              <span className="font-mono font-semibold text-xs sm:text-sm text-emerald-400 tabular-nums">
                ₹{totalDebitRupees}
              </span>
            </div>
            <div className="border-l border-hairline pl-3">
              <span className="block text-[10px] font-mono uppercase text-muted-ink">Credits</span>
              <span className="font-mono font-semibold text-xs sm:text-sm text-primary-ink tabular-nums">
                ₹{totalCreditRupees}
              </span>
            </div>
            <div className="border-l border-hairline pl-3">
              <span className="block text-[10px] font-mono uppercase text-muted-ink">Variance</span>
              <span className="font-mono font-semibold text-xs sm:text-sm text-primary-ink tabular-nums">
                ₹{(variancePaise / 100).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Account Balances */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {accounts.map((acc, idx) => (
          <motion.div
            key={acc.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className="surface-panel rounded-xl p-4 space-y-3 hover:border-hairline-strong transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-primary-ink">{acc.name}</span>
              <StatusBadge label="OPEN" tone="normal" dot={false} />
            </div>
            <p className="text-[11px] text-secondary-ink">{acc.desc}</p>
            <div className="pt-2.5 border-t border-hairline grid grid-cols-2 gap-2 font-mono text-[11px] tabular-nums">
              <div>
                <span className="text-muted-ink block text-[10px]">DEBIT</span>
                <span className="text-primary-ink font-medium">
                  ₹{((acc.data.debit || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="text-right">
                <span className="text-muted-ink block text-[10px]">CREDIT</span>
                <span className="text-primary-ink font-medium">
                  ₹{((acc.data.credit || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Journal Groups */}
      <div className="surface-panel rounded-xl overflow-hidden">
        <div className="p-4 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-primary-ink tracking-tight">
              Journal Entries by Transaction Group
            </h3>
            <p className="text-[11px] text-secondary-ink mt-0.5">
              Append-only ledger legs committed atomically per settlement event
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-ink absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filter group, ref, memo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-56 pl-8 pr-3 py-1.5 text-xs rounded-lg surface-elevated text-primary-ink placeholder:text-muted-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
              />
            </div>

            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-mono rounded-lg surface-elevated text-primary-ink focus:outline-none focus:ring-1 focus:ring-teal-400/60"
            >
              <option value="ALL">ALL ACCOUNTS</option>
              <option value="CUSTOMER_ESCROW">CUSTOMER_ESCROW</option>
              <option value="MERCHANT_BALANCE">MERCHANT_BALANCE</option>
              <option value="GATEWAY_FEE">GATEWAY_FEE</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {Object.keys(groupedEntries).length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-ink">
              No ledger entries match your filter.
            </div>
          ) : (
            Object.entries(groupedEntries).map(([groupId, items], idx) => {
              const groupDebits = items
                .filter((i) => i.entry_type === 'DEBIT')
                .reduce((s, i) => s + i.amount, 0);
              const groupCredits = items
                .filter((i) => i.entry_type === 'CREDIT')
                .reduce((s, i) => s + i.amount, 0);
              const groupBalanced = groupDebits === groupCredits;

              return (
                <motion.div
                  key={groupId}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.25) }}
                  className="p-4 space-y-3 hover:bg-black/[0.015] dark:hover:bg-white/[0.015]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-hairline">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Layers className="w-3.5 h-3.5 text-teal-400" />
                      <span className="font-mono text-xs font-medium text-primary-ink break-all">
                        {groupId}
                      </span>
                      <StatusBadge
                        label={groupBalanced ? 'BALANCED' : 'UNBALANCED'}
                        tone={groupBalanced ? 'settled' : 'critical'}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-muted-ink tabular-nums">
                      Ref: {items[0]?.reference_id} · {new Date(items[0]?.created_at).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {items.map((entry) => {
                      const isDebit = entry.entry_type === 'DEBIT';
                      return (
                        <div
                          key={entry.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-1.5 px-2.5 rounded-lg surface-elevated text-xs"
                        >
                          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                                isDebit
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25'
                                  : 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25'
                              }`}
                            >
                              {isDebit ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                              {entry.entry_type}
                            </span>
                            <span className="font-mono font-medium text-primary-ink">
                              {entry.account_type}
                            </span>
                            {entry.description && (
                              <span className="text-[11px] text-secondary-ink truncate">
                                {entry.description}
                              </span>
                            )}
                          </div>

                          <span className="font-mono font-semibold text-primary-ink tabular-nums self-end sm:self-auto">
                            ₹{(entry.amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
