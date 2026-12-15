import React, { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';
import StatusBadge from './StatusBadge';

function AnimatedDisplayValue({ value }) {
  const [rendered, setRendered] = useState(value);

  useEffect(() => {
    if (typeof value !== 'string') {
      setRendered(value);
      return;
    }

    // Match currency like ₹17,498.00 or percentages like 66.7% or integers like 12
    const currencyMatch = value.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
    if (!currencyMatch) {
      setRendered(value);
      return;
    }

    const [, prefix, numRaw, suffix] = currencyMatch;
    const target = parseFloat(numRaw.replace(/,/g, ''));
    if (Number.isNaN(target)) {
      setRendered(value);
      return;
    }

    const decimals = numRaw.includes('.') ? numRaw.split('.')[1].length : 0;
    const hasCommas = numRaw.includes(',');

    const controls = animate(0, target, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const formatted = hasCommas
          ? latest.toLocaleString('en-IN', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals
            })
          : latest.toFixed(decimals);
        setRendered(`${prefix}${formatted}${suffix}`);
      }
    });

    return () => controls.stop();
  }, [value]);

  return <span>{rendered}</span>;
}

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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.18 } }}
      className={`surface-panel rounded-xl p-4 sm:p-5 transition-colors hover:border-hairline-strong ${
        alert ? 'ring-1 ring-amber-500/35 border-amber-500/40' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-medium text-secondary-ink uppercase tracking-[0.07em] truncate">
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
            monoValue ? 'font-display' : 'font-display'
          }`}
        >
          <AnimatedDisplayValue value={value} />
        </span>
        {badge && <StatusBadge label={badge} tone={badgeTone} dot={true} />}
      </div>

      {subtitle && (
        <p className="text-[11px] text-muted-ink leading-relaxed tabular-nums truncate">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
