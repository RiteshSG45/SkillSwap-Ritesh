import { STARTING_CREDITS } from '../data/constants.js';

export function formatDateTime(ts) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getOfferById(state, offerId) {
  return state.offers.find((o) => o.id === offerId) || null;
}

/**
 * Balance is ALWAYS calculated from the ledger, never stored separately.
 */
export function getMemberBalance(state, memberId) {
  const sum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((acc, entry) => acc + entry.amount, 0);
  return STARTING_CREDITS + sum;
}

export function getActiveBookingCount(state, memberId) {
  return state.sessions.filter(
    (s) => s.learnerId === memberId && s.status === 'Booked'
  ).length;
}

/**
 * Slot states:
 * - 'Taken' : has a Booked or Completed session
 * - 'Past'  : startAt <= now (and not Taken)
 * - 'Open'  : in the future and no Booked/Completed session
 */
export function getSlotState(state, slot, now = Date.now()) {
  const hasActiveOrDoneSession = state.sessions.some(
    (s) =>
      s.slotId === slot.id &&
      (s.status === 'Booked' || s.status === 'Completed')
  );
  if (hasActiveOrDoneSession) return 'Taken';
  if (slot.startAt <= now) return 'Past';
  return 'Open';
}

export function getOfferSlots(state, offerId) {
  return state.slots
    .filter((slot) => slot.offerId === offerId)
    .sort((a, b) => a.startAt - b.startAt);
}

export function getOfferOpenSlots(state, offerId, now = Date.now()) {
  return getOfferSlots(state, offerId).filter(
    (slot) => getSlotState(state, slot, now) === 'Open'
  );
}

export function getOfferTakenSlotsCount(state, offerId) {
  return state.slots.filter(
    (slot) =>
      slot.offerId === offerId &&
      state.sessions.some(
        (s) =>
          s.slotId === slot.id &&
          (s.status === 'Booked' || s.status === 'Completed')
      )
  ).length;
}

/**
 * Average rating = (seedRatingSum + session ratings) / (total rating count),
 * shown with 1 decimal. With no ratings show "No ratings yet".
 */
export function getOfferRating(state, offer) {
  const ratedSessions = state.sessions.filter(
    (s) => s.offerId === offer.id && typeof s.rating === 'number'
  );
  const totalCount = (offer.seedRatingCount || 0) + ratedSessions.length;
  if (totalCount === 0) {
    return { average: null, count: 0, display: 'No ratings yet' };
  }
  const totalSum =
    (offer.seedRatingSum || 0) +
    ratedSessions.reduce((sum, s) => sum + s.rating, 0);
  const average = totalSum / totalCount;
  return {
    average,
    count: totalCount,
    display: average.toFixed(1),
  };
}

/**
 * Returns the member's ledger entries newest-first, each annotated with
 * running balance after that entry and the related offer title.
 */
export function getMemberLedger(state, memberId) {
  const offerMap = Object.fromEntries(state.offers.map((o) => [o.id, o]));
  const sessionMap = Object.fromEntries(state.sessions.map((s) => [s.id, s]));

  const chronological = state.ledger
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => entry.memberId === memberId)
    .sort((a, b) => a.entry.at - b.entry.at || a.idx - b.idx);

  let running = STARTING_CREDITS;
  const annotated = chronological.map(({ entry }) => {
    running += entry.amount;
    const session = sessionMap[entry.sessionId];
    const offer = session ? offerMap[session.offerId] : null;
    return {
      ...entry,
      runningBalance: running,
      skillTitle: offer ? offer.title : 'Skill session',
    };
  });

  return annotated.reverse();
}

/**
 * Integrity invariant from Section 4.2:
 * SUM(all balances) + held credits + forfeited credits = 10 * members
 */
export function getSystemIntegrity(state) {
  const totalBalances = state.members.reduce(
    (sum, m) => sum + getMemberBalance(state, m.id),
    0
  );
  const heldCredits = state.sessions
    .filter((s) => s.status === 'Booked')
    .reduce((sum, s) => sum + s.cost, 0);
  const forfeitedCredits = state.sessions
    .filter((s) => s.status === 'Cancelled')
    .reduce((sum, s) => sum + (s.forfeitedAmount || 0), 0);
  const expected = state.members.length * STARTING_CREDITS;
  return {
    totalBalances,
    heldCredits,
    forfeitedCredits,
    expected,
    valid: totalBalances + heldCredits + forfeitedCredits === expected,
  };
}

export function formatRelativeTime(targetTs, now = Date.now()) {
  const diffMs = targetTs - now;
  const absMin = Math.round(Math.abs(diffMs) / 60_000);
  if (absMin < 1) return diffMs >= 0 ? 'now' : 'just now';
  if (absMin < 60) {
    return diffMs >= 0 ? `in ${absMin}m` : `${absMin}m ago`;
  }
  const absHours = Math.floor(absMin / 60);
  const remMin = absMin % 60;
  if (absHours < 24) {
    const label = remMin > 0 ? `${absHours}h ${remMin}m` : `${absHours}h`;
    return diffMs >= 0 ? `in ${label}` : `${label} ago`;
  }
  const absDays = Math.floor(absHours / 24);
  const remHours = absHours % 24;
  const label = remHours > 0 ? `${absDays}d ${remHours}h` : `${absDays}d`;
  return diffMs >= 0 ? `in ${label}` : `${label} ago`;
}

export function getMemberWalletStats(state, memberId) {
  const balance = getMemberBalance(state, memberId);
  const heldCredits = state.sessions
    .filter((s) => s.learnerId === memberId && s.status === 'Booked')
    .reduce((sum, s) => sum + s.cost, 0);

  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  for (const entry of state.ledger) {
    if (entry.memberId !== memberId) continue;
    if (entry.type === 'earning') totalEarned += entry.amount;
    if (entry.type === 'booking') totalSpent += Math.abs(entry.amount);
    if (entry.type === 'refund') totalRefunded += entry.amount;
  }

  return {
    balance,
    heldCredits,
    totalEarned,
    totalSpent,
    totalRefunded,
  };
}

/**
 * PRD 15.2 Recommendations:
 * Offers in categories the member has booked before,
 * excluding own offers and fully booked offers.
 */
export function getRecommendedOffers(state, memberId, now = Date.now()) {
  const offerMap = Object.fromEntries(state.offers.map((o) => [o.id, o]));
  const bookedCategories = new Set(
    state.sessions
      .filter((s) => s.learnerId === memberId)
      .map((s) => offerMap[s.offerId]?.category)
      .filter(Boolean)
  );

  if (bookedCategories.size === 0) {
    return { offers: [], basedOnCategories: [] };
  }

  const matching = state.offers
    .filter((offer) => {
      if (offer.mentorId === memberId) return false;
      if (!bookedCategories.has(offer.category)) return false;
      return getOfferOpenSlots(state, offer.id, now).length > 0;
    })
    .map((offer) => ({
      offer,
      rating: getOfferRating(state, offer),
      openCount: getOfferOpenSlots(state, offer.id, now).length,
    }))
    .sort((a, b) => (b.rating.average ?? -1) - (a.rating.average ?? -1));

  return {
    offers: matching,
    basedOnCategories: Array.from(bookedCategories),
  };
}

/**
 * PRD 15.2 Mentor Leaderboard:
 * Ranks mentors by completed sessions taught, then average rating.
 */
export function getMentorLeaderboard(state) {
  return state.members
    .map((member) => {
      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
      const completedSessions = state.sessions.filter(
        (s) => s.mentorId === member.id && s.status === 'Completed'
      );
      const totalEarned = completedSessions.reduce((sum, s) => sum + s.cost, 0);

      let ratingSum = 0;
      let ratingCount = 0;
      for (const offer of mentorOffers) {
        const rated = state.sessions.filter(
          (s) => s.offerId === offer.id && typeof s.rating === 'number'
        );
        ratingSum +=
          (offer.seedRatingSum || 0) +
          rated.reduce((acc, s) => acc + s.rating, 0);
        ratingCount += (offer.seedRatingCount || 0) + rated.length;
      }

      const avgRating = ratingCount > 0 ? ratingSum / ratingCount : null;

      return {
        member,
        completedCount: completedSessions.length,
        totalEarned,
        offerCount: mentorOffers.length,
        avgRating,
        ratingCount,
      };
    })
    .sort(
      (a, b) =>
        b.completedCount - a.completedCount ||
        (b.avgRating ?? 0) - (a.avgRating ?? 0) ||
        b.offerCount - a.offerCount
    );
}
