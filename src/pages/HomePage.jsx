import { Suspense, lazy, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Coins,
  GraduationCap,
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserCheck,
} from 'lucide-react';
import {
  MAX_ACTIVE_BOOKINGS,
  ROLL_NUMBER,
  STARTING_CREDITS,
} from '../data/constants.js';
import {
  getActiveBookingCount,
  getMemberBalance,
  getMemberById,
  getMentorLeaderboard,
  getOfferOpenSlots,
  getSystemIntegrity,
} from '../logic/selectors.js';
import { OdysseyHeroGraphic } from '../components/OdysseyHeroGraphic.jsx';

const WireframeBlueprint = lazy(() =>
  import('../components/WireframeBlueprint.jsx').then((m) => ({
    default: m.WireframeBlueprint,
  }))
);

const MODULES = [
  {
    tab: 'marketplace',
    title: 'Skill Marketplace',
    icon: Store,
    badgeStyle:
      'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/12 dark:border-emerald-500/30',
    highlights: [
      '14+ peer-led classes across 5 categories & 3 skill levels',
      'Instant search by topic or classmate name',
      'Simultaneous Category, Level & Cost/Rating sorting',
      'Clear Fully Booked & Your Offer labels on every card',
    ],
  },
  {
    tab: 'wallet',
    title: 'Credit Wallet & Ledger',
    icon: Coins,
    badgeStyle:
      'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/12 dark:border-amber-500/30',
    highlights: [
      'Every new student starts with 10 welcoming time credits',
      'Balance always calculated from your real ledger entries',
      'Newest-first transaction log with running balance & CSV export',
      'Credits stay safe in hold until a session truly happens',
    ],
  },
  {
    tab: 'sessions',
    title: 'Session Booking & Reviews',
    icon: CalendarCheck,
    badgeStyle:
      'text-sky-800 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-500/12 dark:border-sky-500/30',
    highlights: [
      '7-step friendly checks stop clashes and double-bookings',
      'Instant SS-XXXXXX confirmation ID saved across tabs',
      'Honest 2-hour rule: 100% refund before, 50% rounded down inside',
      'Leave a 1–5★ review once completed to help classmates choose',
    ],
  },
  {
    tab: 'mentor',
    title: 'Mentor Desk',
    icon: GraduationCap,
    badgeStyle:
      'text-slate-800 bg-slate-100 border-slate-200 dark:text-zinc-200 dark:bg-zinc-800 dark:border-zinc-700',
    highlights: [
      'Publish 30 or 60 minute offers in seconds (1–5 credits)',
      'Automatically prevents overlapping teaching slots',
      'Upcoming student bookings sorted earliest-first',
      'Earn credits as soon as you mark a started session complete',
    ],
  },
];

const BOOKING_GUARDS = [
  '1. Gently stops you from booking your own offer',
  '2. Confirms the skill offer and time slot exist',
  '3. Blocks slots another classmate already claimed',
  '4. Blocks slots whose start time has already passed',
  '5. Keeps learning balanced with max 3 active bookings',
  '6. Prevents overlapping sessions on your calendar',
  '7. Checks you have enough credits before deducting',
];

const REFUND_TABLE = [
  { cost: 1, refund: 0, forfeit: 1 },
  { cost: 2, refund: 1, forfeit: 1 },
  { cost: 3, refund: 1, forfeit: 2 },
  { cost: 4, refund: 2, forfeit: 2 },
  { cost: 5, refund: 2, forfeit: 3 },
];

const FLOW_STEPS = [
  { step: '01', title: 'Pick a Profile', desc: 'Step into any of the 5 student profiles.' },
  { step: '02', title: 'Explore Skills', desc: 'Find a classmate teaching what you need.' },
  { step: '03', title: 'Reserve a Slot', desc: 'Lock in your time with an SS-XXXXXX ID.' },
  { step: '04', title: 'Stay Flexible', desc: 'Cancel fairly under the 2-hour rule.' },
  { step: '05', title: 'Teach & Earn', desc: 'Complete the session to unlock credits.' },
  { step: '06', title: 'Share Feedback', desc: 'Give a 1–5★ rating to thank your mentor.' },
];

const MEMBER_NOTES = {
  U1: 'Loves clean UI design & JavaScript workshops',
  U2: 'Teaching Spanish, video editing & music production',
  U3: 'Guitar chords, Canva posters & public speaking',
  U4: 'Python, Calculus & deep-dive data structures',
  U5: 'Git essentials, Physics & Japanese Hiragana',
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function HomePage({
  state,
  currentMemberId,
  now,
  onNavigate,
  onSwitchMember,
}) {
  const integrity = useMemo(() => getSystemIntegrity(state), [state]);
  const leaderboard = useMemo(() => getMentorLeaderboard(state), [state]);
  const currentMember = getMemberById(state, currentMemberId);
  const firstName = currentMember?.name?.split(' ')[0] || 'there';
  const openSlotCount = useMemo(
    () =>
      state.offers.reduce(
        (sum, o) => sum + getOfferOpenSlots(state, o.id, now).length,
        0
      ),
    [state, now]
  );

  return (
    <div className="space-y-12 pb-6">
      {/* 1. HERO SECTION */}
      <section className="relative rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 odyssey-grid-bg p-6 sm:p-10 lg:p-12 overflow-hidden shadow-sm dark:shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <HeartHandshake className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Hey {firstName} — Welcome to SkillSwap
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 px-3.5 py-1 font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-zinc-200">
                Roll No: {ROLL_NUMBER}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Teach one hour.{' '}
              <span className="text-emerald-600 dark:text-emerald-400">
                Learn one hour.
              </span>{' '}
              Keep every credit honest.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              Every student has something worth teaching and something new to learn. SkillSwap turns peer mentoring into a fair, money-free exchange—where helping someone master Python or guitar earns you an hour to learn what inspires you next.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('marketplace')}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-[0_8px_24px_rgba(16,185,129,0.25)] transition-all"
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Browse Peer Skills</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('wallet')}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-zinc-100 hover:border-slate-300 dark:hover:border-zinc-600 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                <span>Check My Credits</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('mentor')}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <GraduationCap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Offer a Skill</span>
              </motion.button>
            </div>

            {/* Live Community Snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              {[
                { label: 'Skill Offers', value: String(state.offers.length), tone: 'text-slate-900 dark:text-white' },
                { label: 'Open Slots', value: String(openSlotCount), tone: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Welcome Credits', value: `${STARTING_CREDITS} cr`, tone: 'text-amber-700 dark:text-amber-300' },
                { label: 'Active Limit', value: `${MAX_ACTIVE_BOOKINGS} max`, tone: 'text-slate-900 dark:text-zinc-200' },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 + idx * 0.06 }}
                  whileHover={{ y: -3, transition: { duration: 0.18 } }}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-950/80 px-3.5 py-3 subtle-glow-hover transition-all"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                  <p className={`mt-0.5 font-display text-xl font-bold ${stat.tone}`}>
                    {stat.value}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Animated Peer Exchange Circle */}
          <div className="lg:col-span-5">
            <OdysseyHeroGraphic
              integrity={integrity}
              openSlotCount={openSlotCount}
            />
          </div>
        </div>
      </section>

      {/* 2. ALL CORE MODULES & FEATURES SHOWCASE */}
      <section aria-label="SkillSwap Features and Modules" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              BUILT FOR REAL STUDENT EXCHANGES
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Everything Inside SkillSwap
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
            Jump straight into any space—whether you’re looking to learn something new today or share what you already know.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.tab}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-500/40 subtle-glow-hover transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold ${mod.badgeStyle}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{mod.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(mod.tab)}
                      className="min-h-[40px] inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {mod.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-zinc-300">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. CORE BUSINESS RULES & FAIR-CREDIT GUARANTEES */}
      <section aria-label="Fairness rules and credit honesty" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            CLASH-FREE SCHEDULING
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            7 Friendly Checks Before Every Booking
          </h3>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Before deducting a single credit, SkillSwap double-checks the latest state in order. If anything blocks a booking, nothing changes and a clear message explains why.
          </p>
          <div className="space-y-2 pt-1">
            {BOOKING_GUARDS.map((guard, idx) => (
              <motion.div
                key={guard}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={{ x: 4, transition: { duration: 0.15 } }}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-colors"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                <span>{guard}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm space-y-5 flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              FAIR CANCELLATIONS &amp; HONEST CREDITS
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              2-Hour Refund Promise &amp; Zero-Leak Ledger
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              Plans change—cancel <strong className="text-slate-900 dark:text-white">&ge; 2 hours</strong> ahead for all your credits back. Cancel inside <strong className="text-slate-900 dark:text-white">2 hours</strong> and you get <code className="text-emerald-700 dark:text-emerald-300">floor(cost × 50%)</code> back while respecting your mentor’s reserved time.
            </p>

            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-slate-100 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400">
                  <tr>
                    <th className="py-2.5 px-3">Session Cost</th>
                    <th className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400">Late Refund (50% floor)</th>
                    <th className="py-2.5 px-3 text-rose-700 dark:text-rose-400">Forfeited</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200">
                  {REFUND_TABLE.map((row) => (
                    <tr key={row.cost}>
                      <td className="py-2 px-3 font-bold">{row.cost} cr</td>
                      <td className="py-2 px-3 text-emerald-700 dark:text-emerald-400">+{row.refund} cr</td>
                      <td className="py-2 px-3 text-rose-700 dark:text-rose-400">{row.forfeit} cr</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                Live Integrity Check: {integrity.totalBalances} (balances) + {integrity.heldCredits} (held) + {integrity.forfeitedCredits} (forfeited) = {integrity.expected} cr
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {integrity.valid ? 'BALANCED' : 'MISMATCH'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* 4. INTERACTIVE WEBSITE WIREFRAME & ARCHITECTURE BLUEPRINT */}
      <Suspense
        fallback={
          <div className="h-72 rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse" />
        }
      >
        <WireframeBlueprint onNavigate={onNavigate} />
      </Suspense>

      {/* 5. MEET THE PEER COMMUNITY & TOP MENTORS LEADERBOARD */}
      <section aria-label="Meet the peer community and leaderboard" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              NO SIGN-IN NEEDED · TRY BOTH SIDES
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Meet Your Peer Community
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Switch profiles anytime to test booking as a learner and completing as a mentor.
          </p>
        </div>

        {/* Top Mentors Leaderboard (PRD 15.2) */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Top Mentors Leaderboard</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              Ranked by completed sessions &amp; rating
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {leaderboard.map((row, rank) => (
              <div
                key={row.member.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      #{rank + 1}
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {row.member.name.split(' ')[0]}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                    {row.completedCount} taught · {row.offerCount} offers
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                    {row.avgRating !== null ? `${row.avgRating.toFixed(1)}★` : 'New'}
                  </p>
                  <p className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
                    +{row.totalEarned} cr
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {state.members.map((m, idx) => {
            const bal = getMemberBalance(state, m.id);
            const active = getActiveBookingCount(state, m.id);
            const isCurrent = m.id === currentMemberId;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.18 } }}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50/60 dark:bg-emerald-500/10 shadow-[0_8px_24px_rgba(16,185,129,0.12)]'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-mono text-xs font-bold text-slate-800 dark:text-zinc-100">
                      {getInitials(m.name)}
                    </span>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                        <UserCheck className="h-3 w-3" aria-hidden="true" />
                        You
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 font-display text-base font-bold text-slate-900 dark:text-white">{m.name}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-snug">
                    {MEMBER_NOTES[m.id] || 'Peer learner & mentor'}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-300 pt-2 border-t border-slate-200 dark:border-zinc-800">
                    <span>Credits: <strong className="text-amber-700 dark:text-amber-300">{bal} cr</strong></span>
                    <span>Active: <strong>{active}/3</strong></span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSwitchMember(m.id);
                    onNavigate('marketplace');
                  }}
                  className={`mt-4 min-h-[40px] w-full rounded-xl text-xs font-bold transition-colors ${
                    isCurrent
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white hover:bg-emerald-700 dark:hover:bg-emerald-400'
                      : 'border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-200 hover:border-emerald-500/50'
                  }`}
                >
                  {isCurrent ? 'Browse as ' + m.name.split(' ')[0] : 'Act as ' + m.name.split(' ')[0]}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* 6-Step Journey Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-4">
            <Star className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
            HOW A SKILL SWAP WORKS
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {FLOW_STEPS.map((s, idx) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={{ y: -3, transition: { duration: 0.16 } }}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-3 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-colors"
              >
                <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">{s.step}</span>
                <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">{s.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-snug">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
