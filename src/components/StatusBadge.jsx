import { CheckCircle2, Clock, Lock, Sparkles, XCircle } from 'lucide-react';

const STYLES = {
  Booked:
    'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/12 dark:text-sky-300 dark:border-sky-500/30',
  Completed:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-300 dark:border-emerald-500/30',
  Cancelled:
    'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/12 dark:text-rose-300 dark:border-rose-500/30',
  Open:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-300 dark:border-emerald-500/30',
  Taken:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-500/30',
  Past:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
  'Your offer':
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-300 dark:border-emerald-500/30',
  'Fully Booked':
    'bg-slate-100 text-slate-700 border-slate-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
};

const ICONS = {
  Booked: Clock,
  Completed: CheckCircle2,
  Cancelled: XCircle,
  Open: Sparkles,
  Taken: Lock,
  Past: Clock,
  'Your offer': Sparkles,
  'Fully Booked': Lock,
};

export function StatusBadge({ label }) {
  const style =
    STYLES[label] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700';
  const Icon = ICONS[label];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
