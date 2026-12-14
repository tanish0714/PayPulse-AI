import React from 'react';
import { motion } from 'framer-motion';
import StatusBadge from './StatusBadge';

export default function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  badgeTone = 'normal',
  alert = false,
  monoValue = true,
  index = 0
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04 }}
      className={`surface-panel rounded-xl p-4 sm:p-5 transition-colors hover:border-hairline-strong ${
        alert ? 'ring-1 ring-amber-500/35 border-amber-500/40' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-medium text-muted-ink uppercase tracking-[0.06em] truncate">
          {title}
        </span>
        {Icon && (
          <div className="p-1.5 rounded-lg surface-elevated text-secondary-ink shrink-0">
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2 flex-wrap mb-1.5">
        <span
          className={`text-xl sm:text-2xl font-semibold tracking-tight text-primary-ink tabular-nums ${
            monoValue ? 'font-mono' : 'font-sans'
          }`}
        >
          {value}
        </span>
        {badge && <StatusBadge label={badge} tone={badgeTone} dot={true} />}
      </div>

      {subtitle && (
        <p className="text-[11px] text-secondary-ink leading-relaxed tabular-nums truncate">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
