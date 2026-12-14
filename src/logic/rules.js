import {
  CATEGORIES,
  DURATIONS,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  MAX_COST,
  MIN_COST,
  RATING_MAX,
  RATING_MIN,
  REFUND_WINDOW_MS,
  SLOT_HORIZON_MS,
} from '../data/constants.js';
import {
  formatDateTime,
  getActiveBookingCount,
  getMemberBalance,
} from './selectors.js';

const MIN_MS = 60 * 1000;

function generateBookingId(existingSessions) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const existingIds = new Set(existingSessions.map((s) => s.id));
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const id = `SS-${code}`;
    if (!existingIds.has(id)) return id;
  }
  return `SS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/**
 * Checks whether two intervals [startA, endA) and [startB, endB) overlap.
 * Back-to-back (endA === startB or endB === startA) returns false (allowed).
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

/**
 * Validates a booking in the exact order specified in Section 4.3:
 * 1. Own offer
 * 2. Offer or slot does not exist
 * 3. Slot already taken
 * 4. Slot in the past
 * 5. Learner already has 3 active bookings
 * 6. Learner has overlapping session (Booked or Completed)
 * 7. Learner does not have enough credits
 */
export function validateBooking(state, { learnerId, offerId, slotId }, now = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (offer && offer.mentorId === learnerId) {
    return { ok: false, message: "You can't book your own offer." };
  }

  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId);
  if (!offer || !slot) {
    return { ok: false, message: 'Slot unavailable: offer or slot does not exist.' };
  }

  const isTaken = state.sessions.some(
    (s) =>
      s.slotId === slot.id &&
      (s.status === 'Booked' || s.status === 'Completed')
  );
  if (isTaken) {
    return { ok: false, message: 'Slot unavailable: someone has already booked it.' };
  }

  if (slot.startAt <= now) {
    return { ok: false, message: 'Slot unavailable: this time is in the past.' };
  }

  const activeCount = getActiveBookingCount(state, learnerId);
  if (activeCount >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      message: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings.`,
    };
  }

  const newStart = slot.startAt;
  const newEnd = slot.startAt + offer.durationMin * MIN_MS;
  const overlappingSession = state.sessions.find((s) => {
    if (s.learnerId !== learnerId) return false;
    if (s.status !== 'Booked' && s.status !== 'Completed') return false;
    const existingStart = s.startAt;
    const existingEnd = s.startAt + s.durationMin * MIN_MS;
    return intervalsOverlap(newStart, newEnd, existingStart, existingEnd);
  });

  if (overlappingSession) {
    const clashOffer = state.offers.find((o) => o.id === overlappingSession.offerId);
    const skillName = clashOffer ? clashOffer.title : 'another skill';
    return {
      ok: false,
      message: `Time clash: this overlaps your session ${overlappingSession.id} (${skillName}).`,
    };
  }

  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.cost) {
    return {
      ok: false,
      message: `Not enough credits: this costs ${offer.cost}, you have ${balance}.`,
    };
  }

  return { ok: true, offer, slot };
}

export function bookSlot(state, { learnerId, offerId, slotId }, now = Date.now()) {
  const check = validateBooking(state, { learnerId, offerId, slotId }, now);
  if (!check.ok) {
    return { ok: false, message: check.message };
  }

  const { offer, slot } = check;
  const bookingId = generateBookingId(state.sessions);

  const newSession = {
    id: bookingId,
    slotId: slot.id,
    offerId: offer.id,
    learnerId,
    mentorId: offer.mentorId,
    startAt: slot.startAt,
    durationMin: offer.durationMin,
    cost: offer.cost,
    status: 'Booked',
    createdAt: now,
    cancelledAt: null,
    refundAmount: null,
    forfeitedAmount: null,
    completedAt: null,
    rating: null,
  };

  const newLedgerEntry = {
    id: generateId('L-B'),
    memberId: learnerId,
    sessionId: bookingId,
    type: 'booking',
    amount: -offer.cost,
    at: now,
  };

  const newState = {
    ...state,
    sessions: [...state.sessions, newSession],
    ledger: [...state.ledger, newLedgerEntry],
  };

  return {
    ok: true,
    newState,
    session: newSession,
    message: `Booked! Booking ID ${bookingId}. ${offer.cost} credits deducted.`,
  };
}

export function calculateRefund(cost, startAt, now = Date.now()) {
  const timeLeft = startAt - now;
  if (timeLeft >= REFUND_WINDOW_MS) {
    return { isFull: true, refundAmount: cost, forfeitedAmount: 0 };
  }
  const refundAmount = Math.floor(cost * 0.5);
  return {
    isFull: false,
    refundAmount,
    forfeitedAmount: cost - refundAmount,
  };
}

export function cancelSession(state, { memberId, sessionId }, now = Date.now()) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session || session.learnerId !== memberId) {
    return { ok: false, message: 'Session not found.' };
  }

  if (session.status !== 'Booked') {
    return { ok: false, message: 'Only Booked sessions can be cancelled.' };
  }

  if (now >= session.startAt) {
    return { ok: false, message: "This session has started and can't be cancelled." };
  }

  const { isFull, refundAmount, forfeitedAmount } = calculateRefund(
    session.cost,
    session.startAt,
    now
  );

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId
      ? {
          ...s,
          status: 'Cancelled',
          cancelledAt: now,
          refundAmount,
          forfeitedAmount,
        }
      : s
  );

  const refundLedgerEntry = {
    id: generateId('L-R'),
    memberId,
    sessionId,
    type: 'refund',
    amount: refundAmount,
    at: now,
  };

  const newState = {
    ...state,
    sessions: updatedSessions,
    ledger: [...state.ledger, refundLedgerEntry],
  };

  const message = isFull
    ? `Cancelled. Full refund of ${refundAmount} credits. Slot reopened.`
    : `Late cancellation: refunded ${refundAmount} of ${session.cost} credits (50%, rounded down). Slot reopened.`;

  return { ok: true, newState, message };
}

export function completeSession(state, { mentorId, sessionId }, now = Date.now()) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session || session.mentorId !== mentorId) {
    return { ok: false, message: 'Session not found.' };
  }

  if (session.status === 'Cancelled') {
    return { ok: false, message: "A cancelled session can't be marked completed." };
  }

  if (session.status === 'Completed') {
    return { ok: false, message: 'This session is already completed.' };
  }

  if (now <= session.startAt) {
    return {
      ok: false,
      message: `You can mark this completed only after it starts (${formatDateTime(session.startAt)}).`,
    };
  }

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId
      ? { ...s, status: 'Completed', completedAt: now }
      : s
  );

  const earningEntry = {
    id: generateId('L-E'),
    memberId: mentorId,
    sessionId,
    type: 'earning',
    amount: session.cost,
    at: now,
  };

  const newState = {
    ...state,
    sessions: updatedSessions,
    ledger: [...state.ledger, earningEntry],
  };

  return {
    ok: true,
    newState,
    message: `Session completed. ${session.cost} credits added to your wallet.`,
  };
}

export function rateSession(state, { learnerId, sessionId, rating }, now = Date.now()) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session || session.learnerId !== learnerId) {
    return { ok: false, message: 'Session not found.' };
  }

  if (session.status !== 'Completed') {
    return { ok: false, message: 'You can rate only after the session is completed.' };
  }

  if (session.rating !== null && session.rating !== undefined) {
    return { ok: false, message: "You've already rated this session." };
  }

  const numericRating = Number(rating);
  if (
    !Number.isInteger(numericRating) ||
    numericRating < RATING_MIN ||
    numericRating > RATING_MAX
  ) {
    return { ok: false, message: 'Choose a rating from 1 to 5.' };
  }

  const updatedSessions = state.sessions.map((s) =>
    s.id === sessionId ? { ...s, rating: numericRating, ratedAt: now } : s
  );

  return {
    ok: true,
    newState: { ...state, sessions: updatedSessions },
    message: 'Thanks! Your rating was saved.',
  };
}

export function createOffer(
  state,
  { mentorId, title, category, level, durationMin, cost, slotStarts },
  now = Date.now()
) {
  const fieldErrors = {};
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) {
    fieldErrors.title = 'Title is required.';
  } else if (trimmedTitle.length > 80) {
    fieldErrors.title = 'Title must be 80 characters or fewer.';
  }

  if (!CATEGORIES.includes(category)) {
    fieldErrors.category = 'Choose a category.';
  }

  if (!LEVELS.includes(level)) {
    fieldErrors.level = 'Choose a level.';
  }

  const parsedDuration = Number(durationMin);
  if (!DURATIONS.includes(parsedDuration)) {
    fieldErrors.durationMin = 'Duration must be 30 or 60 minutes.';
  }

  const parsedCost = Number(cost);
  if (
    !Number.isInteger(parsedCost) ||
    parsedCost < MIN_COST ||
    parsedCost > MAX_COST
  ) {
    fieldErrors.cost = 'Credit cost must be a whole number from 1 to 5.';
  }

  const validSlotTimestamps = Array.isArray(slotStarts)
    ? slotStarts.filter((ts) => typeof ts === 'number' && Number.isFinite(ts))
    : [];

  if (!Array.isArray(slotStarts) || slotStarts.length === 0) {
    fieldErrors.slots = 'Add at least one time slot.';
  } else if (validSlotTimestamps.length !== slotStarts.length) {
    fieldErrors.slots = 'Slots must be in the future and within the next 7 days.';
  } else {
    const outOfRange = validSlotTimestamps.some(
      (ts) => ts <= now || ts > now + SLOT_HORIZON_MS
    );
    if (outOfRange) {
      fieldErrors.slots = 'Slots must be in the future and within the next 7 days.';
    } else if (DURATIONS.includes(parsedDuration)) {
      // Check overlap with all existing slots of this mentor + among new slots
      const mentorOffers = state.offers.filter((o) => o.mentorId === mentorId);
      const mentorOfferMap = Object.fromEntries(
        mentorOffers.map((o) => [o.id, o])
      );
      const existingMentorSlots = state.slots
        .filter((s) => mentorOfferMap[s.offerId])
        .map((s) => ({
          start: s.startAt,
          end: s.startAt + mentorOfferMap[s.offerId].durationMin * MIN_MS,
        }));

      let hasOverlap = false;
      for (let i = 0; i < validSlotTimestamps.length; i++) {
        const startA = validSlotTimestamps[i];
        const endA = startA + parsedDuration * MIN_MS;

        if (
          existingMentorSlots.some((ex) =>
            intervalsOverlap(startA, endA, ex.start, ex.end)
          )
        ) {
          hasOverlap = true;
          break;
        }

        for (let j = i + 1; j < validSlotTimestamps.length; j++) {
          const startB = validSlotTimestamps[j];
          const endB = startB + parsedDuration * MIN_MS;
          if (intervalsOverlap(startA, endA, startB, endB)) {
            hasOverlap = true;
            break;
          }
        }
        if (hasOverlap) break;
      }

      if (hasOverlap) {
        fieldErrors.slots = 'This slot overlaps another of your slots.';
      }
    }
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    return { ok: false, message: firstError, fieldErrors };
  }

  const offerId = `O${String(state.offers.length + 1).padStart(2, '0')}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  const newOffer = {
    id: offerId,
    mentorId,
    title: trimmedTitle,
    category,
    level,
    durationMin: parsedDuration,
    cost: parsedCost,
    seedRatingSum: 0,
    seedRatingCount: 0,
  };

  const newSlots = validSlotTimestamps.map((ts, idx) => ({
    id: `${offerId}-S${idx + 1}-${Math.random().toString(36).slice(2, 5)}`,
    offerId,
    startAt: ts,
  }));

  return {
    ok: true,
    offer: newOffer,
    newState: {
      ...state,
      offers: [newOffer, ...state.offers],
      slots: [...state.slots, ...newSlots],
    },
    message: 'Offer published.',
  };
}
