export function PageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading view"
      className="space-y-4 animate-pulse"
    >
      <div className="h-28 rounded-2xl bg-slate-200/80 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-44 rounded-2xl bg-slate-200/70 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
        <div className="h-44 rounded-2xl bg-slate-200/70 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
        <div className="h-44 rounded-2xl bg-slate-200/70 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
      </div>
    </div>
  );
}
