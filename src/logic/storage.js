import { DEMO_MEMBERS, MEMBER_STORAGE_KEY, STORAGE_KEY } from '../data/constants.js';
import { createSeedState } from '../data/seed.js';

/**
 * Validates that a parsed object has the expected SkillSwap state shape.
 */
function isValidState(data) {
  return (
    data &&
    typeof data === 'object' &&
    Array.isArray(data.members) &&
    Array.isArray(data.offers) &&
    Array.isArray(data.slots) &&
    Array.isArray(data.sessions) &&
    Array.isArray(data.ledger)
  );
}

/**
 * Loads state from localStorage.
 * Returns { state, notice } where `notice` is set if seed data was initialized or recovered.
 */
export function loadState(now = Date.now()) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState(now);
      saveState(seed);
      return { state: seed, notice: null };
    }
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) {
      const seed = createSeedState(now);
      saveState(seed);
      return {
        state: seed,
        notice: 'Saved data was unreadable, so demo data has been restored.',
      };
    }
    return { state: parsed, notice: null };
  } catch {
    const seed = createSeedState(now);
    try {
      saveState(seed);
    } catch {
      // ignore storage error on fallback
    }
    return {
      state: seed,
      notice: 'Saved data was unreadable, so demo data has been restored.',
    };
  }
}

/**
 * Atomically saves the entire application state to localStorage.
 * Returns { ok: true } or { ok: false, message }.
 */
export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: `Could not save changes to browser storage: ${err?.message || 'Storage error'}.`,
    };
  }
}

/**
 * Resets state to fresh seed data relative to `now`.
 */
export function resetState(now = Date.now()) {
  const seed = createSeedState(now);
  const res = saveState(seed);
  if (!res.ok) {
    return { ok: false, message: res.message };
  }
  return { ok: true, state: seed, message: 'Demo data has been reset.' };
}

export function loadSelectedMemberId() {
  try {
    const saved = window.localStorage.getItem(MEMBER_STORAGE_KEY);
    if (saved && DEMO_MEMBERS.some((m) => m.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return DEMO_MEMBERS[0].id;
}

export function saveSelectedMemberId(memberId) {
  try {
    window.localStorage.setItem(MEMBER_STORAGE_KEY, memberId);
  } catch {
    // ignore
  }
}
