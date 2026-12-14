import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Scale,
  Webhook,
  Cpu,
  X,
  Activity,
  ShieldCheck,
  Terminal
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  chaosActive = false,
  isBalanced = true,
  dlqCount = 0
}) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, shortcut: '1' },
    { id: 'ledger', label: 'Double-Entry Ledger', icon: Scale, shortcut: '2', badge: isBalanced ? null : 'ERR' },
    {
      id: 'webhooks',
      label: 'Webhooks & Chaos',
      icon: Webhook,
      shortcut: '3',
      badge: chaosActive ? 'CHAOS' : dlqCount > 0 ? `${dlqCount} DLQ` : null,
      badgeTone: chaosActive ? 'amber' : 'orange'
    },
    { id: 'ai', label: 'Reconciliation & AI', icon: Cpu, shortcut: '4' }
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-hairline">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#5E6AD2] text-white flex items-center justify-center shadow-sm">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm tracking-tight text-primary-ink">PayPulse</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded surface-elevated text-secondary-ink">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] text-muted-ink font-mono">LEDGER INFRA</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-secondary-ink hover:text-primary-ink surface-elevated"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="p-3">
          <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-[0.08em] text-muted-ink">
            Workspace
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors relative ${
                    isActive
                      ? 'surface-elevated text-primary-ink font-medium'
                      : 'text-secondary-ink hover:text-primary-ink hover:bg-black/[0.03] dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#5E6AD2]' : 'text-muted-ink'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.badge ? (
                      <span
                        className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border ${
                          item.badgeTone === 'amber'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30 animate-pulse'
                            : 'bg-orange-500/10 text-orange-600 dark:text-orange-300 border-orange-500/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      <span className="hidden lg:inline-block text-[10px] font-mono text-muted-ink px-1 py-0.5 rounded border border-hairline">
                        {item.shortcut}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Infrastructure Telemetry Footer */}
      <div className="p-3 border-t border-hairline space-y-2.5">
        <div className="p-3 rounded-lg surface-elevated space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary-ink">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              ACID Invariant
            </span>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
              {isBalanced ? 'PARITY OK' : 'BREACH'}
            </span>
          </div>
          <p className="text-[11px] text-muted-ink leading-relaxed">
            Double-entry ledger enforced with Redis idempotency & BullMQ DLQ isolation.
          </p>
          <div className="pt-1.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-muted-ink">
            <span className="flex items-center gap-1">
              <Terminal className="w-3 h-3" /> Express + FastAPI
            </span>
            <span>HMAC-256</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen w-64 shrink-0 border-r border-hairline bg-[var(--bg-surface)]">
        {renderNavContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 w-72 max-w-[82vw] h-full bg-[var(--bg-surface)] border-r border-hairline shadow-elevated"
            >
              {renderNavContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
