import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CalendarDays, CalendarPlus, Clock, Coins, List, Search, Star, User, X } from 'lucide-react';
import { REFUND_WINDOW_MS } from '../data/constants.js';
import { downloadSessionIcs } from '../logic/calendar.js';
import { calculateRefund } from '../logic/rules.js';
import {
  formatDateTime,
  formatRelativeTime,
} from '../logic/selectors.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

const FILTER_TABS = ['All', 'Booked', 'Completed', 'Cancelled'];
const DAY_MS = 24 * 60 * 60 * 1000;

function formatDayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatDayHeading(ts) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ts));
}

function formatTimeOnly(ts) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function MySessionsPage({
  state,
  currentMemberId,
  now,
  onCancelSession,
  onRateSession,
  onBrowseOffers,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'
  const [search, setSearch] = useState('');
  const [cancelTargetId, setCancelTargetId] = useState(null);

  const offerMap = useMemo(
    () => Object.fromEntries(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );
  const memberMap = useMemo(
    () => Object.fromEntries(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const allLearnerSessions = useMemo(
    () => state.sessions.filter((s) => s.learnerId === currentMemberId),
    [state.sessions, currentMemberId]
  );

  const tabCounts = useMemo(() => {
    const counts = { All: allLearnerSessions.length, Booked: 0, Completed: 0, Cancelled: 0 };
    for (const s of allLearnerSessions) {
      if (counts[s.status] !== undefined) counts[s.status] += 1;
    }
    return counts;
  }, [allLearnerSessions]);

  const mySessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allLearnerSessions.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (q) {
        const offer = offerMap[s.offerId];
        const hitId = s.id.toLowerCase().includes(q);
        const hitTitle = (offer?.title || '').toLowerCase().includes(q);
        if (!hitId && !hitTitle) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const aUpcoming = a.status === 'Booked' && a.startAt > now;
      const bUpcoming = b.status === 'Booked' && b.startAt > now;
      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;
      if (aUpcoming && bUpcoming) return a.startAt - b.startAt;
      return b.startAt - a.startAt;
    });
    return list;
  }, [allLearnerSessions, statusFilter, search, offerMap, now]);

  // Next 7-day calendar grouping (includes Booked sessions as learner or mentor)
  const sevenDaySchedule = useMemo(() => {
    const days = [];
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const baseMs = startOfToday.getTime();

    const upcomingSessions = state.sessions
      .filter(
        (s) =>
          s.status === 'Booked' &&
          (s.learnerId === currentMemberId || s.mentorId === currentMemberId) &&
          s.startAt >= baseMs &&
          s.startAt < baseMs + 7 * DAY_MS
      )
      .sort((a, b) => a.startAt - b.startAt);

    for (let i = 0; i < 7; i++) {
      const dayTs = baseMs + i * DAY_MS;
      const key = formatDayKey(dayTs);
      const items = upcomingSessions.filter((s) => formatDayKey(s.startAt) === key);
      days.push({
        key,
        label: i === 0 ? `Today (${formatDayHeading(dayTs)})` : i === 1 ? `Tomorrow (${formatDayHeading(dayTs)})` : formatDayHeading(dayTs),
        items,
      });
    }
    return days;
  }, [state.sessions, currentMemberId, now]);

  const cancelTarget = cancelTargetId
    ? state.sessions.find((s) => s.id === cancelTargetId)
    : null;
  const cancelOffer = cancelTarget ? offerMap[cancelTarget.offerId] : null;
  const refundPreview = cancelTarget
    ? calculateRefund(cancelTarget.cost, cancelTarget.startAt, now)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">My Sessions</h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Track your upcoming classes, inspect your 7-day schedule, cancel fairly, and rate mentors.
          </p>
        </div>

        {/* View Mode Switcher (List vs 7-Day Calendar) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>7-Day Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <section aria-label="7-Day upcoming schedule" className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sevenDaySchedule.map((day) => (
              <div
                key={day.key}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-2">
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {day.label}
                  </h2>
                  <span className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                    {day.items.length} {day.items.length === 1 ? 'session' : 'sessions'}
                  </span>
                </div>
                {day.items.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-zinc-500 py-3 text-center">
                    No booked sessions
                  </p>
                ) : (
                  <div className="space-y-2">
                    {day.items.map((session) => {
                      const offer = offerMap[session.offerId];
                      const isTeaching = session.mentorId === currentMemberId;
                      return (
                        <div
                          key={session.id}
                          className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2.5 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              {formatTimeOnly(session.startAt)} ({session.durationMin}m)
                            </span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                isTeaching
                                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                  : 'bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300'
                              }`}
                            >
                              {isTeaching ? 'Teaching' : 'Learning'}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {offer?.title}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
                            {session.id} · {session.cost} cr
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* Filter Tabs + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter sessions by status"
              className="flex flex-wrap gap-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 rounded-xl"
            >
              {FILTER_TABS.map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {tab} ({tabCounts[tab]})
                  </button>
                );
              })}
            </div>

            {allLearnerSessions.length > 0 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ID or skill..."
                  aria-label="Search sessions by ID or skill"
                  className="min-h-[40px] w-full sm:w-52 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-8 pr-8 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear session search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {allLearnerSessions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-10 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                You haven't booked any sessions.
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Browse the Skill Marketplace to book your first peer session.
              </p>
              <button
                type="button"
                onClick={onBrowseOffers}
                className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-sm"
              >
                Browse offers
              </button>
            </div>
          ) : mySessions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching {statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}sessions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {mySessions.map((session, idx) => {
                  const offer = offerMap[session.offerId];
                  const mentor = memberMap[session.mentorId];
                  const canCancel =
                    session.status === 'Booked' && now < session.startAt;
                  const canRate =
                    session.status === 'Completed' &&
                    (session.rating === null || session.rating === undefined);
                  const timeLeft = session.startAt - now;
                  const isFullRefundWindow = timeLeft >= REFUND_WINDOW_MS;

                  return (
                    <motion.article
                      key={session.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.26, delay: Math.min(idx * 0.04, 0.25) }}
                      whileHover={{ y: -2, transition: { duration: 0.16 } }}
                      className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 sm:p-5 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-2 py-0.5 rounded-md">
                            {session.id}
                          </span>
                          <StatusBadge label={session.status} />
                          {session.status === 'Booked' && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-medium ${
                                now >= session.startAt
                                  ? 'text-slate-500 dark:text-zinc-400'
                                  : isFullRefundWindow
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {now >= session.startAt
                                ? `Started ${formatRelativeTime(session.startAt, now)}`
                                : isFullRefundWindow
                                ? `Full refund eligible (${formatRelativeTime(session.startAt, now)})`
                                : `Late cancel (<2h: 50% refund, ${formatRelativeTime(session.startAt, now)})`}
                            </span>
                          )}
                          {session.status === 'Cancelled' &&
                            typeof session.refundAmount === 'number' && (
                              <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                                Refunded {session.refundAmount} / {session.cost} cr
                                {session.forfeitedAmount > 0 &&
                                  ` (${session.forfeitedAmount} cr forfeited)`}
                              </span>
                            )}
                        </div>

                        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          {offer?.title || 'Skill session'}
                        </h2>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-zinc-300">
                          <span className="inline-flex items-center gap-1.5">
                            <User className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                            Mentor: {mentor?.name || 'Unknown'}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                            {formatDateTime(session.startAt)} ({session.durationMin} min)
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                            <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                            {session.cost} cr
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {session.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadSessionIcs({
                                session,
                                offerTitle: offer?.title,
                                mentorName: mentor?.name,
                              })
                            }
                            title="Add session to your calendar (.ics)"
                            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                          >
                            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                            <span>.ics</span>
                          </button>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => setCancelTargetId(session.id)}
                            className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/12 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors"
                          >
                            Cancel
                          </button>
                        )}

                        {canRate && (
                          <div className="flex flex-col items-start sm:items-end gap-1">
                            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                              Rate this session:
                            </span>
                            <div className="flex items-center gap-1" role="group" aria-label="Rate 1 to 5">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => onRateSession(session.id, val)}
                                  aria-label={`Rate ${val} out of 5`}
                                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm font-bold text-slate-800 dark:text-zinc-100 hover:bg-amber-50 dark:hover:bg-amber-500/15 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                                >
                                  {val}★
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {session.status === 'Completed' &&
                          typeof session.rating === 'number' && (
                            <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/30 px-3 py-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                              <Star className="h-4 w-4 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" aria-hidden="true" />
                              <span>Rated {session.rating}/5</span>
                            </div>
                          )}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Cancel confirmation modal */}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelOffer?.title || 'session'}?`}
        description={
          cancelTarget && refundPreview
            ? refundPreview.isFull
              ? `This session is at least 2 hours away. You will receive a full refund of ${refundPreview.refundAmount} credits and the slot will reopen.`
              : `This session starts in less than 2 hours (late cancellation). You will be refunded ${refundPreview.refundAmount} of ${cancelTarget.cost} credits (50%, rounded down; ${refundPreview.forfeitedAmount} cr forfeited) and the slot will reopen.`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Booking"
        destructive
        onCancel={() => setCancelTargetId(null)}
        onConfirm={() => {
          if (cancelTarget) {
            onCancelSession(cancelTarget.id);
          }
          setCancelTargetId(null);
        }}
      />
    </div>
  );
}
