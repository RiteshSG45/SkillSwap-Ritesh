import { DEMO_MEMBERS } from './constants.js';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

/**
 * Generates fresh seed state with all timestamps relative to `now` (T).
 * Matches Section 11 of the SkillSwap PRD exactly.
 */
export function createSeedState(now = Date.now()) {
  const T = now;

  const members = DEMO_MEMBERS.map((m) => ({ ...m }));

  const offers = [
    { id: 'O01', mentorId: 'U4', title: 'Python Basics', category: 'Programming', level: 'Beginner', durationMin: 60, cost: 3, seedRatingSum: 23, seedRatingCount: 5 },
    { id: 'O02', mentorId: 'U5', title: 'Git and GitHub Essentials', category: 'Programming', level: 'Beginner', durationMin: 30, cost: 2, seedRatingSum: 13, seedRatingCount: 3 },
    { id: 'O03', mentorId: 'U2', title: 'Conversational Spanish', category: 'Languages', level: 'Beginner', durationMin: 30, cost: 2, seedRatingSum: 19, seedRatingCount: 4 },
    { id: 'O04', mentorId: 'U3', title: 'Guitar Chords Starter', category: 'Music', level: 'Beginner', durationMin: 60, cost: 3, seedRatingSum: 21, seedRatingCount: 5 },
    { id: 'O05', mentorId: 'U1', title: 'Figma UI Design', category: 'Design', level: 'Intermediate', durationMin: 60, cost: 4, seedRatingSum: 18, seedRatingCount: 4 },
    { id: 'O06', mentorId: 'U4', title: 'Calculus Doubt Solving', category: 'Academics', level: 'Intermediate', durationMin: 60, cost: 5, seedRatingSum: 29, seedRatingCount: 6 },
    { id: 'O07', mentorId: 'U1', title: 'JavaScript DOM Workshop', category: 'Programming', level: 'Intermediate', durationMin: 60, cost: 3, seedRatingSum: 17, seedRatingCount: 4 },
    { id: 'O08', mentorId: 'U5', title: 'Japanese Hiragana', category: 'Languages', level: 'Beginner', durationMin: 30, cost: 1, seedRatingSum: 14, seedRatingCount: 3 },
    { id: 'O09', mentorId: 'U2', title: 'Music Production Basics', category: 'Music', level: 'Intermediate', durationMin: 60, cost: 4, seedRatingSum: 0, seedRatingCount: 0 },
    { id: 'O10', mentorId: 'U3', title: 'Canva Poster Design', category: 'Design', level: 'Beginner', durationMin: 30, cost: 1, seedRatingSum: 8, seedRatingCount: 2 },
    { id: 'O11', mentorId: 'U4', title: 'Data Structures Deep Dive', category: 'Programming', level: 'Advanced', durationMin: 60, cost: 5, seedRatingSum: 24, seedRatingCount: 5 },
    { id: 'O12', mentorId: 'U5', title: 'Physics Numericals', category: 'Academics', level: 'Advanced', durationMin: 60, cost: 4, seedRatingSum: 11, seedRatingCount: 3 },
    { id: 'O13', mentorId: 'U2', title: 'Video Editing Fundamentals', category: 'Design', level: 'Intermediate', durationMin: 30, cost: 2, seedRatingSum: 16, seedRatingCount: 4 },
    { id: 'O14', mentorId: 'U3', title: 'English Public Speaking', category: 'Languages', level: 'Beginner', durationMin: 30, cost: 2, seedRatingSum: 9, seedRatingCount: 2 },
  ];

  const slots = [];

  // 11.2 General slots for every offer EXCEPT O08
  for (let n = 1; n <= 14; n++) {
    const offerId = `O${String(n).padStart(2, '0')}`;
    if (offerId === 'O08') continue;

    slots.push(
      { id: `${offerId}-A`, offerId, startAt: T + 8 * HOUR + 2 * HOUR * n },
      { id: `${offerId}-B`, offerId, startAt: T + 96 * HOUR + 2 * HOUR * n },
      { id: `${offerId}-C`, offerId, startAt: T + 128 * HOUR + 2 * HOUR * n }
    );
  }

  // 11.3 Extra OPEN slots
  slots.push(
    { id: 'O06-PAST', offerId: 'O06', startAt: T - 3 * HOUR },
    { id: 'O12-OVERLAP', offerId: 'O12', startAt: T + 5 * HOUR + 30 * MIN }
  );

  // 11.3 Pre-made session slots (S1..S10)
  const preMadeDefs = [
    { sid: 'SS-SEED01', slotId: 'S1-SLOT', learnerId: 'U2', offerId: 'O07', startAt: T + 5 * HOUR, status: 'Booked', createdAt: T - 4 * HOUR },
    { sid: 'SS-SEED02', slotId: 'S2-SLOT', learnerId: 'U2', offerId: 'O04', startAt: T + 1 * HOUR, status: 'Booked', createdAt: T - 3 * HOUR },
    { sid: 'SS-SEED03', slotId: 'S3-SLOT', learnerId: 'U3', offerId: 'O02', startAt: T + 26 * HOUR, status: 'Booked', createdAt: T - 5 * HOUR },
    { sid: 'SS-SEED04', slotId: 'S4-SLOT', learnerId: 'U3', offerId: 'O03', startAt: T + 50 * HOUR, status: 'Booked', createdAt: T - 5 * HOUR },
    { sid: 'SS-SEED05', slotId: 'S5-SLOT', learnerId: 'U3', offerId: 'O13', startAt: T + 74 * HOUR, status: 'Booked', createdAt: T - 5 * HOUR },
    { sid: 'SS-SEED06', slotId: 'S6-SLOT', learnerId: 'U5', offerId: 'O01', startAt: T - 30 * MIN, status: 'Booked', createdAt: T - 6 * HOUR },
    { sid: 'SS-SEED07', slotId: 'S7-SLOT', learnerId: 'U5', offerId: 'O10', startAt: T - 24 * HOUR, status: 'Completed', createdAt: T - 30 * HOUR, completedAt: T - 23 * HOUR },
    { sid: 'SS-SEED08', slotId: 'O08-S8', learnerId: 'U4', offerId: 'O08', startAt: T + 30 * HOUR, status: 'Booked', createdAt: T - 2 * HOUR },
    { sid: 'SS-SEED09', slotId: 'O08-S9', learnerId: 'U4', offerId: 'O08', startAt: T + 54 * HOUR, status: 'Booked', createdAt: T - 2 * HOUR },
    { sid: 'SS-SEED10', slotId: 'O08-S10', learnerId: 'U4', offerId: 'O08', startAt: T + 78 * HOUR, status: 'Booked', createdAt: T - 2 * HOUR },
  ];

  const offerMap = Object.fromEntries(offers.map((o) => [o.id, o]));
  const sessions = [];
  const ledger = [];

  preMadeDefs.forEach((def, idx) => {
    const offer = offerMap[def.offerId];
    slots.push({
      id: def.slotId,
      offerId: def.offerId,
      startAt: def.startAt,
    });

    sessions.push({
      id: def.sid,
      slotId: def.slotId,
      offerId: def.offerId,
      learnerId: def.learnerId,
      mentorId: offer.mentorId,
      startAt: def.startAt,
      durationMin: offer.durationMin,
      cost: offer.cost,
      status: def.status,
      createdAt: def.createdAt,
      cancelledAt: null,
      refundAmount: null,
      forfeitedAmount: null,
      completedAt: def.completedAt ?? null,
      rating: null,
    });

    ledger.push({
      id: `L-SEED-B${idx + 1}`,
      memberId: def.learnerId,
      sessionId: def.sid,
      type: 'booking',
      amount: -offer.cost,
      at: def.createdAt,
    });

    if (def.status === 'Completed') {
      ledger.push({
        id: `L-SEED-E${idx + 1}`,
        memberId: offer.mentorId,
        sessionId: def.sid,
        type: 'earning',
        amount: offer.cost,
        at: def.completedAt,
      });
    }
  });

  return {
    version: 1,
    seededAt: T,
    members,
    offers,
    slots,
    sessions,
    ledger,
  };
}
