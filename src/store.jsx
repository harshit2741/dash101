import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { generateBook } from './data/generate.js';
import { ESC_LEVELS } from './data/constants.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export const PAGE_PERSONA = {
  command: 'leadership', impact: 'leadership', modules: 'leadership',
  queue: 'operations', pipeline: 'operations', stakeholders: 'operations',
  roc: 'risk', escalation: 'risk', kpis: 'risk',
};
export const PERSONA_HOME = { leadership: 'command', operations: 'queue', risk: 'roc' };

const BOOK = generateBook();

// RC escalation stops at L3 (regional head) unless the case carries a risk trigger
export const maxLevel = (c) => (c.type === 'RC' && !c.riskTrigger ? 3 : 4);

export function StoreProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    // Light by default: dense dark dashboards wash out on projectors
    try { return localStorage.getItem('sentinel-theme') || 'light'; } catch { return 'light'; }
  });
  const [bannerOpen, setBannerOpen] = useState(true);
  const [demoStep, setDemoStep] = useState(null); // guided demo for judges: null = off
  const [page, setPage] = useState('command');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [queuePreset, setQueuePreset] = useState({});
  const [openCaseId, setOpenCaseId] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [cases, setCases] = useState(BOOK.cases);
  const [logs, setLogs] = useState({}); // id -> extra timeline events from actions

  const setTheme = (t) => {
    setThemeState(t);
    try { localStorage.setItem('sentinel-theme', t); } catch { /* storage unavailable */ }
  };

  const toast = useCallback((text) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const go = useCallback((p, preset) => {
    setPage(p);
    if (preset !== undefined) setQueuePreset(preset);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const caseAction = useCallback((id, kind) => {
    const now = Date.now();
    const c = cases.find((x) => x.id === id);
    if (!c) return;
    const n = { ...c };
    let msg = '';
    if (kind === 'nudge') { n.touchpoints += 1; n.lastContact = 0; msg = `${c.concierge ? 'Concierge note queued for RM' : 'WhatsApp nudge sent'} · ${c.id}`; }
    if (kind === 'agent') { n.owner = 'Field agent'; n.touchpoints += 1; msg = `Field agent assigned · ${c.id}`; }
    if (kind === 'escalate') {
      const cap = maxLevel(c);
      if (c.escalation >= cap) { toast(`RC stops at L3 unless there is a risk trigger · ${c.id}`); return; }
      n.escalation = Math.min(cap, c.escalation + 1);
      msg = `Escalated to ${ESC_LEVELS[n.escalation].level} · ${ESC_LEVELS[n.escalation].name} · ${c.id}`;
    }
    if (kind === 's78') {
      n.owner = 'MBFSI Ops'; n.s78Prepared = true;
      msg = c.age > 30 ? `Section 78 pack ready · borrower's window has lapsed, file now · ${c.id}` : `Section 78 pack ready · file from day 31 if the borrower still hasn't · ${c.id}`;
    }
    if (kind === 'resolve') { n.resolved = true; msg = `Marked closed · evidence vaulted · ${c.id}`; }
    setCases((cs) => cs.map((x) => (x.id === id ? n : x)));
    const text = {
      nudge: 'Reminder sent via WhatsApp with secure upload link',
      agent: 'Field agent assigned with 48h SLA',
      escalate: 'Escalated one level; owner notified with case pack',
      s78: 'CHG-1 pre-filled from loan file for charge-holder filing (s.78) · can be filed from day 31; Registrar then gives the company 14 days\' notice',
      resolve: 'Closure verified against source and evidence vaulted',
    }[kind];
    setLogs((l) => ({ ...l, [id]: [...(l[id] || []), { t: now, kind: 'action', text: `${text} · just now` }] }));
    toast(msg);
  }, [cases, toast]);

  const bulkNudge = useCallback((ids) => {
    setCases((cs) => cs.map((c) => (ids.includes(c.id) ? { ...c, touchpoints: c.touchpoints + 1, lastContact: 0 } : c)));
    toast(`${ids.length} reminders queued · concierge cases routed to RMs`);
  }, [toast]);

  const openCases = useMemo(() => cases.filter((c) => !c.resolved), [cases]);
  const scoped = useMemo(() => (typeFilter === 'ALL' ? openCases : openCases.filter((c) => c.type === typeFilter)), [openCases, typeFilter]);

  const value = {
    theme, setTheme, page, go, persona: PAGE_PERSONA[page], typeFilter, setTypeFilter,
    queuePreset, setQueuePreset, openCaseId, setOpenCaseId, paletteOpen, setPaletteOpen,
    present, setPresent, toasts, toast, cases, openCases, scoped, dealers: BOOK.dealers,
    caseAction, bulkNudge, logs, bannerOpen, setBannerOpen, demoStep, setDemoStep,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
