import React from 'react';
import { motion } from 'framer-motion';

export default function PayPulseLogo({ compact = false, showSubline = true }) {
  return (
    <motion.div
      className="inline-flex items-center gap-2.5 select-none group"
      whileHover="hover"
      initial="rest"
    >
      {/* Custom Double-Ledger Crest + Animated Pulse Wave */}
      <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-b from-zinc-800/90 to-zinc-950 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden shrink-0">
        <svg
          viewBox="0 0 32 32"
          className="w-5 h-5 overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left & Right Double-Entry Ledger Pillars */}
          <rect x="4" y="6" width="3.5" height="20" rx="1" fill="currentColor" className="text-zinc-500/45" />
          <rect x="24.5" y="6" width="3.5" height="20" rx="1" fill="currentColor" className="text-zinc-500/45" />

          {/* Chamfered Diamond Horizon */}
          <path
            d="M16 4.5L22.5 11V21L16 27.5L9.5 21V11L16 4.5Z"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
          />

          {/* Live Payment Pulse Trace */}
          <motion.path
            d="M3 17H9.5L12.5 9.5L16.5 23L19.5 14L21.5 17H29"
            stroke="#2DD4BF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.2, opacity: 0.6 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            variants={{
              hover: {
                stroke: '#5EEAD4',
                transition: { duration: 0.2 }
              }
            }}
          />

          {/* Subtle Peak Beacon */}
          <motion.circle
            cx="12.5"
            cy="9.5"
            r="1.75"
            fill="#5EEAD4"
            animate={{ scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-bold text-[15px] tracking-[-0.02em] text-primary-ink">
              Pay<span className="text-teal-500 dark:text-teal-400">Pulse</span>
            </span>
            <span className="text-[9px] font-mono font-medium uppercase tracking-widest px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-300 border border-teal-500/20">
              OS
            </span>
          </div>
          {showSubline && (
            <span className="text-[10px] font-mono tracking-[0.06em] text-muted-ink mt-1">
              TREASURY &amp; LEDGER
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
