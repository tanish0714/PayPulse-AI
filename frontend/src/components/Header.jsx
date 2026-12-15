import React from 'react';
import { motion } from 'framer-motion';
import {
  RefreshCw,
  ArrowUpRight,
  Menu,
  Sun,
  Moon,
  AlertTriangle
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import PayPulseLogo from './PayPulseLogo';

const TAB_META = {
  overview: { title: 'Payment Operations', section: 'Operations' },
  ledger: { title: 'General Ledger', section: 'Accounting' },
  webhooks: { title: 'Event Pipeline & Chaos', section: 'Infrastructure' },
  ai: { title: 'Reconciliation & Disputes', section: 'Resolution' }
};

export default function Header({
  activeTab = 'overview',
  onOpenSimulator,
  onRefresh,
  onToggleMobileNav,
  isRefreshing,
  isBalanced = true,
  chaosActive = false,
  theme = 'dark',
  onToggleTheme,
  lastUpdated
}) {
  const currentMeta = TAB_META[activeTab] || TAB_META.overview;

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-[var(--bg-canvas)]/85 backdrop-blur-xl">
      <div className="px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile drawer trigger + Page context */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 rounded-lg surface-elevated text-secondary-ink hover:text-primary-ink transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="lg:hidden">
            <PayPulseLogo showSubline={false} />
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs min-w-0">
            <span className="text-muted-ink font-mono">{currentMeta.section}</span>
            <span className="text-muted-ink">/</span>
            <h1 className="font-display font-semibold text-sm text-primary-ink tracking-tight truncate">
              {currentMeta.title}
            </h1>
          </div>
        </div>

        {/* Right: Parity signal, contrast toggle, refresh, primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {chaosActive && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[11px] font-mono">
              <AlertTriangle className="w-3 h-3 animate-pulse" />
              <span>FAULT INJECTION ON</span>
            </div>
          )}

          <div className="hidden md:flex items-center">
            <StatusBadge
              label={isBalanced ? 'Books Balanced' : 'Ledger Drift'}
              tone={isBalanced ? 'settled' : 'critical'}
              pulse={!isBalanced}
            />
          </div>

          {lastUpdated && (
            <span className="hidden xl:inline-block text-[11px] font-mono text-muted-ink tabular-nums px-1.5">
              Updated {lastUpdated}
            </span>
          )}

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to paper light mode' : 'Switch to carbon dark mode'}
            className="p-2 rounded-lg surface-panel text-secondary-ink hover:text-primary-ink hover:border-hairline-strong transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Sync latest ledger & order state"
            className="p-2 rounded-lg surface-panel text-secondary-ink hover:text-primary-ink hover:border-hairline-strong transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-teal-400' : ''}`} />
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onOpenSimulator}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-95 transition-all shadow-sm"
          >
            <span className="hidden sm:inline">Run Checkout</span>
            <span className="sm:hidden">Simulate</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
