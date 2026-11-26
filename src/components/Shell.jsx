import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Radar, SlidersHorizontal, Boxes, ListChecks, Workflow, Users, Timer, Siren, Gauge,
  Search, Bell, Presentation, Sun, Moon, TriangleAlert, Hourglass, ShieldAlert, Clock, ArrowRight, CircleCheck,
} from 'lucide-react';
import { useStore, PERSONA_HOME } from '../store.jsx';
import { Logo, Ring, Segmented, TypeBadge } from './ui.jsx';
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
  const auto = Math.round((openCases.filter((c) => c.autoVerified).length / Math.max(1, openCases.length)) * 100);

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
        <div className="row">
          <Ring value={auto} size={62}><span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>{auto}%</span></Ring>
          <div>
            <div className="big">Auto-reconciled</div>
            <div className="lbl">Open items whose status was confirmed from source today</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 12.5, color: 'var(--c-mint)', fontWeight: 600 }}>
              <span className="dot pulse" /> Feeds healthy
            </div>
          </div>
        </div>
        <div className="sync-list">
          <div><div className="v mono">06:45</div><div className="k">Vahan pull</div></div>
          <div><div className="v mono">06:30</div><div className="k">MCA V3 index</div></div>
          <div><div className="v mono">06:52</div><div className="k">Dealer DMS</div></div>
          <div><div className="v mono">LOS/LMS</div><div className="k">Real-time</div></div>
        </div>
      </div>
    </aside>
  );
}

function Alerts({ onClose }) {
  const { openCases, go, setOpenCaseId } = useStore();
  const roc = openCases.filter((c) => c.type === 'ROC');
  const items = [
    { ic: ShieldAlert, col: 'var(--c-red)', t: `${roc.filter((c) => c.age > 120).length} ROC charges need condonation`, d: 'Beyond 120 days · CHG-8 to Regional Director', act: () => go('roc') },
    { ic: TriangleAlert, col: 'var(--c-amber)', t: `${roc.filter((c) => c.age >= 23 && c.age <= 30).length} ROC charges cross the 30-day line this week`, d: 'Section 78 filing pack ready for review', act: () => go('roc') },
    { ic: Hourglass, col: 'var(--c-cyan)', t: `${openCases.filter((c) => c.breachSoon).length} cases predicted to breach SLA in 7 days`, d: 'Risk score ≥ 70 and inside the SLA window', act: () => go('queue', { view: 'breach' }) },
    { ic: Clock, col: 'var(--c-violet)', t: `${openCases.filter((c) => c.owner === 'Dealer' && c.age > 30).length} dealer-owned cases past 30 days`, d: 'Weekly dealer review pack generated', act: () => go('stakeholders') },
  ];
  const top = [...openCases].sort((a, b) => b.risk - a.risk || b.age - a.age)[0];
  return (
    <div className="popover" onClick={(e) => e.stopPropagation()}>
      <div className="ph">Alerts <span className="pill live"><span className="dot" /> live</span></div>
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
  const { page, persona, theme, setTheme, typeFilter, setTypeFilter, setPaletteOpen, present, setPresent } = useStore();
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
      <div className="crumbs">{NAV[persona].label} <span>/</span> <b>{PAGE_LABEL[page]}</b></div>
      <span className="pill live"><span className="dot pulse" /> Live book</span>
      <div className="top-actions">
        <Segmented size="sm" value={typeFilter} onChange={setTypeFilter}
          options={[{ value: 'ALL', label: 'All obligations' }, { value: 'RC', label: 'RC' }, { value: 'ROC', label: 'ROC' }]} />
        <div className="asof"><b>26 Nov 2026</b><span>07:00 IST · T+0</span></div>
        <button className="tbtn" onClick={() => setPaletteOpen(true)}><Search size={16} /><span className="lbl">Search</span><span className="kbd">⌘K</span></button>
        <div ref={ref} style={{ position: 'relative' }}>
          <button className="tbtn icon" onClick={() => setBell((b) => !b)} aria-label="Alerts"><Bell size={17} /><span className="badge-dot" /></button>
          {bell && <Alerts onClose={() => setBell(false)} />}
        </div>
        <button className="tbtn primary" onClick={togglePresent}><Presentation size={16} /><span className="lbl">{present ? 'Exit' : 'Present'}</span></button>
        <div className="segmented sm" style={{ padding: 3 }}>
          <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}><Sun size={14} style={{ verticalAlign: -2 }} /> Light</button>
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}><Moon size={14} style={{ verticalAlign: -2 }} /> Dark</button>
        </div>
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
      <span>Sentinel CT · concept prototype for the Cerebro 15.0 MBFSI case · {fmt(openCases.length)} open obligations in view · all data illustrative</span>
      <div className="links"><span>Case figures as given</span><span>Other figures modelled</span><span>Statutory windows: Companies Act 2013, s.77–78</span></div>
    </footer>
  );
}
