import { useEffect, useMemo, useState } from 'react';
import { ListChecks, Search, Send, Download, ChevronLeft, ChevronRight, ArrowDownUp, Crown, X } from 'lucide-react';
import { useStore } from '../store.jsx';
import { PageHead, Select, TypeBadge, Level, Risk, Src } from '../components/ui.jsx';
import { STATES, RC_BLOCKERS, ROC_BLOCKERS, OWNERS, ESC_LEVELS } from '../data/constants.js';
import { fmt, avg, ageColor } from '../lib/util.js';

const PAGE = 20;
const EMPTY = { q: '', bucket: 'all', state: 'all', blocker: 'all', owner: 'all', esc: 'all', view: 'all' };

export default function WorkQueue() {
  const { scoped, queuePreset, setOpenCaseId, bulkNudge, typeFilter } = useStore();
  const [f, setF] = useState({ ...EMPTY, ...queuePreset });
  const [sort, setSort] = useState({ k: 'risk', dir: -1 });
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState([]);

  useEffect(() => { setF({ ...EMPTY, ...queuePreset }); setPage(0); }, [queuePreset]);
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); setPage(0); };

  const rows = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    let r = scoped.filter((c) => {
      if (q && !(`${c.id} ${c.customer} ${c.dealer} ${c.model} ${c.city}`.toLowerCase().includes(q))) return false;
      if (f.bucket === 'over30' ? c.age <= 30 : f.bucket !== 'all' && c.bucket !== f.bucket) return false;
      if (f.state !== 'all' && c.state !== f.state) return false;
      if (f.blocker !== 'all' && c.blocker !== f.blocker) return false;
      if (f.owner !== 'all' && c.owner !== f.owner) return false;
      if (f.esc !== 'all' && String(c.escalation) !== f.esc) return false;
      if (f.view === 'breach' && !c.breachSoon) return false;
      if (f.view === 'concierge' && !c.concierge) return false;
      if (f.view === 'manual' && !c.manual) return false;
      if (f.view === 'avoidable' && c.nature !== 'avoidable') return false;
      if (f.view === 'pastExpected' && !(c.type === 'RC' && c.daysToSla < 0)) return false;
      return true;
    });
    r = [...r].sort((a, b) => (a[sort.k] > b[sort.k] ? 1 : a[sort.k] < b[sort.k] ? -1 : 0) * sort.dir || b.age - a.age);
    return r;
  }, [scoped, f, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const view = rows.slice(page * PAGE, page * PAGE + PAGE);
  const active = Object.entries(f).filter(([k, v]) => v !== EMPTY[k]);
  const blockers = [...(typeFilter !== 'ROC' ? Object.keys(RC_BLOCKERS) : []), ...(typeFilter !== 'RC' ? Object.keys(ROC_BLOCKERS) : [])];
  const allSel = view.length > 0 && view.every((c) => sel.includes(c.id));

  const th = (k, label, cls = '') => (
    <th className={`sortable ${cls}`} onClick={() => setSort((s) => ({ k, dir: s.k === k ? -s.dir : -1 }))}>
      {label} {sort.k === k ? (sort.dir < 0 ? '↓' : '↑') : <ArrowDownUp size={11} style={{ opacity: 0.4 }} />}
    </th>
  );

  const exportCsv = () => {
    const cols = ['id', 'type', 'customer', 'tier', 'model', 'loan', 'state', 'city', 'rto', 'dealer', 'age', 'stageName', 'blocker', 'owner', 'escalation', 'risk', 'touchpoints', 'manual'];
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...rows.map((c) => cols.map((k) => esc(c[k])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `sentinel-queue-${rows.length}.csv`;
    a.click();
  };

  return (
    <div className="page">
      <PageHead icon={ListChecks} eyebrow="Operations · Execute" title="Work Queue" soft={`${fmt(rows.length)} cases`}
        lede="One queue for RC and ROC, ranked by rule-based risk points. Switch the view to 'Risk-flagged' to work the cases most likely to miss their date next. Click any row for the full case."
        right={<>
          <button className="btn" onClick={exportCsv}><Download size={15} /> Export CSV</button>
          <button className="btn mint" disabled={!sel.length} onClick={() => { bulkNudge(sel); setSel([]); }}><Send size={15} /> Nudge {sel.length || ''} selected</button>
        </>} />

      <div className="grid g-4">
        {[
          ['In view', fmt(rows.length), 'var(--c-violet)'],
          ['Past 30 days', fmt(rows.filter((c) => c.age > 30).length), 'var(--c-amber)'],
          ['Risk-flagged · 7 d', fmt(rows.filter((c) => c.breachSoon).length), 'var(--c-red)'],
          ['Average risk points', rows.length ? Math.round(avg(rows, 'risk')) : '–', 'var(--c-cyan)'],
        ].map(([k, v, col]) => (
          <div key={k} className="mini glass"><div className="k">{k}</div><div className="v" style={{ color: col }}>{v}</div></div>
        ))}
      </div>

      <section className="card glass">
        <div className="toolbar">
          <div className="search"><Search size={16} /><input value={f.q} onChange={(e) => set('q')(e.target.value)} placeholder="Case ID, customer, dealer, model…" aria-label="Search cases" /></div>
          <Select label="View" value={f.view} onChange={set('view')} options={[{ value: 'all', label: 'All cases' }, { value: 'breach', label: 'Risk-flagged (7 d)' }, { value: 'pastExpected', label: 'RC past expected date' }, { value: 'avoidable', label: 'Avoidable blockers (modelled)' }, { value: 'concierge', label: 'Signature concierge' }, { value: 'manual', label: 'Manual follow-up' }]} />
          <Select label="Ageing" value={f.bucket} onChange={set('bucket')} options={[{ value: 'all', label: 'Any age' }, { value: '0-15', label: '0–15 d' }, { value: '16-30', label: '16–30 d' }, { value: '31-60', label: '31–60 d' }, { value: '60+', label: '> 60 d' }, { value: 'over30', label: '> 30 d' }]} />
          <Select label="State" value={f.state} onChange={set('state')} options={[{ value: 'all', label: 'All states' }, ...STATES.map((s) => ({ value: s.code, label: s.name }))]} />
          <Select label="Blocker" value={f.blocker} onChange={set('blocker')} options={[{ value: 'all', label: 'Any blocker' }, ...blockers]} />
          <Select label="Owner" value={f.owner} onChange={set('owner')} options={[{ value: 'all', label: 'Any owner' }, ...Object.keys(OWNERS)]} />
          <Select label="Escalation" value={f.esc} onChange={set('esc')} options={[{ value: 'all', label: 'Any level' }, ...ESC_LEVELS.map((e, i) => ({ value: String(i), label: `${e.level} · ${e.name}` }))]} />
          {active.length > 0 && <button className="chip ghost" onClick={() => { setF(EMPTY); setPage(0); }}><X size={13} /> Clear {active.length}</button>}
          <span style={{ marginLeft: 'auto' }}><Src kind="model" /></span>
        </div>

        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ width: 36 }}><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? sel.filter((id) => !view.some((c) => c.id === id)) : [...new Set([...sel, ...view.map((c) => c.id)])])} /></th>
                <th>Case</th>
                <th>Customer</th>
                {th('age', 'Age')}
                <th>Stage · blocker</th>
                <th>Next owner</th>
                {th('escalation', 'Esc.')}
                {th('risk', 'Risk pts')}
                {th('touchpoints', 'Touches', 'r')}
              </tr>
            </thead>
            <tbody>
              {view.map((c) => (
                <tr key={c.id} className={sel.includes(c.id) ? 'sel' : ''} onClick={() => setOpenCaseId(c.id)}>
                  <td onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={sel.includes(c.id)} onChange={() => setSel((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))} /></td>
                  <td><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><TypeBadge type={c.type} /><b className="mono" style={{ fontSize: 12.5 }}>{c.id}</b></div><div className="sub">{c.city} · {c.dealer}</div></td>
                  <td><div style={{ fontWeight: 600 }}>{c.customer}</div><div className="sub">{c.model} · <span className={`tier ${c.tier}`}>{c.tier === 'Signature' && <Crown size={10} />} {c.tier}</span></div></td>
                  <td><div className="age-cell"><b className="mono" style={{ color: ageColor(c.age), minWidth: 34 }}>{c.age}d</b><div className="track"><div className="fill" style={{ width: `${Math.min(100, (c.age / 120) * 100)}%`, background: ageColor(c.age) }} /><div className="tick" style={{ left: '25%', top: -3, bottom: -3 }} /></div></div></td>
                  <td>{c.stageName}<div className="sub">{c.blocker}</div></td>
                  <td><span className="chip ghost" style={{ padding: '4px 10px' }}><i style={{ width: 7, height: 7, borderRadius: 9, background: OWNERS[c.owner].color }} />{c.owner}</span></td>
                  <td><Level l={c.escalation} /></td>
                  <td><Risk r={c.risk} /></td>
                  <td className="r mono">{c.touchpoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!view.length && <div className="empty">No cases match these filters.</div>}
        </div>
        <div className="pager">
          <span>Showing {rows.length ? page * PAGE + 1 : 0}–{Math.min(rows.length, (page + 1) * PAGE)} of {fmt(rows.length)} · sorted by {sort.k} {sort.dir < 0 ? '↓' : '↑'}</span>
          <div className="btns">
            <button className="btn sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={15} /></button>
            <span className="mono" style={{ alignSelf: 'center', padding: '0 6px' }}>{page + 1} / {pages}</span>
            <button className="btn sm" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}><ChevronRight size={15} /></button>
          </div>
        </div>
      </section>
    </div>
  );
}
