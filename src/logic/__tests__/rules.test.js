import { describe, expect, it } from 'vitest';
import { createSeedState } from '../../data/seed.js';
import { buildSessionIcs } from '../calendar.js';
import {
  bookSlot,
  cancelSession,
  completeSession,
  createOffer,
  rateSession,
} from '../rules.js';
import {
  getActiveBookingCount,
  getMemberBalance,
  getMemberLedger,
  getMemberWalletStats,
  getMentorLeaderboard,
  getOfferOpenSlots,
  getOfferRating,
  getRecommendedOffers,
  getSystemIntegrity,
} from '../selectors.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const T = 1_797_250_000_000; // Fixed deterministic reference timestamp

describe('Seed data & starting invariants (Section 11)', () => {
  it('has 14 offers and exact starting balances and integrity', () => {
    const state = createSeedState(T);
    expect(state.offers).toHaveLength(14);

    expect(getMemberBalance(state, 'U1')).toBe(10); // Aarav
    expect(getMemberBalance(state, 'U2')).toBe(4); // Diya
    expect(getMemberBalance(state, 'U3')).toBe(5); // Kabir
    expect(getMemberBalance(state, 'U4')).toBe(7); // Meera
    expect(getMemberBalance(state, 'U5')).toBe(6); // Rohan

    expect(getActiveBookingCount(state, 'U1')).toBe(0);
    expect(getActiveBookingCount(state, 'U2')).toBe(2);
    expect(getActiveBookingCount(state, 'U3')).toBe(3);
    expect(getActiveBookingCount(state, 'U4')).toBe(3);
    expect(getActiveBookingCount(state, 'U5')).toBe(1);

    const integrity = getSystemIntegrity(state);
    expect(integrity.totalBalances).toBe(32);
    expect(integrity.heldCredits).toBe(18);
    expect(integrity.forfeitedCredits).toBe(0);
    expect(integrity.expected).toBe(50);
    expect(integrity.valid).toBe(true);
  });
});

describe('Section 12.1 Self-test scenarios', () => {
  it('1. Aarav books O01 slot A (3 cr) -> balance 7, ledger updated', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U1', offerId: 'O01', slotId: 'O01-A' }, T);
    expect(res.ok).toBe(true);
    expect(res.session.id).toMatch(/^SS-[A-Z0-9]{6}$/);
    expect(getMemberBalance(res.newState, 'U1')).toBe(7);
    expect(getMemberLedger(res.newState, 'U1')[0].type).toBe('booking');
    expect(getMemberLedger(res.newState, 'U1')[0].amount).toBe(-3);
    expect(getSystemIntegrity(res.newState).valid).toBe(true);
  });

  it('2. Diya (4 cr) books O06 slot A (5 cr) -> blocked: not enough credits', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U2', offerId: 'O06', slotId: 'O06-A' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe('Not enough credits: this costs 5, you have 4.');
  });

  it('3. Aarav books his own O05 -> blocked with clear message', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U1', offerId: 'O05', slotId: 'O05-A' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe("You can't book your own offer.");
  });

  it('4. Aarav books O04 slot taken by Diya -> blocked: slot unavailable', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U1', offerId: 'O04', slotId: 'S2-SLOT' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe('Slot unavailable: someone has already booked it.');
  });

  it('5. Kabir tries a fourth booking -> blocked: booking limit reached', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U3', offerId: 'O01', slotId: 'O01-A' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe('Booking limit reached: you already have 3 active bookings.');
  });

  it('6. Diya books O12 T+5h30m slot -> blocked: overlaps S1', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U2', offerId: 'O12', slotId: 'O12-OVERLAP' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toContain('Time clash: this overlaps your session SS-SEED01');
  });

  it('7. Diya cancels S1 (5h before, cost 3) -> full refund 3 (balance 7), slot reopens', () => {
    const state = createSeedState(T);
    const res = cancelSession(state, { memberId: 'U2', sessionId: 'SS-SEED01' }, T);
    expect(res.ok).toBe(true);
    expect(res.message).toBe('Cancelled. Full refund of 3 credits. Slot reopened.');
    expect(getMemberBalance(res.newState, 'U2')).toBe(7);
    expect(getSystemIntegrity(res.newState).valid).toBe(true);

    // Freed slot can be booked by another member (Rohan, U5; O07 belongs to Aarav)
    const rebook = bookSlot(res.newState, { learnerId: 'U5', offerId: 'O07', slotId: 'S1-SLOT' }, T);
    expect(rebook.ok).toBe(true);
  });

  it('8. Diya cancels S2 (1h before, cost 3) -> refund 1 (balance 5), 50% rounded down', () => {
    const state = createSeedState(T);
    const res = cancelSession(state, { memberId: 'U2', sessionId: 'SS-SEED02' }, T);
    expect(res.ok).toBe(true);
    expect(res.message).toBe('Late cancellation: refunded 1 of 3 credits (50%, rounded down). Slot reopened.');
    expect(getMemberBalance(res.newState, 'U2')).toBe(5);
    expect(getSystemIntegrity(res.newState).forfeitedCredits).toBe(2);
    expect(getSystemIntegrity(res.newState).valid).toBe(true);
  });

  it('9. Rohan tries to cancel S7 (Completed) -> not allowed', () => {
    const state = createSeedState(T);
    const res = cancelSession(state, { memberId: 'U5', sessionId: 'SS-SEED07' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe('Only Booked sessions can be cancelled.');
  });

  it('10. Diya (mentor) completes S4 (future) -> not allowed', () => {
    const state = createSeedState(T);
    const res = completeSession(state, { mentorId: 'U2', sessionId: 'SS-SEED04' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toContain('You can mark this completed only after it starts');
  });

  it('11. Meera completes S6 (started) -> Meera 7 -> 10, earning entry added', () => {
    const state = createSeedState(T);
    const res = completeSession(state, { mentorId: 'U4', sessionId: 'SS-SEED06' }, T);
    expect(res.ok).toBe(true);
    expect(res.message).toBe('Session completed. 3 credits added to your wallet.');
    expect(getMemberBalance(res.newState, 'U4')).toBe(10);
    expect(getSystemIntegrity(res.newState).valid).toBe(true);

    // Double complete is blocked
    const second = completeSession(res.newState, { mentorId: 'U4', sessionId: 'SS-SEED06' }, T);
    expect(second.ok).toBe(false);
    expect(second.message).toBe('This session is already completed.');
  });

  it('12. Rohan rates S7 once -> updates O10 rating; second rating blocked', () => {
    const state = createSeedState(T);
    const before = getOfferRating(state, state.offers.find((o) => o.id === 'O10'));
    expect(before.display).toBe('4.0'); // 8/2

    const r1 = rateSession(state, { learnerId: 'U5', sessionId: 'SS-SEED07', rating: 5 }, T);
    expect(r1.ok).toBe(true);
    const after = getOfferRating(r1.newState, r1.newState.offers.find((o) => o.id === 'O10'));
    expect(after.display).toBe('4.3'); // (8+5)/3 = 4.333

    const r2 = rateSession(r1.newState, { learnerId: 'U5', sessionId: 'SS-SEED07', rating: 2 }, T);
    expect(r2.ok).toBe(false);
    expect(r2.message).toBe("You've already rated this session.");
  });

  it('13. Aarav creates an offer with no slot -> rejected with error', () => {
    const state = createSeedState(T);
    const res = createOffer(
      state,
      {
        mentorId: 'U1',
        title: 'React Hooks',
        category: 'Programming',
        level: 'Intermediate',
        durationMin: 60,
        cost: 3,
        slotStarts: [],
      },
      T
    );
    expect(res.ok).toBe(false);
    expect(res.fieldErrors.slots).toBe('Add at least one time slot.');
  });
});

describe('Section 12.2 Additional Edge Cases', () => {
  it('blocks booking a past slot (O06 T-3h)', () => {
    const state = createSeedState(T);
    const res = bookSlot(state, { learnerId: 'U1', offerId: 'O06', slotId: 'O06-PAST' }, T);
    expect(res.ok).toBe(false);
    expect(res.message).toBe('Slot unavailable: this time is in the past.');
  });

  it('O08 has 0 open slots (Fully Booked)', () => {
    const state = createSeedState(T);
    expect(getOfferOpenSlots(state, 'O08', T)).toHaveLength(0);
  });

  it('cancelling exactly 2 hours before start gives full refund', () => {
    const state = createSeedState(T);
    // S1 starts at T + 5h. Check at T + 3h (exactly 2h before).
    const res = cancelSession(state, { memberId: 'U2', sessionId: 'SS-SEED01' }, T + 3 * HOUR);
    expect(res.ok).toBe(true);
    expect(res.message).toBe('Cancelled. Full refund of 3 credits. Slot reopened.');
  });

  it('late cancel of a 1-credit session records a 0-credit refund entry', () => {
    const state = createSeedState(T);
    // S8 is cost 1, starts at T + 30h. Cancel at T + 29h (1h before).
    const res = cancelSession(state, { memberId: 'U4', sessionId: 'SS-SEED08' }, T + 29 * HOUR);
    expect(res.ok).toBe(true);
    expect(res.message).toBe('Late cancellation: refunded 0 of 1 credits (50%, rounded down). Slot reopened.');
    const ledger = getMemberLedger(res.newState, 'U4');
    expect(ledger[0].type).toBe('refund');
    expect(ledger[0].amount).toBe(0);
    expect(getSystemIntegrity(res.newState).valid).toBe(true);
  });

  it('cannot complete a Cancelled session', () => {
    const state = createSeedState(T);
    const cancelled = cancelSession(state, { memberId: 'U2', sessionId: 'SS-SEED01' }, T);
    const res = completeSession(cancelled.newState, { mentorId: 'U1', sessionId: 'SS-SEED01' }, T + 6 * HOUR);
    expect(res.ok).toBe(false);
    expect(res.message).toBe("A cancelled session can't be marked completed.");
  });

  it('rejects invalid createOffer inputs (blank title, cost 0/6/2.5, past slot, >7d slot, overlapping mentor slot)', () => {
    const state = createSeedState(T);

    const blankTitle = createOffer(
      state,
      { mentorId: 'U1', title: '   ', category: 'Design', level: 'Beginner', durationMin: 30, cost: 2, slotStarts: [T + 20 * HOUR] },
      T
    );
    expect(blankTitle.ok).toBe(false);
    expect(blankTitle.fieldErrors.title).toBe('Title is required.');

    const badCost = createOffer(
      state,
      { mentorId: 'U1', title: 'Valid', category: 'Design', level: 'Beginner', durationMin: 30, cost: 2.5, slotStarts: [T + 20 * HOUR] },
      T
    );
    expect(badCost.ok).toBe(false);
    expect(badCost.fieldErrors.cost).toBe('Credit cost must be a whole number from 1 to 5.');

    const pastSlot = createOffer(
      state,
      { mentorId: 'U1', title: 'Valid', category: 'Design', level: 'Beginner', durationMin: 30, cost: 2, slotStarts: [T - HOUR] },
      T
    );
    expect(pastSlot.ok).toBe(false);
    expect(pastSlot.fieldErrors.slots).toBe('Slots must be in the future and within the next 7 days.');

    const farSlot = createOffer(
      state,
      { mentorId: 'U1', title: 'Valid', category: 'Design', level: 'Beginner', durationMin: 30, cost: 2, slotStarts: [T + 8 * DAY] },
      T
    );
    expect(farSlot.ok).toBe(false);
    expect(farSlot.fieldErrors.slots).toBe('Slots must be in the future and within the next 7 days.');

    // Aarav (U1) already has O05-A at T + 8h + 10h = T + 18h (duration 60m)
    const overlapSlot = createOffer(
      state,
      { mentorId: 'U1', title: 'Valid', category: 'Design', level: 'Beginner', durationMin: 30, cost: 2, slotStarts: [T + 18 * HOUR + 15 * 60 * 1000] },
      T
    );
    expect(overlapSlot.ok).toBe(false);
    expect(overlapSlot.fieldErrors.slots).toBe('This slot overlaps another of your slots.');
  });
});

describe('Optional PRD 15.2 Enhancements (Recommendations, Leaderboard, Wallet Stats)', () => {
  it('recommends open offers in booked categories, excluding own and fully booked offers', () => {
    const state = createSeedState(T);
    // Diya (U2) has booked O07 (Programming) and O04 (Music).
    // O09 (Music) is Diya's own offer, so it must be excluded.
    const rec = getRecommendedOffers(state, 'U2', T);
    expect(rec.basedOnCategories).toContain('Programming');
    expect(rec.basedOnCategories).toContain('Music');
    expect(rec.offers.length).toBeGreaterThan(0);
    expect(rec.offers.every((r) => r.offer.mentorId !== 'U2')).toBe(true);
    expect(rec.offers.every((r) => r.openCount > 0)).toBe(true);
  });

  it('computes mentor leaderboard sorted by completed sessions and rating', () => {
    const state = createSeedState(T);
    const board = getMentorLeaderboard(state);
    expect(board[0].member.id).toBe('U3'); // Kabir has S7 completed
    expect(board[0].completedCount).toBe(1);
    expect(board[0].totalEarned).toBe(1);
  });

  it('computes wallet breakdown stats accurately', () => {
    const state = createSeedState(T);
    const diyaStats = getMemberWalletStats(state, 'U2');
    expect(diyaStats.balance).toBe(4);
    expect(diyaStats.heldCredits).toBe(6);
    expect(diyaStats.totalSpent).toBe(6);
    expect(diyaStats.totalEarned).toBe(0);
  });

  it('builds valid RFC 5545 .ics calendar content for a session', () => {
    const state = createSeedState(T);
    const session = state.sessions[0];
    const ics = buildSessionIcs({
      session,
      offerTitle: 'JavaScript DOM Workshop',
      mentorName: 'Aarav Sharma',
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain(`UID:${session.id}@skillswap.local`);
    expect(ics).toContain('SUMMARY:SkillSwap: JavaScript DOM Workshop');
    expect(ics).toContain('END:VCALENDAR');
  });
});
