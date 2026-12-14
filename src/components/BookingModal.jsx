import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CalendarPlus, CheckCircle2, Clock, Coins, ShieldCheck, Star, User, X } from 'lucide-react';
import { downloadSessionIcs } from '../logic/calendar.js';
import { validateBooking } from '../logic/rules.js';
import {
  formatDateTime,
  formatRelativeTime,
  getMemberById,
  getOfferRating,
  getOfferSlots,
  getSlotState,
} from '../logic/selectors.js';
import { StatusBadge } from './StatusBadge.jsx';

export function BookingModal({
  offer,
  state,
  currentMemberId,
  balance,
  now,
  onConfirmBook,
  onClose,
  onGoToSessions,
}) {
  const slots = offer ? getOfferSlots(state, offer.id) : [];
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const firstOpen = slots.find((s) => getSlotState(state, s, now) === 'Open');
    return firstOpen ? firstOpen.id : slots[0]?.id || null;
  });
  const [feedback, setFeedback] = useState(null);
  const [confirmedSession, setConfirmedSession] = useState(null);
  const submittingRef = useRef(false);

  if (!offer) return null;

  const mentor = getMemberById(state, offer.mentorId);
  const rating = getOfferRating(state, offer);
  const isOwnOffer = offer.mentorId === currentMemberId;
  const balanceAfter = balance - offer.cost;

  const preflight = selectedSlotId
    ? validateBooking(
        state,
        { learnerId: currentMemberId, offerId: offer.id, slotId: selectedSlotId },
        now
      )
    : null;

  const handleBookClick = () => {
    if (submittingRef.current) return;
    if (!selectedSlotId) {
      setFeedback({ ok: false, message: 'Please select a time slot first.' });
      return;
    }
    submittingRef.current = true;
    const result = onConfirmBook(offer.id, selectedSlotId);
    submittingRef.current = false;

    if (result.ok) {
      setConfirmedSession(result.session);
      setFeedback({ ok: true, message: result.message });
    } else {
      setFeedback({ ok: false, message: result.message });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/25 px-2 py-0.5 rounded-md">
                {offer.category}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                {offer.level}
              </span>
              {isOwnOffer && <StatusBadge label="Your offer" />}
            </div>
            <h2
              id="booking-modal-title"
              className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              {offer.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <User className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                {mentor?.name}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
                {offer.durationMin} min
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                {rating.average !== null
                  ? `${rating.display} (${rating.count})`
                  : 'No ratings yet'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking panel"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Credit summary */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3 text-center">
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Session cost</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
              {offer.cost} cr
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Current balance</p>
            <p className="mt-0.5 text-base font-bold text-amber-700 dark:text-amber-300">
              {balance} cr
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">After booking</p>
            <p
              className={`mt-0.5 text-base font-bold ${
                balanceAfter < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {balanceAfter} cr
            </p>
          </div>
        </div>

        {/* Slot list */}
        {!confirmedSession && (
          <div className="mt-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Pick a time that works for both of you
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Times are shown in your local timezone.
            </p>

            <div className="mt-3 space-y-2">
              {slots.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-zinc-400 py-4 text-center border border-dashed border-slate-300 dark:border-zinc-700 rounded-xl">
                  No time slots available for this offer.
                </p>
              ) : (
                slots.map((slot) => {
                  const slotState = getSlotState(state, slot, now);
                  const isSelected = selectedSlotId === slot.id;
                  return (
                    <label
                      key={slot.id}
                      className={`min-h-[44px] flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10 ring-1 ring-emerald-500'
                          : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/70 hover:bg-slate-50 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="booking-slot"
                          value={slot.id}
                          checked={isSelected}
                          onChange={() => {
                            setSelectedSlotId(slot.id);
                            setFeedback(null);
                          }}
                          className="h-4 w-4 accent-emerald-600 dark:accent-emerald-400"
                        />
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-slate-900 dark:text-zinc-100 truncate">
                            {formatDateTime(slot.startAt)}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-zinc-400">
                            {formatRelativeTime(slot.startAt, now)}
                          </span>
                        </div>
                      </div>
                      <StatusBadge label={slotState} />
                    </label>
                  );
                })
              )}
            </div>

            {/* Live Pre-flight Check Preview (only when no Confirm feedback shown yet) */}
            {!feedback && preflight && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                  preflight.ok
                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300'
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {preflight.ok
                    ? 'Pre-check passed: slot is open, clash-free, and within your credit balance.'
                    : `Note: ${preflight.message}`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Inline feedback */}
        {feedback && (
          <div
            role="alert"
            className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
              feedback.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-500/40 text-emerald-950 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-500/40 text-rose-900 dark:text-rose-100'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1">
              <p className="font-semibold">{feedback.message}</p>
              {confirmedSession && (
                <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">
                  Booking ID:{' '}
                  <span className="font-mono font-bold">
                    {confirmedSession.id}
                  </span>{' '}
                  · {formatDateTime(confirmedSession.startAt)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          {confirmedSession ? (
            <>
              <button
                type="button"
                onClick={() =>
                  downloadSessionIcs({
                    session: confirmedSession,
                    offerTitle: offer.title,
                    mentorName: mentor?.name,
                  })
                }
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                <CalendarPlus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Add to Calendar</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                Back to Marketplace
              </button>
              <button
                type="button"
                onClick={onGoToSessions}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
              >
                View in My Sessions
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBookClick}
                disabled={slots.length === 0}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.25)]"
              >
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span>Confirm Booking ({offer.cost} cr)</span>
              </button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
