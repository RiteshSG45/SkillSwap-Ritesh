export const ROLL_NUMBER = import.meta.env.VITE_ROLL_NUMBER || '2601040006';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const MIN_COST = 1;
export const MAX_COST = 5;
export const DURATIONS = [30, 60];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const CATEGORIES = ['Programming', 'Languages', 'Music', 'Design', 'Academics'];

export const REFUND_WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
export const SLOT_HORIZON_DAYS = 7;
export const SLOT_HORIZON_MS = SLOT_HORIZON_DAYS * 24 * 60 * 60 * 1000;
export const RATING_MIN = 1;
export const RATING_MAX = 5;

export const STORAGE_KEY = 'skillswap_v1';
export const MEMBER_STORAGE_KEY = 'skillswap_member';

export const DEMO_MEMBERS = [
  { id: 'U1', name: 'Aarav Sharma' },
  { id: 'U2', name: 'Diya Patel' },
  { id: 'U3', name: 'Kabir Mehta' },
  { id: 'U4', name: 'Meera Iyer' },
  { id: 'U5', name: 'Rohan Verma' },
];
