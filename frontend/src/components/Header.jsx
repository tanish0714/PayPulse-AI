import React from 'react';
import {
  Activity,
  RefreshCw,
  Terminal,
  Menu,
  Sun,
  Moon,
  AlertTriangle
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const TAB_TITLES = {
  overview: { title: 'Overview & Transactions', breadcrumb: 'Control Plane / Overview' },
  ledger: { title: 'Double-Entry Ledger', breadcrumb: 'Accounting / Ledger Explorer' },
  webhooks: { title: 'Webhooks & Chaos Simulator', breadcrumb: 'Ingestion / Queue & DLQ' },
  ai: { title: 'Reconciliation & Disputes', breadcrumb: 'Intelligence / FastAPI + Gemini' }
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
  const currentMeta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile Nav Trigger + Breadcrumb / Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 rounded-lg surface-elevated text-secondary-ink hover:text-primary-ink transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Compact mobile brand mark */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <div className="w-6 h-6 rounded-md bg-[#5E6AD2] text-white flex items-center justify-center">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-primary-ink">PayPulse</span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs min-w-0">
            <span className="text-muted-ink font-mono">{currentMeta.breadcrumb}</span>
            <span className="text-muted-ink">/</span>
            <h1 className="font-semibold text-primary-ink truncate">{currentMeta.title}</h1>
          </div>
        </div>

        {/* Right: System invariants, theme toggle, refresh, and primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {chaosActive && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-mono">
              <AlertTriangle className="w-3 h-3 animate-pulse" />
              <span>CHAOS_MODE</span>
            </div>
          )}

          <div className="hidden md:flex items-center">
            <StatusBadge
              label={isBalanced ? 'LEDGER BALANCED' : 'LEDGER IMBALANCE'}
              tone={isBalanced ? 'settled' : 'critical'}
              pulse={!isBalanced}
            />
          </div>

          {lastUpdated && (
            <span className="hidden xl:inline-block text-[11px] font-mono text-muted-ink tabular-nums px-1.5">
              Synced {lastUpdated}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light contrast mode' : 'Switch to obsidian dark mode'}
            className="p-2 rounded-lg surface-panel text-secondary-ink hover:text-primary-ink hover:border-hairline-strong transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh telemetry"
            className="p-2 rounded-lg surface-panel text-secondary-ink hover:text-primary-ink hover:border-hairline-strong transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#5E6AD2]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onOpenSimulator}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#5E6AD2] hover:bg-[#6C78E0] text-white transition-colors shadow-sm"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Checkout Simulator</span>
            <span className="sm:hidden">Simulate</span>
          </button>
        </div>
      </div>
    </header>
  );
}
