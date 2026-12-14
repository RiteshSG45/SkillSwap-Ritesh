import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Layout,
  Lock,
  Monitor,
  Shield,
  Smartphone,
  Tablet,
  Workflow,
} from 'lucide-react';

const WIREFRAME_VIEWS = [
  {
    id: 'sitemap',
    code: 'WF-01',
    title: 'Shell Wireframe & Navigation Map',
    subtitle: 'Floating sidebar with Light/Dark switcher, Roll No badge & 5 hash-routed views',
  },
  {
    id: 'marketplace',
    code: 'WF-02',
    title: 'Marketplace & Booking Wireframe',
    subtitle: '4-control filter rail, 1/2/3-col peer card grid & slot selection modal',
  },
  {
    id: 'ledger',
    code: 'WF-03',
    title: 'Honest Credit & Ledger Flow',
    subtitle: 'Credits held at booking, earned on completion, 2-hour refund protection',
  },
  {
    id: 'lifecycle',
    code: 'WF-04',
    title: 'Sessions & Mentor Desk Wireframe',
    subtitle: 'Session status flow, one-time rating lock & clash-free slot builder',
  },
];

export function WireframeBlueprint({ onNavigate }) {
  const [activeView, setActiveView] = useState('sitemap');
  const currentMeta = WIREFRAME_VIEWS.find((v) => v.id === activeView);

  return (
    <section
      aria-label="Interactive Website Wireframe Blueprint"
      className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 odyssey-blueprint-bg p-5 sm:p-8 shadow-sm dark:shadow-xl overflow-hidden"
    >
      {/* Blueprint Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Layout className="h-3.5 w-3.5" aria-hidden="true" />
            HOW SKILLSWAP IS STRUCTURED
          </span>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Interactive Website Wireframe
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
            Peek behind the scenes at how every screen, layout zone, and credit rule fits together so nobody gets double-booked or loses a credit.
          </p>
        </div>

        {/* Blueprint Tab Switcher */}
        <div
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 p-1.5"
          role="tablist"
          aria-label="Wireframe views"
        >
          {WIREFRAME_VIEWS.map((view) => {
            const active = view.id === activeView;
            return (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveView(view.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl font-mono text-xs font-bold transition-all ${
                  active
                    ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.25)]'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {view.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Wireframe Canvas */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
              [{currentMeta.code}] {currentMeta.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{currentMeta.subtitle}</p>
          </div>
          <div className="inline-flex items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 bg-slate-50 dark:bg-zinc-950">
            <span className="inline-flex items-center gap-1">
              <Smartphone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              360px (1c)
            </span>
            <span className="text-slate-300 dark:text-zinc-700">|</span>
            <span className="inline-flex items-center gap-1">
              <Tablet className="h-3.5 w-3.5 text-slate-600 dark:text-zinc-400" aria-hidden="true" />
              768px (2c)
            </span>
            <span className="text-slate-300 dark:text-zinc-700">|</span>
            <span className="inline-flex items-center gap-1">
              <Monitor className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              1280px (3c+)
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/90 dark:bg-zinc-950/90 p-4 sm:p-6 shadow-inner"
          >
            {activeView === 'sitemap' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 px-4 py-2 bg-slate-100/80 dark:bg-zinc-950/80">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                      SHELL WIREFRAME · FLOATING SIDEBAR + LIGHT/DARK SWITCHER
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">DETACHED</span>
                  </div>

                  <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-4 rounded-xl border border-dashed border-emerald-400/60 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-500/5 p-3 space-y-2.5 flex flex-col justify-between">
                      <div className="space-y-2">
                        <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">[FLOATING SIDEBAR CAPSULE]</p>
                        <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2 font-mono text-[10px] text-slate-600 dark:text-zinc-300">
                          Brand · Collapse Toggle · [ROLL NO]
                        </div>
                        <div className="space-y-1 font-mono text-[10px]">
                          {['Home (Active)', 'Marketplace (14)', 'Wallet', 'My Sessions', 'Mentor Desk'].map((item, i) => (
                            <div
                              key={item}
                              className={`rounded-md px-2 py-1 border ${
                                i === 0
                                  ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-slate-500 dark:text-zinc-400'
                              }`}
                            >
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg border border-dashed border-amber-400/60 dark:border-amber-500/40 bg-amber-50/50 dark:bg-amber-500/5 p-2 font-mono text-[10px] text-amber-800 dark:text-amber-300">
                        [CONTROLS] Light/Dark · Acting as ▾ · 10 cr · Reset
                      </div>
                    </div>

                    <div className="lg:col-span-8 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 flex flex-col justify-between gap-2">
                      <p className="font-mono text-[11px] font-bold text-slate-700 dark:text-zinc-200">[FLUID MAIN WORKSPACE · COLLAPSE-AWARE]</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10px] text-slate-600 dark:text-zinc-300">
                        <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2.5">Desktop: Fixed Floating Left Rail (272px / 88px)</div>
                        <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2.5">Mobile (&lt;1024px): Top Bar + Floating Bottom Dock</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400 text-center">
                        ScrollProgressBar + Smooth AnimatePresence Transitions
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5 Hash-Routed Pages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {[
                    { tab: 'home', tag: '#home', name: 'Homepage', desc: 'Hero, peer circle, rules & wireframes' },
                    { tab: 'marketplace', tag: '#marketplace', name: 'Marketplace', desc: 'Search, Category/Level, Sort, 14+ offers' },
                    { tab: 'wallet', tag: '#wallet', name: 'Credit Wallet', desc: 'Derived balance, running ledger, CSV' },
                    { tab: 'sessions', tag: '#sessions', name: 'My Sessions', desc: 'Status tabs, 2h refund modal, 1–5★' },
                    { tab: 'mentor', tag: '#mentor', name: 'Mentor Desk', desc: 'Offer builder, My Offers, bookings' },
                  ].map((node) => (
                    <button
                      key={node.tab}
                      type="button"
                      onClick={() => onNavigate(node.tab)}
                      className="text-left group rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3.5 hover:border-emerald-500 dark:hover:border-emerald-400 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          {node.tag}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                        {node.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {node.desc}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-dashed border-emerald-300 dark:border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-500/10 p-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-emerald-800 dark:text-emerald-300">
                  <span className="inline-flex items-center gap-2">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    [PERSISTENCE] localStorage(&quot;skillswap_v1&quot;, &quot;skillswap_member&quot;, &quot;skillswap_theme&quot;)
                  </span>
                  <span>Multi-tab sync · 30s real-clock refresh</span>
                </div>
              </div>
            )}

            {activeView === 'marketplace' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-8 space-y-3">
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-3.5 bg-white dark:bg-zinc-900">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">[CONTROL RAIL — 4 SIMULTANEOUS FILTERS]</p>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">Result count + Clear</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                      <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2 bg-slate-50 dark:bg-zinc-950">Search (Title/Mentor)</div>
                      <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2 bg-slate-50 dark:bg-zinc-950">Category Select</div>
                      <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2 bg-slate-50 dark:bg-zinc-950">Level Select</div>
                      <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2 bg-slate-50 dark:bg-zinc-950">Sort (Cost/Rating)</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-3.5 bg-white dark:bg-zinc-900">
                    <p className="font-mono text-[11px] font-bold text-slate-700 dark:text-zinc-200 mb-2.5">[RESPONSIVE PEER CARD GRID — 1 / 2 / 3 COLUMNS]</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { title: 'O01 · Python Basics', badge: '3 open slots', cta: '[Book Session]' },
                        { title: 'O05 · Figma UI Design', badge: 'Your offer', cta: '[Own Offer Guard]' },
                        { title: 'O08 · Japanese Hiragana', badge: 'Fully Booked', cta: '[Disabled CTA]' },
                      ].map((c) => (
                        <div key={c.title} className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-3 space-y-2 font-mono text-[11px]">
                          <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                            <span>Category</span>
                            <span className="text-amber-700 dark:text-amber-300">{c.badge}</span>
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white">{c.title}</div>
                          <div className="text-slate-500 dark:text-zinc-400">Mentor Avatar · Min · Cr · ★</div>
                          <div className="rounded-lg border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/10 text-center py-1.5 text-emerald-700 dark:text-emerald-300">
                            {c.cta}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 rounded-xl border border-dashed border-amber-400/60 dark:border-amber-500/35 bg-amber-50/40 dark:bg-amber-500/5 p-4 space-y-3">
                  <p className="font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300">[BOOKING PANEL MODAL]</p>
                  <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2.5 font-mono text-[11px] text-slate-700 dark:text-zinc-200 text-center">
                    Cost | Current | Balance After
                  </div>
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="border border-emerald-300 dark:border-emerald-500/40 rounded-lg p-2.5 text-emerald-800 dark:text-emerald-300 flex justify-between bg-emerald-50 dark:bg-emerald-500/10">
                      <span>◉ Slot A</span><span>[Open]</span>
                    </div>
                    <div className="border border-amber-300 dark:border-amber-500/40 rounded-lg p-2.5 text-amber-800 dark:text-amber-300 flex justify-between bg-amber-50 dark:bg-amber-500/10">
                      <span>○ Slot B (selectable)</span><span>[Taken]</span>
                    </div>
                    <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 text-slate-500 dark:text-zinc-400 flex justify-between bg-white dark:bg-zinc-900">
                      <span>○ Slot C (selectable)</span><span>[Past]</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-600 dark:bg-emerald-500 p-2.5 text-center font-mono text-[11px] font-bold text-white">
                    [Confirm Booking -&gt; 7-Step Guard]
                  </div>
                </div>
              </div>
            )}

            {activeView === 'ledger' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-4 bg-white dark:bg-zinc-900">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                      <Cpu className="h-4 w-4" /> 1. BOOKING EVENT
                    </div>
                    <p className="mt-2 text-slate-600 dark:text-zinc-300">Atomic write in localStorage:</p>
                    <p className="mt-1.5 text-rose-600 dark:text-rose-400">- Session (SS-XXXXXX, Booked)</p>
                    <p className="text-rose-600 dark:text-rose-400">- Ledger (&quot;booking&quot;, -cost)</p>
                  </div>
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-4 bg-white dark:bg-zinc-900">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold">
                      <Shield className="h-4 w-4" /> 2. CANCELLATION EVENT
                    </div>
                    <p className="mt-2 text-slate-600 dark:text-zinc-300">2-Hour Rule Check:</p>
                    <p className="mt-1.5 text-emerald-700 dark:text-emerald-400">&ge; 2h: 100% refund + reopen slot</p>
                    <p className="text-amber-700 dark:text-amber-300">&lt; 2h: floor(50%) + forfeit recorded</p>
                  </div>
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-4 bg-white dark:bg-zinc-900">
                    <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-bold">
                      <CheckCircle2 className="h-4 w-4" /> 3. COMPLETION EVENT
                    </div>
                    <p className="mt-2 text-slate-600 dark:text-zinc-300">Only mentor, only after startAt:</p>
                    <p className="mt-1.5 text-emerald-700 dark:text-emerald-400">- Session status = Completed</p>
                    <p className="text-emerald-700 dark:text-emerald-400">- Ledger (&quot;earning&quot;, +cost)</p>
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/10 p-3.5 text-center font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  CONSERVATION: SUM(all member balances) + Held(Booked) + Forfeited(Late Cancel) = 10 &times; Members
                </div>
              </div>
            )}

            {activeView === 'lifecycle' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-4 space-y-3 bg-white dark:bg-zinc-900">
                  <p className="text-sky-700 dark:text-sky-300 font-bold flex items-center gap-2">
                    <Workflow className="h-4 w-4" /> [MY SESSIONS WIREFRAME]
                  </p>
                  <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-2.5 text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950">
                    Tabs: [All] [Booked] [Completed] [Cancelled]
                  </div>
                  <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-3 space-y-1.5 text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950">
                    <div className="flex justify-between">
                      <span className="text-slate-900 dark:text-white font-semibold">SS-XXXXXX · Skill</span>
                      <span className="text-sky-700 dark:text-sky-300">[Booked]</span>
                    </div>
                    <div className="text-slate-500 dark:text-zinc-400">Mentor · Start Time · Cost</div>
                    <div className="text-rose-600 dark:text-rose-400 pt-1">[Cancel -&gt; Refund Preview Modal]</div>
                  </div>
                  <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-3 space-y-1.5 text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950">
                    <div className="flex justify-between">
                      <span className="text-slate-900 dark:text-white font-semibold">SS-SEED07 · Completed</span>
                      <span className="text-emerald-700 dark:text-emerald-400">[Completed]</span>
                    </div>
                    <div className="text-amber-700 dark:text-amber-300">[1★] [2★] [3★] [4★] [5★] (One-time lock)</div>
                  </div>
                </div>

                <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-4 space-y-3 bg-white dark:bg-zinc-900">
                  <p className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-2">
                    <Lock className="h-4 w-4" /> [MENTOR DESK WIREFRAME]
                  </p>
                  <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-3 space-y-1.5 text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950">
                    <p className="text-slate-900 dark:text-white font-semibold">Create Offer Form</p>
                    <p className="text-slate-500 dark:text-zinc-400">Title (&le;80) · Category · Level · 30/60m · 1–5 cr</p>
                    <p className="text-emerald-700 dark:text-emerald-400">Slot Builder (&gt;now, &le;7d, zero mentor overlap)</p>
                  </div>
                  <div className="border border-slate-200 dark:border-zinc-800 rounded-lg p-3 space-y-1.5 text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-950">
                    <p className="text-slate-900 dark:text-white font-semibold">My Offers &amp; Booking Queue</p>
                    <p className="text-slate-500 dark:text-zinc-400">Sorted earliest startAt first</p>
                    <p className="text-emerald-700 dark:text-emerald-400">[Mark completed] enabled only when now &gt; startAt</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
