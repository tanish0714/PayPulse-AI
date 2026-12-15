import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  Scale,
  Webhook,
  Compass,
  X,
  ShieldCheck
} from 'lucide-react';
import PayPulseLogo from './PayPulseLogo';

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
    { id: 'overview', label: 'Payment Operations', icon: LayoutGrid, shortcut: '1' },
    { id: 'ledger', label: 'General Ledger', icon: Scale, shortcut: '2', badge: isBalanced ? null : 'ERR' },
    {
      id: 'webhooks',
      label: 'Webhooks & Chaos',
      icon: Webhook,
      shortcut: '3',
      badge: chaosActive ? 'CHAOS' : dlqCount > 0 ? `${dlqCount} DLQ` : null,
      badgeTone: chaosActive ? 'amber' : 'orange'
    },
    { id: 'ai', label: 'Reconcile & Disputes', icon: Compass, shortcut: '4' }
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Bespoke Brand Crest */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-hairline">
          <PayPulseLogo />

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-secondary-ink hover:text-primary-ink surface-elevated"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links with Shared Layout Indicator */}
        <div className="p-3">
          <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-[0.09em] text-muted-ink">
            Console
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
                      ? 'text-primary-ink font-medium'
                      : 'text-secondary-ink hover:text-primary-ink hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg surface-elevated border border-hairline-strong"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    {isActive && (
                      <span className="w-1 h-4 rounded-full bg-teal-400 -ml-1 mr-0.5 shrink-0" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-teal-500 dark:text-teal-400' : 'text-muted-ink'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="relative z-10 flex items-center gap-1.5 shrink-0">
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

      {/* Footer Status Strip */}
      <div className="p-3 border-t border-hairline">
        <div className="p-3 rounded-lg surface-elevated space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary-ink">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Ledger Parity
            </span>
            <span className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400">
              {isBalanced ? 'VERIFIED' : 'DRIFT'}
            </span>
          </div>
          <p className="text-[11px] text-muted-ink leading-relaxed">
            Double-entry postings locked inside ACID transactions with HMAC-SHA256 verification.
          </p>
          <div className="pt-1.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-muted-ink">
            <span>BullMQ · Redis</span>
            <span className="inline-flex items-center gap-1 text-emerald-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ONLINE
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen w-64 shrink-0 border-r border-hairline bg-[var(--bg-surface)]/95 backdrop-blur-md">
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
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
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
