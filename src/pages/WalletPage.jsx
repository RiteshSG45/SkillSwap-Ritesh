import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Coins, Download, Search, ShieldCheck, X } from 'lucide-react';
import { STARTING_CREDITS } from '../data/constants.js';
import {
  formatDateTime,
  getActiveBookingCount,
  getMemberById,
  getMemberLedger,
  getMemberWalletStats,
  getSystemIntegrity,
} from '../logic/selectors.js';

const TYPE_LABELS = {
  booking: {
    label: 'Booking',
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/12 dark:text-rose-300 dark:border-rose-500/30',
  },
  refund: {
    label: 'Refund',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-500/30',
  },
  earning: {
    label: 'Earning',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-300 dark:border-emerald-500/30',
  },
};

const TYPE_FILTERS = ['all', 'booking', 'refund', 'earning'];

export function WalletPage({ state, currentMemberId }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const member = getMemberById(state, currentMemberId);
  const stats = getMemberWalletStats(state, currentMemberId);
  const activeCount = getActiveBookingCount(state, currentMemberId);
  const ledger = getMemberLedger(state, currentMemberId);
  const integrity = getSystemIntegrity(state);

  const filteredLedger = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ledger.filter((entry) => {
      if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
      if (q) {
        const hitTitle = entry.skillTitle.toLowerCase().includes(q);
        const hitId = entry.sessionId.toLowerCase().includes(q);
        if (!hitTitle && !hitId) return false;
      }
      return true;
    });
  }, [ledger, typeFilter, search]);

  const exportCsv = () => {
    const header = ['Date', 'Type', 'Amount', 'Booking ID', 'Skill', 'Running Balance'];
    const rows = ledger.map((item) => [
      new Date(item.at).toISOString(),
      item.type,
      item.amount > 0 ? `+${item.amount}` : String(item.amount),
      item.sessionId,
      `"${(item.skillTitle || '').replaceAll('"', '""')}"`,
      String(item.runningBalance),
    ]);
    rows.push(['Opening balance', 'opening', '+10', '-', 'Starting credits', '10']);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-ledger-${currentMemberId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Balance Summary & Breakdown */}
      <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {member?.name}’s Credit Wallet
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {stats.balance}
              </span>
              <span className="text-base font-semibold text-slate-600 dark:text-zinc-400">
                credits available
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                Calculated directly from your ledger ({STARTING_CREDITS} opening credits + sum of entries).
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 px-4 py-2.5 text-center">
              <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">Active bookings</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{activeCount} / 3</p>
            </div>
            {ledger.length > 0 && (
              <button
                type="button"
                onClick={exportCsv}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:border-emerald-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Breakdown Mini-Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Held in Bookings
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-white">
              {stats.heldCredits} cr
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Earned Teaching
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
              +{stats.totalEarned} cr
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Total Booked
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-rose-600 dark:text-rose-400">
              -{stats.totalSpent} cr
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Total Refunded
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold text-amber-700 dark:text-amber-300">
              +{stats.totalRefunded} cr
            </p>
          </div>
        </div>
      </section>

      {/* Ledger History */}
      <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-500 dark:text-amber-400" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Transaction Ledger
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              (Newest first)
            </span>
          </div>

          {ledger.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-1">
                {TYPE_FILTERS.map((t) => {
                  const active = typeFilter === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                        active
                          ? 'bg-emerald-600 dark:bg-emerald-500 text-white'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter ID or skill..."
                  aria-label="Filter ledger by booking ID or skill"
                  className="min-h-[38px] w-44 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 pl-8 pr-7 py-1 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear ledger filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {ledger.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">No transactions yet.</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Opening balance: {STARTING_CREDITS} credits
            </p>
          </div>
        ) : filteredLedger.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No matching ledger entries.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <th className="py-3 px-5">Date &amp; Time</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Session</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-5 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 text-sm">
                  {filteredLedger.map((entry, idx) => {
                    const meta = TYPE_LABELS[entry.type] || {
                      label: entry.type,
                      badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700',
                    };
                    const sign = entry.amount > 0 ? '+' : '';
                    return (
                      <motion.tr
                        key={entry.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
                        className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">
                          {formatDateTime(entry.at)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {entry.skillTitle}
                          </span>{' '}
                          <span className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                            ({entry.sessionId})
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-semibold whitespace-nowrap ${
                            entry.amount > 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : entry.amount < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-zinc-400'
                          }`}
                        >
                          {sign}
                          {entry.amount}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {entry.runningBalance}
                        </td>
                      </motion.tr>
                    );
                  })}
                  <tr className="bg-slate-50 dark:bg-zinc-950/70 text-slate-700 dark:text-zinc-200 font-medium">
                    <td className="py-3.5 px-5" colSpan={3}>
                      Opening balance
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      +{STARTING_CREDITS}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {STARTING_CREDITS}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-zinc-800">
              {filteredLedger.map((entry, idx) => {
                const meta = TYPE_LABELS[entry.type] || {
                  label: entry.type,
                  badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700',
                };
                const sign = entry.amount > 0 ? '+' : '';
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
                    className="p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
                      >
                        {entry.amount >= 0 ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {meta.label}
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          entry.amount > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : entry.amount < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        {sign}
                        {entry.amount} cr
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {entry.skillTitle}{' '}
                      <span className="font-mono text-xs font-normal text-slate-500 dark:text-zinc-400">
                        ({entry.sessionId})
                      </span>
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                      <span>{formatDateTime(entry.at)}</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                        Balance: {entry.runningBalance}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
              <div className="p-4 bg-slate-50 dark:bg-zinc-950 flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-zinc-200">
                <span>Opening balance</span>
                <span className="font-mono text-slate-900 dark:text-white">{STARTING_CREDITS} cr</span>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Platform Conservation Bar */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          Platform Conservation Check: {integrity.totalBalances} (balances) + {integrity.heldCredits} (held) + {integrity.forfeitedCredits} (forfeited) = {integrity.expected} cr
        </span>
        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
          {integrity.valid ? 'VERIFIED' : 'MISMATCH'}
        </span>
      </div>
    </div>
  );
}
