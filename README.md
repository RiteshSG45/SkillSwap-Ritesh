# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> "Teach one hour. Learn one hour. Keep every credit honest."

## Features Implemented
- **Skill Marketplace**: 14 seeded offers across 5 categories (`Programming`, `Languages`, `Music`, `Design`, `Academics`) and 3 levels (`Beginner`, `Intermediate`, `Advanced`), with live search by title or mentor name, category/level filters, cost & rating sorting (unrated last), result counts, `Fully Booked` and `Your offer` handling.
- **Credit Wallet**: Ledger-calculated balance (`10 + SUM(ledger entries)`), newest-first transaction history with running balance, `"Opening balance: 10"` row, and CSV export.
- **Session Booking**: Slot selection (`Open`, `Taken`, `Past`), balance preview, and strict ordered validation (own offer, slot existence, taken, past, 3-booking limit, time overlap, sufficient credits) with atomic `SS-XXXXXX` booking & ledger deduction.
- **My Sessions**: Status filtering (`All`, `Booked`, `Completed`, `Cancelled`), 2-hour cancellation refund rule (`floor(cost * 50%)` under 2 hours, full refund at `>= 2 hours`), slot reopening, and one-time `1–5` star rating on completed sessions.
- **Mentor Desk**: Validated offer creation form (future slots within 7 days, no mentor slot overlap), `My Offers` open/taken counts, and `Bookings on My Offers` sorted earliest-first with post-start completion & mentor credit payout.
- **Persistence & Sync**: `localStorage` (`skillswap_v1`, `skillswap_member`), multi-tab `storage` event sync, 30-second UI time refresh, and `Reset demo` with confirmation.

## Development Commands
```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit tests (20 tests)
npm run build    # Production build
npm run lint     # Run oxlint
```

## Roll Number Configuration
Set `VITE_ROLL_NUMBER` in `.env` (or update `ROLL_NUMBER` in `src/data/constants.js`) before deploying.

## Submission Note Template
- **Roll number**: `2601040006`
- **Live link**: `[URL]`
- **Source code**: `[URL or ZIP name]`
- **Completed features**: Marketplace, Credit Wallet (with CSV export), Session Booking, My Sessions, Mentor Desk, localStorage persistence, Reset demo
- **AI tools used**: Antigravity (Google DeepMind)
- **Known issues**: Data is stored per browser in `localStorage` (no backend).
