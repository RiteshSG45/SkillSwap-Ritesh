import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarCheck,
  Check,
  ChevronDown,
  Coins,
  GraduationCap,
  HeartHandshake,
  Home,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Store,
  Sun,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS, ROLL_NUMBER } from '../data/constants.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', hint: 'Overview & Guide', icon: Home },
  { id: 'marketplace', label: 'Marketplace', hint: 'Browse & Book', icon: Store },
  { id: 'wallet', label: 'Wallet', hint: 'Credits & Ledger', icon: Coins },
  { id: 'sessions', label: 'My Sessions', hint: 'Manage & Rate', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', hint: 'Teach & Complete', icon: GraduationCap },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export const FloatingSidebar = memo(function FloatingSidebar({
  activeTab,
  onSelectTab,
  members,
  currentMemberId,
  onChangeMember,
  balance,
  offerCount = 0,
  activeBookingCount = 0,
  readyToCompleteCount = 0,
  collapsed,
  onToggleCollapse,
  theme,
  onToggleTheme,
  onRequestReset,
}) {
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const desktopDropdownRef = useRef(null);
  const mobileDropdownRef = useRef(null);

  const currentMember = members.find((m) => m.id === currentMemberId) || members[0];
  const firstName = currentMember?.name?.split(' ')[0] || 'Friend';
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(e.target)
      ) {
        setDesktopMenuOpen(false);
      }
      if (
        mobileDropdownRef.current &&
        !mobileDropdownRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setDesktopMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const renderMemberList = (closeMenu, openUpward = false) => (
    <motion.ul
      initial={{ opacity: 0, y: openUpward ? 8 : -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: openUpward ? 6 : -6, scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      role="listbox"
      aria-label="Select demo member"
      className={`absolute z-50 left-0 right-0 min-w-[216px] rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-2xl p-1.5 shadow-2xl ${
        openUpward ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top'
      }`}
    >
      {members.map((m) => {
        const selected = m.id === currentMemberId;
        return (
          <li key={m.id} role="option" aria-selected={selected}>
            <button
              type="button"
              onClick={() => {
                onChangeMember(m.id);
                closeMenu();
              }}
              className={`min-h-[40px] w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-medium transition-colors ${
                selected
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 font-semibold'
                  : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-mono text-[10px] font-bold text-slate-600 dark:text-zinc-300">
                  {getInitials(m.name)}
                </span>
                <span className="truncate">{m.name}</span>
              </span>
              {selected && (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              )}
            </button>
          </li>
        );
      })}
    </motion.ul>
  );

  return (
    <>
      {/* ==================== DESKTOP FLOATING SIDEBAR ==================== */}
      <motion.aside
        aria-label="SkillSwap Navigation Sidebar"
        initial={{ x: -24, opacity: 0 }}
        animate={{
          x: 0,
          opacity: 1,
          width: collapsed ? 88 : 272,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex fixed top-4 left-4 bottom-4 z-40 flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-visible"
      >
        {/* Top section: Brand + Roll No + Navigation */}
        <div className="relative z-10 flex flex-col gap-3.5 p-3.5 overflow-y-auto overflow-x-hidden">
          {/* Brand Row + Collapse Toggle */}
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center flex-col gap-2' : 'justify-between gap-2'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-3 min-w-0 text-left group rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-zinc-800/70 transition-colors"
              title="SkillSwap Home"
            >
              <motion.div
                whileHover={{ rotate: 8, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.28)]"
              >
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </motion.div>
              {!collapsed && (
                <div className="min-w-0">
                  <span className="block font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    SkillSwap
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                    1 hr teach · 1 hr learn
                  </p>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Roll No Badge */}
          {!collapsed ? (
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/70 px-3 py-2 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono text-xs font-bold text-slate-700 dark:text-zinc-200 truncate">
                Roll No: {ROLL_NUMBER}
              </span>
            </div>
          ) : (
            <div
              title={`Roll No: ${ROLL_NUMBER}`}
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            </div>
          )}

          {/* Navigation Links */}
          <nav aria-label="Primary sidebar navigation" className="space-y-1 pt-1">
            {!collapsed && (
              <p className="px-2 pb-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                Welcome back, {firstName}
              </p>
            )}
            {NAV_ITEMS.map(({ id, label, hint, icon: Icon }) => {
              const active = activeTab === id;
              const badge =
                id === 'marketplace' && offerCount > 0
                  ? offerCount
                  : id === 'sessions' && activeBookingCount > 0
                  ? activeBookingCount
                  : id === 'mentor' && readyToCompleteCount > 0
                  ? readyToCompleteCount
                  : null;

              return (
                <motion.button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? label : undefined}
                  whileHover={{ x: collapsed ? 0 : 3 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative min-h-[48px] w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } py-2 rounded-2xl text-left transition-colors ${
                    active
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-sidebar-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/35 shadow-[0_0_18px_rgba(16,185,129,0.12)]"
                      aria-hidden="true"
                    />
                  )}

                  {active && (
                    <motion.span
                      layoutId="nav-sidebar-bar"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.6)]"
                      aria-hidden="true"
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        active
                          ? 'border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {!collapsed && (
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-tight truncate">
                          {label}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-zinc-500 truncate mt-0.5">
                          {hint}
                        </span>
                      </span>
                    )}
                  </span>

                  {!collapsed && badge !== null && (
                    <span
                      className={`relative z-10 inline-flex items-center justify-center rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                        active
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500/25 dark:text-emerald-200'
                          : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Member Command Deck + Theme Switcher */}
        <div className="relative z-10 border-t border-slate-200/90 dark:border-zinc-800/90 p-3.5 space-y-2.5">
          {!collapsed ? (
            <>
              {/* Light / Dark Theme Switcher */}
              <div
                role="group"
                aria-label="Theme mode"
                className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 p-1"
              >
                <button
                  type="button"
                  onClick={() => isDark && onToggleTheme()}
                  aria-pressed={!isDark}
                  className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                    !isDark
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => !isDark && onToggleTheme()}
                  aria-pressed={isDark}
                  className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isDark
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>

              {/* Acting As Switcher (opens upward) */}
              <div ref={desktopDropdownRef} className="relative">
                <span
                  id="sidebar-member-label"
                  className="block text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mb-1"
                >
                  Acting as:
                </span>
                <button
                  type="button"
                  id="member-switcher"
                  aria-labelledby="sidebar-member-label member-switcher"
                  aria-haspopup="listbox"
                  aria-expanded={desktopMenuOpen}
                  onClick={() => setDesktopMenuOpen((v) => !v)}
                  className="min-h-[44px] w-full flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-left hover:border-emerald-500/50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 dark:bg-zinc-800 font-mono text-xs font-bold text-slate-800 dark:text-zinc-100">
                      {getInitials(currentMember?.name)}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {currentMember?.name}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 dark:text-zinc-400 shrink-0 transition-transform ${
                      desktopMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {desktopMenuOpen &&
                    renderMemberList(() => setDesktopMenuOpen(false), true)}
                </AnimatePresence>
              </div>

              {/* Balance & Reset Row */}
              <div className="flex items-center gap-2">
                <div
                  className="min-h-[42px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/30 px-2.5 py-1.5 font-mono text-sm font-bold text-amber-800 dark:text-amber-300"
                  title={`Credit balance (${activeBookingCount}/${MAX_ACTIVE_BOOKINGS} active bookings)`}
                >
                  <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{balance} cr</span>
                </div>

                <button
                  type="button"
                  onClick={onRequestReset}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-rose-300 dark:hover:border-rose-500/40 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                  title="Reset demo data"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-200 hover:border-emerald-500/40 transition-colors"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                )}
              </button>
              <div
                title={`${currentMember?.name} — ${balance} cr`}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 dark:bg-zinc-800 font-mono text-xs font-bold text-slate-800 dark:text-zinc-100"
              >
                {getInitials(currentMember?.name)}
              </div>
              <div
                title="Current credit balance"
                className="inline-flex items-center gap-1 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/30 px-2 py-1 font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap"
              >
                <Coins className="h-3 w-3 text-amber-500 dark:text-amber-400 shrink-0" aria-hidden="true" />
                <span>{balance}</span>
              </div>
              <button
                type="button"
                onClick={onRequestReset}
                aria-label="Reset demo data"
                title="Reset demo data"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-slate-600 dark:text-zinc-300 hover:border-rose-400 hover:text-rose-600 transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </motion.aside>

      {/* ==================== MOBILE / TABLET FLOATING TOP BAR ==================== */}
      <header className="lg:hidden sticky top-2 z-40 mx-3 sm:mx-6 mt-2 rounded-2xl border border-slate-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl shadow-lg px-3 py-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Brand + Roll No + Theme Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2 shrink-0 text-left"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.28)]">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                SkillSwap
              </span>
            </button>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-2 py-1 font-mono text-[10px] font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Roll No: {ROLL_NUMBER}</span>
              </span>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-200"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Member Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t sm:border-t-0 border-slate-200 dark:border-zinc-800 pt-2 sm:pt-0">
            <div ref={mobileDropdownRef} className="relative flex items-center gap-1.5 flex-1 sm:flex-initial">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                Acting as:
              </span>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-between gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap"
              >
                <span>{currentMember?.name}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-500 dark:text-zinc-400 transition-transform ${
                    mobileMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence>
                {mobileMenuOpen &&
                  renderMemberList(() => setMobileMenuOpen(false), false)}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/30 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
                <Coins className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                <span>{balance} cr</span>
              </div>
              <button
                type="button"
                onClick={onRequestReset}
                aria-label="Reset demo"
                className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MOBILE / TABLET FLOATING BOTTOM DOCK ==================== */}
      <nav
        aria-label="Mobile floating navigation"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-slate-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl shadow-2xl p-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[44px] min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] tracking-tight font-semibold rounded-xl transition-colors ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-mobile-dock-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10 truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
});
