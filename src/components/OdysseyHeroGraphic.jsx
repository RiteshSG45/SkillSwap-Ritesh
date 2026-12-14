import { motion } from 'framer-motion';
import { BookOpen, Code2, Globe, HeartHandshake, Layers, Music, ShieldCheck, Sparkles } from 'lucide-react';

const ORBIT_NODES = [
  { label: 'Programming', icon: Code2, angle: 0 },
  { label: 'Design', icon: Layers, angle: 72 },
  { label: 'Music', icon: Music, angle: 144 },
  { label: 'Languages', icon: Globe, angle: 216 },
  { label: 'Academics', icon: BookOpen, angle: 288 },
];

export function OdysseyHeroGraphic({ integrity, openSlotCount }) {
  return (
    <div
      aria-label="Animated SkillSwap peer exchange circle"
      className="relative mx-auto w-full max-w-[460px] aspect-square flex items-center justify-center select-none"
    >
      {/* Subtle restrained ambient glow */}
      <motion.div
        animate={{ scale: [1, 1.07, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-12 rounded-full bg-emerald-500/15 dark:bg-emerald-500/18 blur-3xl"
      />

      {/* Outer dashed ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 58, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-5 rounded-full border border-dashed border-slate-300 dark:border-zinc-700"
      />

      {/* Middle subtle emerald ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-14 rounded-full border border-emerald-500/25 dark:border-emerald-400/25"
      >
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
      </motion.div>

      {/* SVG Animated Ring */}
      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        <motion.circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke="rgba(16, 185, 129, 0.35)"
          strokeWidth="1.25"
          strokeDasharray="6 8"
          animate={{ strokeDashoffset: [0, -56] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* 5 Skill Category Nodes */}
      {ORBIT_NODES.map((node, index) => {
        const Icon = node.icon;
        const rad = (node.angle * Math.PI) / 180;
        const radiusPct = 39;
        const leftPct = 50 + radiusPct * Math.cos(rad);
        const topPct = 50 + radiusPct * Math.sin(rad);

        return (
          <motion.div
            key={node.label}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, index % 2 === 0 ? -5 : 5, 0],
            }}
            transition={{
              opacity: { duration: 0.45, delay: 0.08 * index },
              scale: { duration: 0.45, delay: 0.08 * index },
              y: { duration: 3.6 + index * 0.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 px-2.5 py-1.5 backdrop-blur-md shadow-md text-slate-700 dark:text-zinc-200"
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">
              {node.label}
            </span>
          </motion.div>
        );
      })}

      {/* Central Peer Exchange Hub */}
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 flex flex-col items-center justify-center rounded-full h-40 w-40 sm:h-44 sm:w-44 border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-[0_18px_45px_rgba(15,23,42,0.08),0_0_32px_rgba(16,185,129,0.12)] dark:shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_32px_rgba(16,185,129,0.14)] text-center p-4"
      >
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white shadow-[0_0_18px_rgba(16,185,129,0.35)]"
        >
          <HeartHandshake className="h-5 w-5" aria-hidden="true" />
        </motion.div>
        <span className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          Peer Time Ledger
        </span>
        <span className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
          1 hr = 1 hr
        </span>
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-zinc-300">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {integrity.totalBalances + integrity.heldCredits + integrity.forfeitedCredits}/{integrity.expected} cr balanced
        </span>
      </motion.div>

      {/* Floating Callouts */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:flex absolute -left-2 bottom-12 items-center gap-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">Sessions Ready</p>
          <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">{openSlotCount} open slots</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:flex absolute -right-2 top-12 items-center gap-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md"
      >
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
        <div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">Fair Cancellation</p>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-zinc-100">100% &ge;2h · 50% &lt;2h</p>
        </div>
      </motion.div>
    </div>
  );
}
