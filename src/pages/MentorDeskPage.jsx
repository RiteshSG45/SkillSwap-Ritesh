import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Coins, Plus, Trash2, User } from 'lucide-react';
import { CATEGORIES, DURATIONS, LEVELS, SLOT_HORIZON_DAYS } from '../data/constants.js';
import {
  formatDateTime,
  formatRelativeTime,
  getOfferOpenSlots,
  getOfferTakenSlotsCount,
} from '../logic/selectors.js';
import { StatusBadge } from '../components/StatusBadge.jsx';

const HOUR_MS = 60 * 60 * 1000;

function toLocalInputValue(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function MentorDeskPage({
  state,
  currentMemberId,
  now,
  onCreateOffer,
  onCompleteSession,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [durationMin, setDurationMin] = useState('60');
  const [cost, setCost] = useState('2');
  const [slotInput, setSlotInput] = useState(() =>
    toLocalInputValue(now + 4 * HOUR_MS)
  );
  const [slotStarts, setSlotStarts] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [bookingFilter, setBookingFilter] = useState('all');
  const completingRef = useRef(false);

  const offerMap = useMemo(
    () => Object.fromEntries(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );
  const memberMap = useMemo(
    () => Object.fromEntries(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === currentMemberId),
    [state.offers, currentMemberId]
  );

  const mentorBookings = useMemo(() => {
    return state.sessions
      .filter((s) => s.mentorId === currentMemberId)
      .sort((a, b) => a.startAt - b.startAt);
  }, [state.sessions, currentMemberId]);

  const filteredMentorBookings = useMemo(() => {
    return mentorBookings.filter((s) => {
      if (bookingFilter === 'all') return true;
      if (bookingFilter === 'ready') return s.status === 'Booked' && now > s.startAt;
      if (bookingFilter === 'upcoming') return s.status === 'Booked' && now <= s.startAt;
      if (bookingFilter === 'completed') return s.status === 'Completed';
      if (bookingFilter === 'cancelled') return s.status === 'Cancelled';
      return true;
    });
  }, [mentorBookings, bookingFilter, now]);

  const mentorStats = useMemo(() => {
    const openSlotsTotal = myOffers.reduce(
      (sum, o) => sum + getOfferOpenSlots(state, o.id, now).length,
      0
    );
    const completedList = mentorBookings.filter((s) => s.status === 'Completed');
    const earnedTotal = completedList.reduce((sum, s) => sum + s.cost, 0);
    const readyCount = mentorBookings.filter(
      (s) => s.status === 'Booked' && now > s.startAt
    ).length;
    return {
      offerCount: myOffers.length,
      openSlotsTotal,
      completedCount: completedList.length,
      earnedTotal,
      readyCount,
    };
  }, [myOffers, mentorBookings, state, now]);

  const addSlotTimestamp = (ts) => {
    if (!Number.isFinite(ts)) {
      setFieldErrors((prev) => ({
        ...prev,
        slots: 'Enter a valid date and time.',
      }));
      return;
    }
    setSlotStarts((prev) => [...prev, ts].sort((a, b) => a - b));
    setFieldErrors((prev) => ({ ...prev, slots: undefined }));
  };

  const handleAddSlot = () => {
    if (!slotInput) {
      setFieldErrors((prev) => ({
        ...prev,
        slots: 'Choose a date and time before adding a slot.',
      }));
      return;
    }
    addSlotTimestamp(new Date(slotInput).getTime());
  };

  const handlePresetSlot = (offsetHours, fixedHour = null) => {
    let target = now + offsetHours * HOUR_MS;
    if (fixedHour !== null) {
      const d = new Date(target);
      d.setHours(fixedHour, 0, 0, 0);
      target = d.getTime();
    }
    setSlotInput(toLocalInputValue(target));
    addSlotTimestamp(target);
  };

  const handleRemoveSlot = (index) => {
    setSlotStarts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = onCreateOffer({
      title,
      category,
      level,
      durationMin: Number(durationMin),
      cost: Number(cost),
      slotStarts,
    });

    if (!result.ok) {
      setFieldErrors(result.fieldErrors || {});
      return;
    }

    setTitle('');
    setCategory('');
    setLevel('');
    setDurationMin('60');
    setCost('2');
    setSlotStarts([]);
    setFieldErrors({});
  };

  const handleCompleteClick = (sessionId) => {
    if (completingRef.current) return;
    completingRef.current = true;
    onCompleteSession(sessionId);
    completingRef.current = false;
  };

  return (
    <div className="space-y-8">
      {/* Mentor Analytics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            My Offers
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {mentorStats.offerCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Open Teaching Slots
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {mentorStats.openSlotsTotal}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Sessions Taught
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {mentorStats.completedCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Credits Earned
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-300">
            +{mentorStats.earnedTotal} cr
          </p>
        </div>
      </section>

      {/* Create Offer Form */}
      <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm">
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">Mentor Desk</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Share a skill you enjoy teaching, pick open times, and mark started sessions complete to earn credits.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Title */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="offer-title"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Skill Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="offer-title"
                type="text"
                maxLength={85}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) {
                    setFieldErrors((p) => ({ ...p, title: undefined }));
                  }
                }}
                placeholder="e.g. React State Management Workshop"
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="offer-category"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (fieldErrors.category) {
                    setFieldErrors((p) => ({ ...p, category: undefined }));
                  }
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="">Select category...</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            {/* Level */}
            <div>
              <label
                htmlFor="offer-level"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Level <span className="text-rose-500">*</span>
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  if (fieldErrors.level) {
                    setFieldErrors((p) => ({ ...p, level: undefined }));
                  }
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="">Select level...</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              {fieldErrors.level && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.level}
                </p>
              )}
            </div>

            {/* Duration */}
            <div>
              <label
                htmlFor="offer-duration"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Duration <span className="text-rose-500">*</span>
              </label>
              <select
                id="offer-duration"
                value={durationMin}
                onChange={(e) => {
                  setDurationMin(e.target.value);
                  if (fieldErrors.durationMin) {
                    setFieldErrors((p) => ({ ...p, durationMin: undefined }));
                  }
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={String(d)}>
                    {d} minutes
                  </option>
                ))}
              </select>
              {fieldErrors.durationMin && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.durationMin}
                </p>
              )}
            </div>

            {/* Credit cost */}
            <div>
              <label
                htmlFor="offer-cost"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Credit Cost (1–5) <span className="text-rose-500">*</span>
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                step={1}
                value={cost}
                onChange={(e) => {
                  setCost(e.target.value);
                  if (fieldErrors.cost) {
                    setFieldErrors((p) => ({ ...p, cost: undefined }));
                  }
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
              {fieldErrors.cost && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.cost}
                </p>
              )}
            </div>

            {/* Time Slots Builder */}
            <div className="sm:col-span-2">
              <label
                htmlFor="offer-slot-input"
                className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1"
              >
                Time Slots (future, within {SLOT_HORIZON_DAYS} days){' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="offer-slot-input"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/12 px-4 py-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add slot</span>
                </button>
              </div>

              {/* Quick Slot Presets */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Quick add:
                </span>
                {[
                  { label: '+3h', offset: 3, hour: null },
                  { label: 'Tomorrow 10 AM', offset: 24, hour: 10 },
                  { label: 'Tomorrow 4 PM', offset: 24, hour: 16 },
                  { label: '+3 days', offset: 72, hour: null },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePresetSlot(preset.offset, preset.hour)}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-300 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>

              {fieldErrors.slots && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert">
                  {fieldErrors.slots}
                </p>
              )}

              {slotStarts.length > 0 && (
                <ul className="mt-3 space-y-2">
                  <AnimatePresence>
                    {slotStarts.map((ts, idx) => (
                      <motion.li
                        key={`${ts}-${idx}`}
                        initial={{ opacity: 0, height: 0, y: -6 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-sm overflow-hidden"
                      >
                        <span className="font-medium text-slate-800 dark:text-zinc-100">
                          {formatDateTime(ts)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(idx)}
                          className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-sm transition-colors"
            >
              Publish Offer
            </button>
          </div>
        </form>
      </section>

      {/* My Offers List */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          My Offers ({myOffers.length})
        </h2>
        {myOffers.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              You haven't created an offer yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myOffers.map((offer, idx) => {
              const openCount = getOfferOpenSlots(state, offer.id, now).length;
              const takenCount = getOfferTakenSlotsCount(state, offer.id);
              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.25) }}
                  whileHover={{ y: -3, transition: { duration: 0.16 } }}
                  className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 shadow-sm space-y-2 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                      {offer.category}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                      {offer.level} · {offer.durationMin} min · {offer.cost} cr
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{offer.title}</h3>
                  <div className="flex items-center gap-4 text-xs font-semibold pt-1">
                    <span className="text-emerald-700 dark:text-emerald-400">{openCount} open</span>
                    <span className="text-amber-700 dark:text-amber-300">{takenCount} taken</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bookings on Mentor's Offers */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Bookings on My Offers ({mentorBookings.length})
          </h2>

          {mentorBookings.length > 0 && (
            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'ready', label: `Ready (${mentorStats.readyCount})` },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'completed', label: 'Completed' },
                { id: 'cancelled', label: 'Cancelled' },
              ].map((f) => {
                const active = bookingFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBookingFilter(f.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {mentorBookings.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No bookings on your offers yet.
            </p>
          </div>
        ) : filteredMentorBookings.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-8 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No bookings in this filter.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMentorBookings.map((session, idx) => {
              const offer = offerMap[session.offerId];
              const learner = memberMap[session.learnerId];
              const canShowComplete = session.status === 'Booked';
              const isStarted = now > session.startAt;

              return (
                <motion.article
                  key={session.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.25) }}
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
                            isStarted
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-zinc-400'
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {isStarted
                            ? `Ready to complete (started ${formatRelativeTime(session.startAt, now)})`
                            : `Starts ${formatRelativeTime(session.startAt, now)}`}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {offer?.title || 'Skill session'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                        Learner: {learner?.name || 'Unknown'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                        {formatDateTime(session.startAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                        <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                        {session.cost} cr
                      </span>
                    </div>
                  </div>

                  {canShowComplete && (
                    <button
                      type="button"
                      onClick={() => handleCompleteClick(session.id)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-sm shrink-0 transition-colors"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Mark completed</span>
                    </button>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
