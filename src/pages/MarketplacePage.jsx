import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Coins,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { CATEGORIES, LEVELS, ROLL_NUMBER } from '../data/constants.js';
import {
  formatDateTime,
  formatRelativeTime,
  getMemberById,
  getOfferOpenSlots,
  getOfferRating,
  getRecommendedOffers,
} from '../logic/selectors.js';
import { StatusBadge } from '../components/StatusBadge.jsx';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function MarketplacePage({
  state,
  currentMemberId,
  now,
  onSelectOffer,
  onOwnOfferClick,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [durationFilter, setDurationFilter] = useState('All');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sortBy, setSortBy] = useState('cost-asc');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const memberMap = useMemo(
    () => Object.fromEntries(state.members.map((m) => [m.id, m.name])),
    [state.members]
  );

  const recommendations = useMemo(
    () => getRecommendedOffers(state, currentMemberId, now),
    [state, currentMemberId, now]
  );

  const enrichedOffers = useMemo(() => {
    return state.offers.map((offer) => {
      const mentorName = memberMap[offer.mentorId] || 'Unknown';
      const openSlots = getOfferOpenSlots(state, offer.id, now);
      const rating = getOfferRating(state, offer);
      return {
        offer,
        mentorName,
        openCount: openSlots.length,
        nextSlot: openSlots[0] || null,
        rating,
        isOwn: offer.mentorId === currentMemberId,
      };
    });
  }, [state, memberMap, currentMemberId, now]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = enrichedOffers.filter(({ offer, mentorName, openCount }) => {
      if (category !== 'All' && offer.category !== category) return false;
      if (level !== 'All' && offer.level !== level) return false;
      if (durationFilter !== 'All' && offer.durationMin !== Number(durationFilter)) {
        return false;
      }
      if (onlyOpen && openCount === 0) return false;
      if (q) {
        const matchesTitle = offer.title.toLowerCase().includes(q);
        const matchesMentor = mentorName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMentor) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'cost-asc') {
        return a.offer.cost - b.offer.cost || a.offer.title.localeCompare(b.offer.title);
      }
      if (sortBy === 'cost-desc') {
        return b.offer.cost - a.offer.cost || a.offer.title.localeCompare(b.offer.title);
      }
      if (sortBy === 'soonest') {
        const aTime = a.nextSlot ? a.nextSlot.startAt : Number.MAX_SAFE_INTEGER;
        const bTime = b.nextSlot ? b.nextSlot.startAt : Number.MAX_SAFE_INTEGER;
        return aTime - bTime || a.offer.title.localeCompare(b.offer.title);
      }
      if (sortBy === 'rating-desc' || sortBy === 'rating-asc') {
        const aUnrated = a.rating.average === null;
        const bUnrated = b.rating.average === null;
        if (aUnrated && bUnrated) return a.offer.title.localeCompare(b.offer.title);
        if (aUnrated) return 1;
        if (bUnrated) return -1;
        const diff =
          sortBy === 'rating-desc'
            ? b.rating.average - a.rating.average
            : a.rating.average - b.rating.average;
        return diff !== 0 ? diff : a.offer.title.localeCompare(b.offer.title);
      }
      return 0;
    });

    return filtered;
  }, [enrichedOffers, search, category, level, durationFilter, onlyOpen, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    level !== 'All' ||
    durationFilter !== 'All' ||
    onlyOpen;

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setDurationFilter('All');
    setOnlyOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Clean Neutral Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Skill Marketplace — Teach one hour. Learn one hour.
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
              Learn directly from fellow students. Search by topic or classmate name, filter by level or duration, and claim an open slot.
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 px-4 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Student Roll Number
            </p>
            <p className="font-mono text-lg sm:text-xl font-bold tracking-wide text-slate-900 dark:text-white">
              Roll No: {ROLL_NUMBER}
            </p>
          </div>
        </div>
      </section>

      {/* Personalized Recommendations Strip (PRD 15.2) */}
      {recommendations.offers.length > 0 && (
        <section
          aria-label="Recommended offers for you"
          className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-500/[0.06] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Recommended for {memberMap[currentMemberId]?.split(' ')[0]}
              </h2>
            </div>
            <span className="text-xs text-slate-600 dark:text-zinc-400">
              Based on your {recommendations.basedOnCategories.join(' & ')} bookings
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recommendations.offers.slice(0, 3).map(({ offer, rating, openCount }) => (
              <div
                key={offer.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2.5 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {offer.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                    {memberMap[offer.mentorId]} · {offer.cost} cr ·{' '}
                    {rating.average !== null ? `${rating.display}★` : 'Unrated'} · {openCount} open
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectOffer(offer.id)}
                  className="min-h-[38px] shrink-0 rounded-lg bg-emerald-600 dark:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors"
                >
                  Book
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search, Filters & Sort Controls */}
      <section
        aria-label="Search and filter offers"
        className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 sm:p-5 shadow-sm space-y-4"
      >
        {/* Quick Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500 shadow-sm'
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-emerald-400'
                }`}
              >
                {cat === 'All' ? 'All skills' : cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="lg:col-span-2">
            <label
              htmlFor="market-search"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
            >
              Search skill or mentor
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="market-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. Python or Meera... (press /)"
                className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-emerald-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Category Select (kept for PRD A4 accessibility) */}
          <div className="hidden">
            <label htmlFor="market-category">Category</label>
            <select
              id="market-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level filter */}
          <div>
            <label
              htmlFor="market-level"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
            >
              Level
            </label>
            <select
              id="market-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="All">All levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Duration filter */}
          <div>
            <label
              htmlFor="market-duration"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
            >
              Duration
            </label>
            <select
              id="market-duration"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="All">Any length</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label
              htmlFor="market-sort"
              className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1"
            >
              Sort by
            </label>
            <select
              id="market-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="cost-asc">Credit cost: Low to High</option>
              <option value="cost-desc">Credit cost: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="rating-asc">Rating: Low to High</option>
              <option value="soonest">Next available slot</option>
            </select>
          </div>
        </div>

        {/* Result count, Open-only toggle & Clear filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <p className="text-sm text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
            <SlidersHorizontal className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>
              Showing <strong className="text-slate-900 dark:text-white">{filteredOffers.length}</strong> of{' '}
              <strong className="text-slate-900 dark:text-white">{state.offers.length}</strong> offers
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyOpen}
                onChange={(e) => setOnlyOpen(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600 dark:accent-emerald-400"
              />
              <span>Open slots only</span>
            </label>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 disabled:text-slate-400 dark:disabled:text-zinc-600 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      {/* Offers Grid or Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 p-10 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No offers match your search.
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Try adjusting your search keywords or resetting the filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 shadow-sm"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOffers.map(({ offer, mentorName, openCount, nextSlot, rating, isOwn }, idx) => {
            const isFullyBooked = openCount === 0;
            const mentor = getMemberById(state, offer.mentorId);
            const displayMentor = mentor?.name || mentorName;

            return (
              <motion.article
                key={offer.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min(idx * 0.03, 0.25),
                  layout: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
                }}
                whileHover={{ y: -4, transition: { duration: 0.18 } }}
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-500/40 subtle-glow-hover transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-zinc-200">
                        {offer.category}
                      </span>
                      <span className="inline-flex items-center rounded-md border border-slate-200 dark:border-zinc-700 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-zinc-300">
                        {offer.level}
                      </span>
                    </div>
                    {isOwn && <StatusBadge label="Your offer" />}
                    {!isOwn && isFullyBooked && <StatusBadge label="Fully Booked" />}
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {offer.title}
                  </h2>

                  <div className="mt-2.5 flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-300">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-mono text-[10px] font-bold text-slate-700 dark:text-zinc-200">
                      {getInitials(displayMentor)}
                    </span>
                    <span className="font-medium">with {displayMentor}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-700 dark:text-zinc-300">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-slate-400 dark:text-zinc-500 shrink-0" aria-hidden="true" />
                      <span>{offer.durationMin} min</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-slate-900 dark:text-amber-200">
                        {offer.cost} {offer.cost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0" aria-hidden="true" />
                      <span>
                        {rating.average !== null
                          ? `${rating.display} (${rating.count})`
                          : 'No ratings yet'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-semibold ${
                          isFullyBooked
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {isFullyBooked
                          ? '0 open slots'
                          : `${openCount} open ${openCount === 1 ? 'slot' : 'slots'}`}
                      </span>
                    </div>
                  </div>

                  {nextSlot && (
                    <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 px-2.5 py-1.5 text-xs text-slate-600 dark:text-zinc-400">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Next: {formatDateTime(nextSlot.startAt)} ({formatRelativeTime(nextSlot.startAt, now)})
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-zinc-800">
                  {isOwn ? (
                    <button
                      type="button"
                      onClick={() => onOwnOfferClick()}
                      className="min-h-[44px] w-full rounded-xl border border-emerald-200 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors"
                    >
                      Book Session
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isFullyBooked}
                      onClick={() => onSelectOffer(offer.id)}
                      className="min-h-[44px] w-full rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 dark:hover:bg-emerald-400 disabled:bg-slate-100 dark:disabled:bg-zinc-800 disabled:text-slate-400 dark:disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                      {isFullyBooked ? 'Fully Booked' : 'Book Session'}
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
