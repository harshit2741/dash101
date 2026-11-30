import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Radar, SlidersHorizontal, Boxes, ListChecks, Workflow, Users, Timer, Siren, Gauge,
  Search, Bell, Presentation, Sun, Moon, TriangleAlert, Hourglass, ShieldAlert, Clock, ArrowRight, CircleCheck,
  FlaskConical, Info, X, Menu, PlayCircle, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useStore, PERSONA_HOME } from '../store.jsx';
import { Logo, Segmented, TypeBadge, Src, SrcLegend } from './ui.jsx';
import { fmt } from '../lib/util.js';

export const NAV = {
  leadership: {
    label: 'Leadership',
    groups: [
      { label: 'Command', items: [{ id: 'command', label: 'Command Center', icon: Radar }] },
      { label: 'Strategy', items: [
        { id: 'impact', label: 'Impact Simulator', icon: SlidersHorizontal },
        { id: 'modules', label: 'Architecture & Scale', icon: Boxes },
      ] },
    ],
  },
  operations: {
    label: 'Operations',
    groups: [
      { label: 'Execute', items: [
        { id: 'queue', label: 'Work Queue', icon: ListChecks, count: 'breach' },
        { id: 'pipeline', label: 'Journey Pipeline', icon: Workflow },
      ] },
      { label: 'Network', items: [{ id: 'stakeholders', label: 'Stakeholder Scorecard', icon: Users }] },
    ],
  },
  risk: {
    label: 'Risk',
    groups: [
      { label: 'Compliance', items: [
        { id: 'roc', label: 'ROC Statutory Clock', icon: Timer, count: 'roc' },
        { id: 'escalation', label: 'Escalation Engine', icon: Siren },
      ] },
      { label: 'Governance', items: [{ id: 'kpis', label: 'KPI Library', icon: Gauge }] },
    ],
  },
};
export const PAGE_LABEL = Object.fromEntries(
  Object.values(NAV).flatMap((p) => p.groups.flatMap((g) => g.items.map((i) => [i.id, i.label]))),
);

export function Sidebar() {
  const { page, go, persona, openCases } = useStore();
  const counts = useMemo(() => ({
    breach: openCases.filter((c) => c.breachSoon).length,
    roc: openCases.filter((c) => c.type === 'ROC' && c.age > 30).length,
  }), [openCases]);
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Logo /></div>
        <div>
          <div className="brand-name">Sentinel <span>CT</span></div>
          <div className="brand-sub">Post-disbursement control tower</div>
        </div>
      </div>

      <Segmented
        value={persona}
        onChange={(p) => go(PERSONA_HOME[p])}
        options={Object.entries(NAV).map(([k, v]) => ({ value: k, label: v.label }))}
      />

      {NAV[persona].groups.map((g) => (
        <nav className="nav-group" key={g.label}>
          <div className="nav-label">{g.label}</div>
          {g.items.map((it) => (
            <button key={it.id} className={`nav-item ${page === it.id ? 'on' : ''}`} onClick={() => go(it.id, it.id === 'queue' ? {} : undefined)} title={it.label}>
              <it.icon size={20} />
              <span>{it.label}</span>
              {it.count && counts[it.count] > 0 && <span className="count">{counts[it.count]}</span>}
            </button>
          ))}
        </nav>
      ))}

      <div className="side-widget glass">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <FlaskConical size={20} style={{ color: 'var(--c-amber)', flex: 'none', marginTop: 2 }} />
          <div>
            <div className="big">Prototype data</div>
            <div className="lbl">Day-1 view after go-live. Case figures as given; everything else modelled and reconciled to them. Not a live system.</div>
          </div>
        </div>
        <SrcLegend compact />
        <div className="sync-list">
          <div className="sync-h">Target feed schedule <Src kind="assume" /></div>
          <div><div className="v mono">06:45</div><div className="k">Vahan pull</div></div>
          <div><div className="v mono">06:30</div><div className="k">MCA V3 index</div></div>
          <div><div className="v mono">06:52</div><div className="k">Dealer DMS</div></div>
          <div><div className="v mono">LOS/LMS</div><div className="k">Event-driven</div></div>
        </div>
      </div>
    </aside>
  );
}

function Alerts({ onClose }) {
  const { openCases, go, setOpenCaseId } = useStore();
  const roc = openCases.filter((c) => c.type === 'ROC');
  const items = [
    { ic: ShieldAlert, col: 'var(--c-red)', t: `${roc.filter((c) => c.age > 120).length} ROC charges past day 120`, d: 'Routine route closed · condonation via Regional Director (CHG-8) is discretionary', act: () => go('roc') },
    { ic: TriangleAlert, col: 'var(--c-amber)', t: `${roc.filter((c) => c.age >= 23 && c.age <= 30).length} ROC charges cross the 30-day line this week`, d: 's.78 pack prepared at D25 · charge-holder can file from D31', act: () => go('roc') },
    { ic: Hourglass, col: 'var(--c-cyan)', t: `${openCases.filter((c) => c.breachSoon).length} cases carry a rule-based risk flag`, d: 'Risk points ≥ 70 and ≤ 7 days to expected date (RC) or day 30 (ROC)', act: () => go('queue', { view: 'breach' }) },
    { ic: Clock, col: 'var(--c-violet)', t: `${openCases.filter((c) => c.owner === 'Dealer' && c.age > 30).length} dealer-owned cases past 30 days`, d: 'Weekly dealer review pack generated', act: () => go('stakeholders') },
  ];
  const top = [...openCases].sort((a, b) => b.risk - a.risk || b.age - a.age)[0];
  return (
    <div className="popover" onClick={(e) => e.stopPropagation()}>
      <div className="ph">Alerts <span className="pill">Day-1 view · illustrative</span></div>
      {items.map((a, i) => (
        <div key={i} className="alert" onClick={() => { a.act(); onClose(); }}>
          <div className="ic" style={{ background: `color-mix(in srgb, ${a.col} 15%, transparent)`, color: a.col }}><a.ic size={17} /></div>
          <div><div className="t">{a.t}</div><div className="d">{a.d}</div></div>
        </div>
      ))}
      {top && (
        <div className="alert" onClick={() => { setOpenCaseId(top.id); onClose(); }}>
          <div className="ic" style={{ background: 'var(--red-soft)', color: 'var(--c-red)' }}><Siren size={17} /></div>
          <div><div className="t">Highest-risk case: {top.id}</div><div className="d">{top.customer} · {top.age} days · {top.blocker}</div></div>
        </div>
      )}
    </div>
  );
}

export function Topbar() {
  const { page, persona, theme, setTheme, typeFilter, setTypeFilter, setPaletteOpen, present, setPresent, bannerOpen, setBannerOpen, demoStep, setDemoStep, go } = useStore();
  const [bell, setBell] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setBell(false); };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, []);

  const togglePresent = () => {
    const next = !present;
    setPresent(next);
    try {
      if (next && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      if (!next && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* fullscreen not allowed */ }
  };

  return (
    <header className="topbar">
      <div className="crumbs"><span>{NAV[persona].label}</span> <span>/</span> <b>{PAGE_LABEL[page]}</b></div>
      <button className="pill proto" onClick={() => setBannerOpen(!bannerOpen)} title="Prototype on case figures · not a live system">
        <FlaskConical size={13} /> Prototype · Day-1 view
      </button>
      <div className="top-actions">
        <Segmented size="sm" value={typeFilter} onChange={setTypeFilter}
          options={[{ value: 'ALL', label: 'All obligations' }, { value: 'RC', label: 'RC' }, { value: 'ROC', label: 'ROC' }]} />
        <div className="asof"><b>26 Nov 2026</b><span>snapshot · 07:00 IST</span></div>
        <button className="tbtn" onClick={() => setPaletteOpen(true)} aria-label="Search (Ctrl+K)"><Search size={16} /><span className="kbd">⌘K</span></button>
        <div ref={ref} style={{ position: 'relative' }}>
          <button className="tbtn icon" onClick={() => setBell((b) => !b)} aria-label="Alerts"><Bell size={17} /><span className="badge-dot" /></button>
          {bell && <Alerts onClose={() => setBell(false)} />}
        </div>
        <button className={`tbtn demo ${demoStep !== null ? 'on' : ''}`} onClick={() => { if (demoStep === null) { setTheme('light'); setDemoStep(0); go(DEMO[0].page); } else setDemoStep(null); }}>
          <PlayCircle size={16} /><span className="lbl">{demoStep !== null ? 'Exit demo' : 'Guided demo'}</span>
        </button>
        <button className="tbtn primary present-btn" onClick={togglePresent}><Presentation size={16} /><span className="lbl">{present ? 'Exit' : 'Present'}</span></button>
        <button className="tbtn icon" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>
      </div>
    </header>
  );
}

export function Palette() {
  const { paletteOpen, setPaletteOpen, cases, go, setOpenCaseId } = useStore();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(true); }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [setPaletteOpen]);
  useEffect(() => { if (paletteOpen) { setQ(''); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [paletteOpen]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const pages = Object.entries(PAGE_LABEL).filter(([, l]) => !s || l.toLowerCase().includes(s)).map(([id, l]) => ({ kind: 'page', id, label: l }));
    const cs = s.length < 2 ? [] : cases.filter((c) => !c.resolved && (c.id.toLowerCase().includes(s) || c.customer.toLowerCase().includes(s) || c.dealer.toLowerCase().includes(s) || c.model.toLowerCase().includes(s))).slice(0, 8).map((c) => ({ kind: 'case', id: c.id, c }));
    return [...cs, ...pages];
  }, [q, cases]);

  if (!paletteOpen) return null;
  const choose = (r) => {
    if (!r) return;
    if (r.kind === 'page') go(r.id, r.id === 'queue' ? {} : undefined);
    else setOpenCaseId(r.id);
    setPaletteOpen(false);
  };
  return (
    <>
      <div className="overlay" onClick={() => setPaletteOpen(false)} />
      <div className="palette">
        <input ref={inputRef} value={q} placeholder="Search case ID, customer, dealer code or a page…"
          onChange={(e) => { setQ(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
            if (e.key === 'Enter') choose(results[idx]);
          }} />
        <div className="res">
          {results.some((r) => r.kind === 'case') && <div className="grp">Cases</div>}
          {results.map((r, i) => r.kind === 'case' && (
            <button key={r.id} className={`it ${i === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => choose(r)}>
              <TypeBadge type={r.c.type} /><b className="mono" style={{ fontSize: 13 }}>{r.c.id}</b> {r.c.customer}
              <span className="meta">{r.c.age}d · {r.c.blocker}</span>
            </button>
          ))}
          <div className="grp">Go to</div>
          {results.map((r, i) => r.kind === 'page' && (
            <button key={r.id} className={`it ${i === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => choose(r)}>
              <ArrowRight size={15} /> {r.label}
            </button>
          ))}
          {!results.length && <div className="empty">No matches</div>}
        </div>
      </div>
    </>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts">
      {toasts.map((t) => <div key={t.id} className="toast"><CircleCheck size={18} />{t.text}</div>)}
    </div>
  );
}

export function Footer() {
  const { openCases } = useStore();
  return (
    <footer className="foot">
      <span>Sentinel CT · prototype for the Cerebro 15.0 MBFSI case · {fmt(openCases.length)} open obligations in view · modelled data reconciled to case figures · not a live system</span>
      <div className="links"><span>Case figures as given</span><span>Other figures modelled</span><span>Statutory windows: Companies Act 2013, s.77–78</span></div>
    </footer>
  );
}

export function Banner() {
  const { bannerOpen, setBannerOpen } = useStore();
  if (!bannerOpen) return null;
  return (
    <div className="banner" role="note">
      <Info size={18} className="bi" />
      <div className="bt">
        <b>Prototype · Day-1 view after go-live.</b> Built on the Cerebro case figures; every other number is modelled and reconciled to them. Not a live system. Architecture is live-ready.
        <SrcLegend compact />
      </div>
      <button className="tbtn icon" onClick={() => setBannerOpen(false)} aria-label="Hide banner"><X size={16} /></button>
    </div>
  );
}

const TABS = [
  { id: 'command', label: 'Command', icon: Radar },
  { id: 'queue', label: 'Queue', icon: ListChecks },
  { id: 'roc', label: 'ROC clock', icon: Timer },
  { id: 'impact', label: 'Impact', icon: SlidersHorizontal },
];

export function MobileNav() {
  const { page, go } = useStore();
  const [more, setMore] = useState(false);
  const inTabs = TABS.some((t) => t.id === page);
  return (
    <>
      <nav className="tabbar" aria-label="Screens">
        {TABS.map((t) => (
          <button key={t.id} className={page === t.id ? 'on' : ''} onClick={() => { go(t.id, t.id === 'queue' ? {} : undefined); setMore(false); }}>
            <t.icon size={20} /><span>{t.label}</span>
          </button>
        ))}
        <button className={!inTabs || more ? 'on' : ''} onClick={() => setMore((m) => !m)} aria-expanded={more}>
          <Menu size={20} /><span>{inTabs ? 'More' : PAGE_LABEL[page].split(' ')[0]}</span>
        </button>
      </nav>
      {more && (
        <>
          <div className="overlay" onClick={() => setMore(false)} />
          <div className="sheet" role="dialog" aria-label="All screens">
            {Object.values(NAV).map((p) => (
              <div key={p.label}>
                <div className="nav-label">{p.label}</div>
                <div className="sheet-grid">
                  {p.groups.flatMap((g) => g.items).map((it) => (
                    <button key={it.id} className={`nav-item ${page === it.id ? 'on' : ''}`} onClick={() => { go(it.id, it.id === 'queue' ? {} : undefined); setMore(false); }}>
                      <it.icon size={18} /><span>{it.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

// Guided demo for judges: a fixed rail through the story, so a live demo never gets lost
export const DEMO = [
  { page: 'command', title: 'One book, Day-1 view', say: 'Every financed vehicle tracked from disbursement to a closed RC or ROC obligation: 1,965 open today (1,850 RC + 115 ROC, case data). Tags show what is case data, statute, modelled or an assumption. Hover a number to see how it is built.' },
  { page: 'command', anchor: 'two-clocks', title: 'Two clocks', say: 'RC has no legal deadline, so each case is measured against an expected registration date by cause and state: a forecast. ROC runs on the statutory 30-day clock: a legal deadline.' },
  { page: 'queue', preset: { view: 'breach' }, title: 'One queue, one owner per case', say: 'Ranked by a rule-based risk flag. It is a fixed formula, not a trained model; machine learning comes later, once there is outcome data to train on.' },
  { page: 'queue', preset: { view: 'breach' }, openTop: true, title: 'The case panel', say: 'Owner, next action, blocker, documents, expected registration date and the full audit trail, all in one panel.' },
  { page: 'roc', title: 'ROC statutory clock', say: 'Day 25: Sentinel prepares the charge-holder pack. Day 31: once the borrower has missed its 30-day window, MBFSI files under s.78, and the Registrar gives the company 14 days\' notice. Day 120 ends the routine filing route; after it, condonation is discretionary and the security is exposed in insolvency.' },
  { page: 'escalation', title: 'Less work, not more', say: 'Today\'s actions split into automatic and human, against the cases on manual follow-up today. RC stops at L3 unless a risk trigger applies; only ROC goes to the CRO office by default.' },
  { page: 'impact', title: 'Impact, with the workings shown', say: 'Move a lever and every output traces to a formula. Baselines are case data; coefficients are assumptions until the pilot replaces them.' },
  { page: 'modules', title: 'One engine, more obligations later', say: 'RC and ROC are Wave 1. The other modules are outside the case scope and only show that the same engine extends.' },
];

export function GuidedDemo() {
  const { demoStep, setDemoStep, go, setOpenCaseId, openCases } = useStore();
  const step = demoStep === null ? null : DEMO[demoStep];

  const goStep = (i) => {
    const st = DEMO[i];
    setDemoStep(i);
    setOpenCaseId(null);
    go(st.page, st.preset);
    if (st.openTop) {
      const top = [...openCases].filter((c) => c.breachSoon && c.type === 'RC').sort((a, b) => b.risk - a.risk)[0];
      if (top) setTimeout(() => setOpenCaseId(top.id), 350);
    }
    if (st.anchor) setTimeout(() => document.getElementById(st.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 400);
  };

  useEffect(() => {
    if (demoStep === null) return undefined;
    const h = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && demoStep < DEMO.length - 1) goStep(demoStep + 1);
      if (e.key === 'ArrowLeft' && demoStep > 0) goStep(demoStep - 1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  if (!step) return null;
  return (
    <div className="demo-card" role="region" aria-label="Guided demo">
      <div className="dh">
        <span className="eyebrow">Guided demo · {demoStep + 1} / {DEMO.length}</span>
        <button className="tbtn icon" onClick={() => { setDemoStep(null); setOpenCaseId(null); }} aria-label="Exit demo"><X size={15} /></button>
      </div>
      <div className="dt">{step.title}</div>
      <p>{step.say}</p>
      <div className="dprog">{DEMO.map((_, i) => <i key={i} className={i <= demoStep ? 'on' : ''} />)}</div>
      <div className="dbtns">
        <button className="btn sm" disabled={demoStep === 0} onClick={() => goStep(demoStep - 1)}><ChevronLeft size={15} /> Back</button>
        {demoStep < DEMO.length - 1
          ? <button className="btn sm mint" onClick={() => goStep(demoStep + 1)}>Next <ChevronRight size={15} /></button>
          : <button className="btn sm mint" onClick={() => { setDemoStep(null); go('command'); }}>Finish</button>}
      </div>
    </div>
  );
}
