import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ConfirmModal } from './components/ConfirmModal.jsx';
import { FloatingSidebar } from './components/FloatingSidebar.jsx';
import { PageSkeleton } from './components/PageSkeleton.jsx';
import { ScrollProgressBar } from './components/ScrollProgressBar.jsx';
import { Toast } from './components/Toast.jsx';
import { MEMBER_STORAGE_KEY, ROLL_NUMBER, STORAGE_KEY } from './data/constants.js';
import {
  bookSlot,
  cancelSession,
  completeSession,
  createOffer,
  rateSession,
} from './logic/rules.js';
import { getActiveBookingCount, getMemberBalance } from './logic/selectors.js';
import {
  loadSelectedMemberId,
  loadState,
  resetState,
  saveSelectedMemberId,
  saveState,
} from './logic/storage.js';
import { HomePage } from './pages/HomePage.jsx';

const MarketplacePage = lazy(() =>
  import('./pages/MarketplacePage.jsx').then((m) => ({
    default: m.MarketplacePage,
  }))
);
const WalletPage = lazy(() =>
  import('./pages/WalletPage.jsx').then((m) => ({
    default: m.WalletPage,
  }))
);
const MySessionsPage = lazy(() =>
  import('./pages/MySessionsPage.jsx').then((m) => ({
    default: m.MySessionsPage,
  }))
);
const MentorDeskPage = lazy(() =>
  import('./pages/MentorDeskPage.jsx').then((m) => ({
    default: m.MentorDeskPage,
  }))
);
const BookingModal = lazy(() =>
  import('./components/BookingModal.jsx').then((m) => ({
    default: m.BookingModal,
  }))
);

const VALID_TABS = ['home', 'marketplace', 'wallet', 'sessions', 'mentor'];
const THEME_STORAGE_KEY = 'skillswap_theme';

function getTabFromHash() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return VALID_TABS.includes(hash) ? hash : 'home';
}

function loadInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export default function App() {
  const [initialLoad] = useState(() => loadState(Date.now()));
  const [state, setState] = useState(initialLoad.state);
  const [currentMemberId, setCurrentMemberId] = useState(() =>
    loadSelectedMemberId()
  );
  const [activeTab, setActiveTab] = useState(() => getTabFromHash());
  const [now, setNow] = useState(() => Date.now());
  const [bookingOfferId, setBookingOfferId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState(() => loadInitialTheme());
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toast, setToast] = useState(() =>
    initialLoad.notice ? { type: 'info', message: initialLoad.notice } : null
  );
  const toastTimerRef = useRef(null);

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const showToast = useCallback((type, message, action = null) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message, action });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 5500);
  }, []);

  // Refresh time-dependent UI every 30 seconds (Section 4.9)
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Sync hash navigation
  useEffect(() => {
    const onHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep multiple tabs in sync via storage event (Section 9)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        const loaded = loadState(Date.now());
        setState(loaded.state);
      } else if (e.key === MEMBER_STORAGE_KEY && e.newValue) {
        setCurrentMemberId(e.newValue);
      } else if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleSelectTab = useCallback((tab) => {
    setActiveTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleChangeMember = useCallback((memberId) => {
    setCurrentMemberId(memberId);
    saveSelectedMemberId(memberId);
    setBookingOfferId(null);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((c) => !c);
  }, []);

  const applyMutation = useCallback(
    (mutator, successAction = null) => {
      const actionNow = Date.now();
      setNow(actionNow);
      const { state: latestState } = loadState(actionNow);
      const res = mutator(latestState, actionNow);
      if (!res.ok) {
        showToast('error', res.message);
        return res;
      }
      const saved = saveState(res.newState);
      if (!saved.ok) {
        showToast('error', saved.message);
        return { ok: false, message: saved.message };
      }
      setState(res.newState);
      showToast('success', res.message, successAction);
      return res;
    },
    [showToast]
  );

  const handleConfirmBook = useCallback(
    (offerId, slotId) => {
      return applyMutation(
        (latest, actionNow) =>
          bookSlot(
            latest,
            { learnerId: currentMemberId, offerId, slotId },
            actionNow
          ),
        { label: 'View in My Sessions', onClick: () => handleSelectTab('sessions') }
      );
    },
    [applyMutation, currentMemberId, handleSelectTab]
  );

  const handleCancelSession = useCallback(
    (sessionId) => {
      applyMutation(
        (latest, actionNow) =>
          cancelSession(
            latest,
            { memberId: currentMemberId, sessionId },
            actionNow
          ),
        { label: 'View Wallet Ledger', onClick: () => handleSelectTab('wallet') }
      );
    },
    [applyMutation, currentMemberId, handleSelectTab]
  );

  const handleCompleteSession = useCallback(
    (sessionId) => {
      applyMutation(
        (latest, actionNow) =>
          completeSession(
            latest,
            { mentorId: currentMemberId, sessionId },
            actionNow
          ),
        { label: 'Check Earned Credits', onClick: () => handleSelectTab('wallet') }
      );
    },
    [applyMutation, currentMemberId, handleSelectTab]
  );

  const handleRateSession = useCallback(
    (sessionId, rating) => {
      applyMutation((latest, actionNow) =>
        rateSession(
          latest,
          { learnerId: currentMemberId, sessionId, rating },
          actionNow
        )
      );
    },
    [applyMutation, currentMemberId]
  );

  const handleCreateOffer = useCallback(
    (offerData) => {
      return applyMutation(
        (latest, actionNow) =>
          createOffer(
            latest,
            { mentorId: currentMemberId, ...offerData },
            actionNow
          ),
        { label: 'View in Marketplace', onClick: () => handleSelectTab('marketplace') }
      );
    },
    [applyMutation, currentMemberId, handleSelectTab]
  );

  const handleConfirmReset = useCallback(() => {
    const actionNow = Date.now();
    setNow(actionNow);
    const res = resetState(actionNow);
    setResetModalOpen(false);
    if (!res.ok) {
      showToast('error', res.message);
      return;
    }
    setState(res.state);
    setBookingOfferId(null);
    showToast('success', res.message);
  }, [showToast]);

  const balance = useMemo(
    () => getMemberBalance(state, currentMemberId),
    [state, currentMemberId]
  );
  const activeBookingCount = useMemo(
    () => getActiveBookingCount(state, currentMemberId),
    [state, currentMemberId]
  );
  const readyToCompleteCount = useMemo(
    () =>
      state.sessions.filter(
        (s) =>
          s.mentorId === currentMemberId &&
          s.status === 'Booked' &&
          now > s.startAt
      ).length,
    [state.sessions, currentMemberId, now]
  );
  const bookingOffer = useMemo(
    () =>
      bookingOfferId
        ? state.offers.find((o) => o.id === bookingOfferId) || null
        : null,
    [bookingOfferId, state.offers]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-transparent text-slate-900 dark:text-zinc-100">
        <ScrollProgressBar />

        <FloatingSidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          members={state.members}
          currentMemberId={currentMemberId}
          onChangeMember={handleChangeMember}
          balance={balance}
          offerCount={state.offers.length}
          activeBookingCount={activeBookingCount}
          readyToCompleteCount={readyToCompleteCount}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onRequestReset={() => setResetModalOpen(true)}
        />

        <div
          className={`flex-1 flex flex-col min-w-0 transition-[margin] duration-300 ease-out ${
            sidebarCollapsed ? 'lg:ml-[108px]' : 'lg:ml-[296px]'
          }`}
        >
          <main className="flex-1 mx-auto w-full max-w-6xl min-w-0 px-4 sm:px-6 py-5 sm:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <Suspense fallback={<PageSkeleton />}>
                  {activeTab === 'home' && (
                    <HomePage
                      state={state}
                      currentMemberId={currentMemberId}
                      now={now}
                      onNavigate={handleSelectTab}
                      onSwitchMember={handleChangeMember}
                    />
                  )}

                  {activeTab === 'marketplace' && (
                    <MarketplacePage
                      state={state}
                      currentMemberId={currentMemberId}
                      now={now}
                      onSelectOffer={(id) => setBookingOfferId(id)}
                      onOwnOfferClick={() =>
                        showToast('error', "You can't book your own offer.")
                      }
                    />
                  )}

                  {activeTab === 'wallet' && (
                    <WalletPage state={state} currentMemberId={currentMemberId} />
                  )}

                  {activeTab === 'sessions' && (
                    <MySessionsPage
                      state={state}
                      currentMemberId={currentMemberId}
                      now={now}
                      onCancelSession={handleCancelSession}
                      onRateSession={handleRateSession}
                      onBrowseOffers={() => handleSelectTab('marketplace')}
                    />
                  )}

                  {activeTab === 'mentor' && (
                    <MentorDeskPage
                      state={state}
                      currentMemberId={currentMemberId}
                      now={now}
                      onCreateOffer={handleCreateOffer}
                      onCompleteSession={handleCompleteSession}
                    />
                  )}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="border-t border-slate-200 dark:border-zinc-800/90 bg-white/70 dark:bg-zinc-950/80 py-5 pb-24 lg:pb-5 px-4 sm:px-6">
            <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              <p className="font-medium">
                SkillSwap — Peer Skill Exchange &amp; Time-Credit Community
              </p>
              <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                Roll No: {ROLL_NUMBER}
              </p>
            </div>
          </footer>
        </div>

        <AnimatePresence>
          {bookingOffer && (
            <Suspense fallback={null}>
              <BookingModal
                key={bookingOffer.id}
                offer={bookingOffer}
                state={state}
                currentMemberId={currentMemberId}
                balance={balance}
                now={now}
                onConfirmBook={handleConfirmBook}
                onClose={() => setBookingOfferId(null)}
                onGoToSessions={() => {
                  setBookingOfferId(null);
                  handleSelectTab('sessions');
                }}
              />
            </Suspense>
          )}
        </AnimatePresence>

        <ConfirmModal
          open={resetModalOpen}
          title="Reset demo data?"
          description="This will restore all 5 demo members, 14 skill offers, seed sessions, and starting credit balances relative to the current time."
          confirmLabel="Reset Demo"
          cancelLabel="Cancel"
          destructive
          onCancel={() => setResetModalOpen(false)}
          onConfirm={handleConfirmReset}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
