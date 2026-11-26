import { useMemo } from 'react';
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Radar, Layers, ShieldAlert, Hourglass, Hand, Activity, MessagesSquare, CalendarClock, Bot, TrendingDown, Siren, MapPinned, Ban, ArrowUpRight } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, Kpi, Src, BarRow, PageHead, Count, TypeBadge, Risk } from '../components/ui.jsx';
import { CASE_FACTS, BUCKETS, BUCKET_LABEL, STATES, MONTHS_HIST, MONTHS_PROJ } from '../data/constants.js';
import { fmt, pct, countBy, avg, median, ChartColors } from '../lib/chart.js';

const RC_HIST = [1420, 1455, 1490, 1532, 1561, 1608, 1652, 1688, 1724, 1768, 1809, 1850];
const ROC_HIST = [78, 82, 85, 88, 92, 95, 99, 102, 106, 109, 112, 115];
const RC_PROJ = [1850, 1690, 1450, 1210, 1010, 880, 790];
const ROC_PROJ = [115, 92, 66, 46, 33, 26, 22];

export function useBookStats(list) {
  return useMemo(() => {
    const rc = list.filter((c) => c.type === 'RC');
    const roc = list.filter((c) => c.type === 'ROC');
    const tracked = (rc.length ? CASE_FACTS.RC.tracked : 0) + (roc.length ? CASE_FACTS.ROC.tracked : 0);
    return {
      n: list.length, rc, roc, tracked,
      pend: tracked ? (list.length / tracked) * 100 : 0,
      over30: list.filter((c) => c.age > 30).length,
      over60: list.filter((c) => c.age > 60).length,
      breach: list.filter((c) => c.breachSoon).length,
      manual: list.filter((c) => c.manual).length,
      tp: avg(list, 'touchpoints'),
      med: median(list.map((c) => c.age)),
      auto: list.filter((c) => c.autoVerified).length,
      rocLate: roc.filter((c) => c.age > 30).length,
      rocAdv: roc.filter((c) => c.age > 60).length,
    };
  }, [list]);
}

export default function CommandCenter() {
  const { scoped, openCases, typeFilter, setTypeFilter, go, setOpenCaseId } = useStore();
  const s = useBookStats(scoped);
  const all = useBookStats(openCases);
  const showRC = typeFilter !== 'ROC';
  const showROC = typeFilter !== 'RC';

  const trend = useMemo(() => {
    const hist = MONTHS_HIST.map((m, i) => ({
      m, rc: +(RC_HIST[i] / 125).toFixed(1), roc: +(ROC_HIST[i] / 6.2).toFixed(1), rcP: null, rocP: null,
    }));
    hist[hist.length - 1].rcP = hist[hist.length - 1].rc;
    hist[hist.length - 1].rocP = hist[hist.length - 1].roc;
    const proj = MONTHS_PROJ.map((m, i) => ({ m, rc: null, roc: null, rcP: +(RC_PROJ[i + 1] / 125).toFixed(1), rocP: +(ROC_PROJ[i + 1] / 6.2).toFixed(1) }));
    return [...hist, ...proj];
  }, []);

  const buckets = useMemo(() => BUCKETS.map((b) => ({
    b,
    rc: all.rc.filter((c) => c.bucket === b).length,
    roc: all.roc.filter((c) => c.bucket === b).length,
  })), [all]);

  const blockers = useMemo(() => {
    const by = countBy(scoped, (c) => `${c.type}|${c.blocker}`);
    return Object.entries(by).map(([key, v]) => {
      const [type, k] = key.split('|');
      const cs = scoped.filter((c) => c.type === type && c.blocker === k);
      return { key, k, v, age: avg(cs, 'age'), type, over30: cs.filter((c) => c.age > 30).length };
    }).sort((a, b) => b.v - a.v);
  }, [scoped]);
  const maxBlk = Math.max(...blockers.map((b) => b.v), 1);

  const radar = useMemo(() => scoped.filter((c) => c.breachSoon).sort((a, b) => b.risk - a.risk || a.daysToSla - b.daysToSla).slice(0, 7), [scoped]);

  const states = useMemo(() => STATES.map((st) => {
    const cs = scoped.filter((c) => c.state === st.code);
    return { ...st, n: cs.length, o30: cs.filter((c) => c.age > 30).length };
  }).filter((x) => x.n).sort((a, b) => b.n - a.n), [scoped]);
  const maxState = Math.max(...states.map((x) => x.n), 1);

  return (
    <div className="page">
      <PageHead icon={Radar} eyebrow="Leadership · Command" title="Command Center" soft="Nov 2026"
        lede="Every financed vehicle tracked from disbursement to closed RC/ROC obligation. One book, one owner per next action, and risk surfaced before it turns overdue." />

      <div className="grid g-4">
        <Kpi label="Open obligations" icon={Layers} accent="var(--c-violet)" src="case"
          sub={<>{showRC && <>RC <b>{fmt(s.rc.length)}</b></>}{showRC && showROC && ' · '}{showROC && <>ROC <b>{fmt(s.roc.length)}</b></>} · of {fmt(s.tracked)} tracked</>}
          bar={(s.n / Math.max(1, s.tracked)) * 100 * 4} onClick={() => go('queue', {})}>
          <Count value={s.n} />
        </Kpi>
        <Kpi label="Pendency rate" icon={Activity} accent="var(--c-cyan)" src="case"
          sub={<>Year-1 target: <b>RC 6.3% · ROC 3.5%</b></>} bar={s.pend * 4} tick={6 * 4}>
          {typeFilter === 'ALL' ? (<><Count value={(all.rc.length / 12500) * 100} d={1} /><small>%</small><span className="sep">/</span><Count value={(all.roc.length / 620) * 100} d={1} /><small>%</small></>)
            : (<><Count value={s.pend} d={1} /><small>%</small></>)}
        </Kpi>
        <Kpi label="Pending > 30 days" icon={Hourglass} accent="var(--c-amber)" src="case"
          sub={<><b>{pct(s.over30, s.n, 0)}%</b> of open items · <b>{fmt(s.over60)}</b> beyond 60 days</>} bar={(s.over30 / Math.max(1, s.n)) * 100}
          onClick={() => go('queue', { bucket: 'over30' })}>
          <Count value={s.over30} />
        </Kpi>
        <Kpi label="ROC past statutory window" icon={ShieldAlert} accent="var(--c-red)" src="law"
          sub={<><b>{all.rocAdv}</b> in ad valorem window (&gt;60 d) · s.78 backstop</>} bar={(all.rocLate / Math.max(1, all.roc.length)) * 100}
          onClick={() => go('roc')}>
          <Count value={all.rocLate} /><small>/ {all.roc.length}</small>
        </Kpi>
      </div>

      <div className="grid g-5">
        {[
          { k: 'Predicted SLA breach · 7 days', v: s.breach, s: 'risk ≥ 70, still inside SLA', ic: Siren, col: 'var(--c-red)', src: 'model', on: () => go('queue', { view: 'breach' }) },
          { k: 'Needs manual follow-up', v: `${pct(s.manual, s.n, 0)}%`, s: `${fmt(s.manual)} cases today`, ic: Hand, col: 'var(--c-amber)', src: 'case' },
          { k: 'Touchpoints per open case', v: s.tp.toFixed(1), s: 'RC 3.2 · ROC 4.5 baseline', ic: MessagesSquare, col: 'var(--c-violet)', src: 'case' },
          { k: 'Median age of open items', v: `${s.med} d`, s: 'disbursement → today', ic: CalendarClock, col: 'var(--c-cyan)', src: 'model' },
          { k: 'Status auto-verified', v: `${pct(s.auto, s.n, 0)}%`, s: 'via Vahan / MCA pulls today', ic: Bot, col: 'var(--c-mint)', src: 'model' },
        ].map((m) => (
          <div key={m.k} className="mini glass" style={{ cursor: m.on ? 'pointer' : 'default' }} onClick={m.on}>
            <div className="k"><m.ic size={14} style={{ color: m.col }} />{m.k}</div>
            <div className="v" style={{ color: m.col }}>{m.v}</div>
            <div className="s" style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>{m.s}<Src kind={m.src} /></div>
          </div>
        ))}
      </div>

      <div className="grid g-main">
        <Card icon={TrendingDown} title="Pendency trend & Control Tower glide path" sub="Pendency rate, % of tracked book · solid = last 12 months · dashed = projected after rollout"
          actions={<Src kind="model" />}>
          <div style={{ height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ChartColors.cyan} stopOpacity={0.35} /><stop offset="1" stopColor={ChartColors.cyan} stopOpacity={0} /></linearGradient>
                  <linearGradient id="gRoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ChartColors.amber} stopOpacity={0.3} /><stop offset="1" stopColor={ChartColors.amber} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--grid-line)" vertical={false} />
                <XAxis dataKey="m" tick={{ fill: 'var(--muted)', fontSize: 11.5 }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fill: 'var(--muted)', fontSize: 11.5 }} axisLine={false} tickLine={false} unit="%" domain={[0, 20]} />
                <Tooltip content={<TipPct />} />
                <ReferenceLine x="Nov 26" stroke="var(--line-2)" strokeDasharray="3 3" label={{ value: 'Go-live', fill: 'var(--muted)', fontSize: 11, position: 'insideTopRight' }} />
                {showRC && <Area type="monotone" dataKey="rc" name="RC" stroke={ChartColors.cyan} strokeWidth={2.4} fill="url(#gRc)" dot={false} />}
                {showROC && <Area type="monotone" dataKey="roc" name="ROC" stroke={ChartColors.amber} strokeWidth={2.4} fill="url(#gRoc)" dot={false} />}
                {showRC && <Line type="monotone" dataKey="rcP" name="RC (projected)" stroke={ChartColors.cyan} strokeWidth={2} strokeDasharray="6 5" dot={false} />}
                {showROC && <Line type="monotone" dataKey="rocP" name="ROC (projected)" stroke={ChartColors.amber} strokeWidth={2} strokeDasharray="6 5" dot={false} />}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="legend" style={{ marginTop: 8 }}>
            {showRC && <span><i style={{ background: ChartColors.cyan }} />RC · 14.8% today</span>}
            {showROC && <span><i style={{ background: ChartColors.amber }} />ROC · 18.5% today</span>}
            <span style={{ color: 'var(--muted)' }}>History before Nov 26 and the projection are assumptions; Nov 26 values are case data.</span>
          </div>
        </Card>

        <Card icon={Layers} title="Ageing profile" sub="Share of each obligation's open book · click a bucket to drill in" actions={<Src kind="case" />}
          foot={<><span className="chip cyan">RC skews young: 33% at 16–30 d</span><span className="chip amber">ROC is stuck: flat across buckets</span></>}>
          <div className="bars">
            {buckets.map((r) => (
              <div key={r.b} className="bar-row" onClick={() => go('queue', { bucket: r.b })}>
                <div className="top">
                  <div className="name">{BUCKET_LABEL[r.b]}</div>
                  <div className="val">
                    {showRC && <>{fmt(r.rc)} <span>RC</span></>}{showRC && showROC && <span> · </span>}{showROC && <>{r.roc} <span>ROC</span></>}
                  </div>
                </div>
                {showRC && <div className="track dual"><div className="fill" style={{ width: `${(r.rc / all.rc.length) * 100 * 2.4}%`, background: ChartColors.cyan }} /></div>}
                {showROC && <div className="track dual"><div className="fill" style={{ width: `${(r.roc / Math.max(1, all.roc.length)) * 100 * 2.4}%`, background: ChartColors.amber }} /></div>}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid g-main">
        <Card icon={Ban} title="What is blocking closure" sub="Open items by root cause · click a row to open the filtered work queue" actions={<Src kind="model" />}>
          <div className="bars">
            {blockers.map((b) => (
              <BarRow key={b.key} name={b.k} note={`${b.type} · avg ${Math.round(b.age)} d · ${b.over30} past 30 d`} value={b.v} max={maxBlk}
                color={b.type === 'RC' ? ChartColors.cyan : ChartColors.amber} onClick={() => { setTypeFilter(b.type); go('queue', { blocker: b.k }); }}
                right={<>{fmt(b.v)} <span>/ {pct(b.v, scoped.length, 0)}%</span></>} />
            ))}
          </div>
        </Card>

        <Card icon={Siren} title="Early-warning radar" sub="Inside SLA today, predicted to breach within 7 days" actions={<button className="btn sm" onClick={() => go('queue', { view: 'breach' })}>All {s.breach} <ArrowUpRight size={14} /></button>} bodyClass="tight">
          {radar.map((c) => (
            <div key={c.id} className="alert" style={{ borderRadius: 14, borderBottom: 0 }} onClick={() => setOpenCaseId(c.id)}>
              <div className="ic" style={{ background: 'var(--glass-2)', flexDirection: 'column', width: 46, height: 46 }}>
                <b className="mono" style={{ fontSize: 15, color: c.daysToSla <= 2 ? 'var(--c-red)' : 'var(--c-amber)' }}>{c.daysToSla}d</b>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="t" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><TypeBadge type={c.type} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.customer}</span></div>
                <div className="d">{c.blocker} · owner {c.owner}</div>
              </div>
              <Risk r={c.risk} />
            </div>
          ))}
          {!radar.length && <div className="empty">Nothing predicted to breach this week</div>}
        </Card>
      </div>

      <Card icon={MapPinned} title="Where pendency sits" sub="Open obligations by state · bar = share past 30 days · click to drill into the queue" actions={<Src kind="model" />}>
        <div className="heat">
          {states.map((st) => {
            const sh = st.o30 / st.n;
            return (
              <button key={st.code} className="heat-tile" onClick={() => go('queue', { state: st.code })}
                style={{ background: `linear-gradient(160deg, color-mix(in srgb, var(--c-cyan) ${Math.round((st.n / maxState) * 26)}%, transparent), var(--glass))` }}>
                <div className="st">{st.name}<span>{st.code}</span></div>
                <div className="n">{fmt(st.n)}</div>
                <div className="p">{Math.round(sh * 100)}% past 30 d</div>
                <div className="track" style={{ height: 4, marginTop: 8 }}><div className="fill" style={{ width: `${sh * 100}%`, background: sh > 0.42 ? 'var(--c-red)' : sh > 0.34 ? 'var(--c-amber)' : 'var(--c-mint)' }} /></div>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function TipPct({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.value !== null && p.value !== undefined);
  if (!rows.length) return null;
  return (
    <div className="chart-tip">
      <div className="tt">{label}</div>
      {rows.map((p) => (
        <div className="tr" key={p.dataKey}><span>{p.name}</span><b>{p.value}%</b></div>
      ))}
    </div>
  );
}
