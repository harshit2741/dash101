import { useMemo, useState } from 'react';
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Radar, Layers, ShieldAlert, Hourglass, Hand, Activity, MessagesSquare, Bot, TrendingDown, Siren, MapPinned, Ban, ArrowUpRight, Clock3, Scale, SplitSquareHorizontal } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, Kpi, Src, BarRow, PageHead, Count, TypeBadge, Risk, How, Switch } from '../components/ui.jsx';
import { CASE_FACTS, BUCKETS, BUCKET_LABEL, STATES, MONTHS_HIST, MONTHS_PROJ } from '../data/constants.js';
import { fmt, pct, countBy, avg, median, ChartColors } from '../lib/chart.js';
import { fmtDate } from '../lib/util.js';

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
      return { key, k, v, age: avg(cs, 'age'), type, over30: cs.filter((c) => c.age > 30).length, exo: cs[0]?.nature === 'exogenous' };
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
        lede="Every financed vehicle tracked from disbursement to a closed RC/ROC obligation. One book, one owner per next action, and risk surfaced before it turns overdue."
        right={<span className="chip amber" title="Prototype on modelled data reconciled to the Cerebro case; architecture is live-ready">Prototype on modelled data reconciled to the case · architecture live-ready</span>} />

      <div className="grid g-4">
        <Kpi label="Open obligations" icon={Layers} accent="var(--c-violet)" src="case"
          sub={<>{showRC && <>RC <b>{fmt(s.rc.length)}</b></>}{showRC && showROC && ' · '}{showROC && <>ROC <b>{fmt(s.roc.length)}</b></>} · of {fmt(s.tracked)} tracked</>}
          bar={(s.n / Math.max(1, s.tracked)) * 100 * 4} onClick={() => go('queue', {})}
          how={`${fmt(s.n)} = ${showRC ? `${fmt(s.rc.length)} RC` : ''}${showRC && showROC ? ' + ' : ''}${showROC ? `${fmt(s.roc.length)} ROC` : ''} open · case data`}>
          <Count value={s.n} />
        </Kpi>
        <Kpi label="Pendency rate" icon={Activity} accent="var(--c-cyan)" src="case"
          sub={<>Year-1 target: <b>RC 6.3% · ROC 3.5%</b></>} bar={s.pend * 4} tick={6 * 4}
          how={`RC ${fmt(all.rc.length)} ÷ 12,500 tracked · ROC ${fmt(all.roc.length)} ÷ 620 tracked`}>
          {typeFilter === 'ALL' ? (<><Count value={(all.rc.length / 12500) * 100} d={1} /><small>%</small><span className="sep">/</span><Count value={(all.roc.length / 620) * 100} d={1} /><small>%</small></>)
            : (<><Count value={s.pend} d={1} /><small>%</small></>)}
        </Kpi>
        <Kpi label="Pending > 30 days" icon={Hourglass} accent="var(--c-amber)" src="case"
          sub={<><b>{pct(s.over30, s.n, 0)}%</b> of open items · <b>{fmt(s.over60)}</b> beyond 60 days</>} bar={(s.over30 / Math.max(1, s.n)) * 100}
          onClick={() => go('queue', { bucket: 'over30' })}
          how={`${fmt(s.over30)} = ${showRC ? `${fmt(s.rc.filter((c) => c.age > 30).length)} RC` : ''}${showRC && showROC ? ' + ' : ''}${showROC ? `${s.roc.filter((c) => c.age > 30).length} ROC` : ''} past 30 days · case data`}>
          <Count value={s.over30} />
        </Kpi>
        <Kpi label="ROC past statutory window" icon={ShieldAlert} accent="var(--c-red)" src="law"
          sub={<><b>{all.rocAdv}</b> in ad valorem window (&gt;60 d) · s.78 backstop</>} bar={(all.rocLate / Math.max(1, all.roc.length)) * 100}
          onClick={() => go('roc')}
          how={`${all.rocLate} of ${all.roc.length} open ROC charges are past the 30-day statutory window`}>
          <Count value={all.rocLate} /><small>/ {all.roc.length}</small>
        </Kpi>
      </div>

      <div className="grid g-4">
        {[
          { k: 'Rule-based risk flag · 7 days', v: fmt(s.breach), how: 'Risk points ≥ 70 (fixed formula: age, blocker, owner, touches) and ≤ 7 days to the expected date (RC) or statutory day 30 (ROC). Not a trained model.', s: 'risk points ≥ 70, ≤ 7 days to date', ic: Siren, col: 'var(--c-red)', src: 'model', on: () => go('queue', { view: 'breach' }) },
          { k: 'Needs manual follow-up', v: <>{showRC && <>RC {pct(s.rc.filter((c) => c.manual).length, s.rc.length, 0)}%</>}{showRC && showROC && <span className="sep"> · </span>}{showROC && <>ROC {pct(s.roc.filter((c) => c.manual).length, s.roc.length, 0)}%</>}</>,
            how: `${showRC ? `RC ${fmt(s.rc.filter((c) => c.manual).length)} of ${fmt(s.rc.length)}` : ''}${showRC && showROC ? ' · ' : ''}${showROC ? `ROC ${s.roc.filter((c) => c.manual).length} of ${s.roc.length}` : ''} · case data (65% / 80%)`, s: 'shown separately, not blended', ic: Hand, col: 'var(--c-amber)', src: 'case' },
          { k: 'Touchpoints per open case', v: <>{showRC && <>RC {avg(s.rc, 'touchpoints').toFixed(1)}</>}{showRC && showROC && <span className="sep"> · </span>}{showROC && <>ROC {avg(s.roc, 'touchpoints').toFixed(1)}</>}</>,
            how: `${showRC ? `RC ${fmt(s.rc.reduce((a, c) => a + c.touchpoints, 0))} touches ÷ ${fmt(s.rc.length)} cases` : ''}${showRC && showROC ? ' · ' : ''}${showROC ? `ROC ${fmt(s.roc.reduce((a, c) => a + c.touchpoints, 0))} ÷ ${s.roc.length}` : ''} · case data (3.2 / 4.5)`, s: 'shown separately, not blended', ic: MessagesSquare, col: 'var(--c-violet)', src: 'case' },
          { k: 'Status auto-verified', v: `${pct(s.auto, s.n, 0)}%`, how: `${fmt(s.auto)} of ${fmt(s.n)} open cases · design target, depends on Vahan API + dealer logins`, s: 'Day-1 design target via Vahan / MCA pulls', ic: Bot, col: 'var(--c-mint)', src: 'assume' },
        ].map((m) => (
          <div key={m.k} className="mini glass" style={{ cursor: m.on ? 'pointer' : 'default' }} onClick={m.on}
            {...(m.on ? { role: 'button', tabIndex: 0, onKeyDown: (e) => { if (e.key === 'Enter') m.on(); } } : {})}>
            <div className="k"><m.ic size={14} style={{ color: m.col }} />{m.k}</div>
            <div className="v" style={{ color: m.col }}><How how={m.how}>{m.v}</How></div>
            <div className="s" style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>{m.s}<Src kind={m.src} /></div>
          </div>
        ))}
      </div>

      <div className="grid g-main">
        <Card icon={TrendingDown} title="Pendency trend & Control Tower glide path" sub="Pendency rate, % of tracked book · solid = last 12 months · dashed = Year-1 target glide path (a target, not a forecast)"
          actions={<Src kind="model" />}>
          <div style={{ height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ChartColors.cyan} stopOpacity={0.35} /><stop offset="1" stopColor={ChartColors.cyan} stopOpacity={0} /></linearGradient>
                  <linearGradient id="gRoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ChartColors.amber} stopOpacity={0.3} /><stop offset="1" stopColor={ChartColors.amber} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--grid-line)" vertical={false} />
                <XAxis dataKey="m" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} unit="%" domain={[0, 20]} />
                <Tooltip content={<TipPct />} />
                <ReferenceLine x="Nov 26" stroke="var(--line-2)" strokeDasharray="3 3" label={{ value: 'Go-live', fill: 'var(--muted)', fontSize: 11, position: 'insideTopRight' }} />
                {showRC && <Area isAnimationActive={false} type="monotone" dataKey="rc" name="RC" stroke={ChartColors.cyan} strokeWidth={2.4} fill="url(#gRc)" dot={false} />}
                {showROC && <Area isAnimationActive={false} type="monotone" dataKey="roc" name="ROC" stroke={ChartColors.amber} strokeWidth={2.4} fill="url(#gRoc)" dot={false} />}
                {showRC && <Line isAnimationActive={false} type="monotone" dataKey="rcP" name="RC (target)" stroke={ChartColors.cyan} strokeWidth={2} strokeDasharray="6 5" dot={false} />}
                {showROC && <Line isAnimationActive={false} type="monotone" dataKey="rocP" name="ROC (target)" stroke={ChartColors.amber} strokeWidth={2} strokeDasharray="6 5" dot={false} />}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="legend" style={{ marginTop: 8 }}>
            {showRC && <span><i style={{ background: ChartColors.cyan }} />RC · 14.8% today</span>}
            {showROC && <span><i style={{ background: ChartColors.amber }} />ROC · 18.5% today</span>}
            <span><i style={{ background: 'transparent', border: '2px dashed var(--muted)' }} />Year-1 target</span>
            <span style={{ color: 'var(--muted)' }}>History before Nov 26 and the target path are modelled; Nov 26 values are case data.</span>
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
              <BarRow key={b.key} name={b.k} note={`${b.type} · avg ${Math.round(b.age)} d · ${b.over30} past 30 d${b.exo ? ' · exogenous' : ''}`} value={b.v} max={maxBlk}
                color={b.type === 'RC' ? ChartColors.cyan : ChartColors.amber} onClick={() => { setTypeFilter(b.type); go('queue', { blocker: b.k }); }}
                right={<>{fmt(b.v)} <span>/ {pct(b.v, scoped.length, 0)}%</span></>} />
            ))}
          </div>
        </Card>

        <Card icon={Siren} title="Early-warning radar" sub="Rule-based flag: risk points ≥ 70 and ≤ 7 days to the expected date (RC) or day 30 (ROC)" actions={<button className="btn sm" onClick={() => go('queue', { view: 'breach' })}>All {s.breach} <ArrowUpRight size={14} /></button>} bodyClass="tight">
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
          {!radar.length && <div className="empty">No cases flagged this week</div>}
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

      <div className="grid g-2">
        <TwoClocks rc={s.rc.length ? all.rc : []} roc={s.roc.length ? all.roc : []} go={go} />
        <Avoidable list={scoped} />
      </div>
    </div>
  );
}

function TwoClocks({ rc, roc, go }) {
  const late = rc.filter((c) => c.daysToSla < 0);
  const due7 = rc.filter((c) => c.daysToSla >= 0 && c.daysToSla <= 7);
  const medLate = median(late.map((c) => -c.daysToSla));
  return (
    <Card id="two-clocks" icon={Clock3} title="Two clocks" sub="RC is a forecast · ROC is a legal deadline" actions={<><Src kind="model" /><Src kind="law" /></>}>
      <div className="clocks2">
        {rc.length > 0 && (
          <div className="clk">
            <div className="ch"><TypeBadge type="RC" /> Expected registration date</div>
            <p className="note">No statutory deadline. Each case is measured against the date registration should have happened, set by cause and state (special number, temporary registration, state rules).</p>
            <div className="kv3">
              <button onClick={() => go('queue', { view: 'pastExpected' })}><b className="mono" style={{ color: 'var(--c-red)' }}><How how={`${fmt(late.length)} of ${fmt(rc.length)} open RC cases are past their expected date`}>{fmt(late.length)}</How></b><span>past expected date</span></button>
              <div><b className="mono" style={{ color: 'var(--c-amber)' }}>{fmt(due7.length)}</b><span>due in 7 days</span></div>
              <div><b className="mono">{medLate} d</b><span>median days late</span></div>
            </div>
          </div>
        )}
        {roc.length > 0 && (
          <div className="clk">
            <div className="ch"><TypeBadge type="ROC" /> Statutory 30-day window</div>
            <p className="note">Companies Act 2013, s.77. Sentinel prepares the s.78 pack at D25; the charge-holder can file from D31, once the borrower has missed its window.</p>
            <div className="kv3">
              <div><b className="mono" style={{ color: 'var(--c-mint)' }}>{roc.filter((c) => c.age <= 30).length}</b><span>inside 30 days</span></div>
              <button onClick={() => go('roc')}><b className="mono" style={{ color: 'var(--c-red)' }}>{roc.filter((c) => c.age > 30).length}</b><span>past day 30</span></button>
              <div><b className="mono" style={{ color: 'var(--c-pink)' }}>{roc.filter((c) => c.age > 120).length}</b><span>past day 120</span></div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function Avoidable({ list }) {
  const rc = list.filter((c) => c.type === 'RC');
  const roc = list.filter((c) => c.type === 'ROC');
  const special = rc.filter((c) => c.blocker === 'Special number allotment').length;
  const modelledShare = rc.length ? Math.round((special / rc.length) * 100) : 0;
  const [share, setShare] = useState(modelledShare);
  const [stateExo, setStateExo] = useState(true);
  const stateRule = rc.filter((c) => c.blocker === 'State / inter-state rule').length;
  const rocExo = roc.filter((c) => c.nature === 'exogenous').length;
  const exo = Math.min(list.length, Math.round((rc.length * share) / 100) + (stateExo ? stateRule : 0) + rocExo);
  const avoid = list.length - exo;
  const p = list.length ? (avoid / list.length) * 100 : 0;
  return (
    <Card icon={SplitSquareHorizontal} title="Avoidable vs exogenous pendency" sub="A modelled split, not an assertion · set the customer-choice share from the dealer call" actions={<Src kind="model" />}>
      <div className="split-bar" aria-label={`Avoidable ${Math.round(p)}%`}>
        <i style={{ width: `${p}%`, background: 'var(--c-cyan)' }} />
        <i style={{ width: `${100 - p}%`, background: 'var(--c-violet)' }} />
      </div>
      <div className="split-legend">
        <div><span><i style={{ background: 'var(--c-cyan)' }} />Avoidable</span><b className="mono"><How how={`${fmt(list.length)} open − ${fmt(exo)} exogenous`}>{fmt(avoid)}</How></b><em>{Math.round(p)}% of open · documents, dealer, follow-up, applicability</em></div>
        <div><span><i style={{ background: 'var(--c-violet)' }} />Exogenous</span><b className="mono"><How how={`special number ${fmt(Math.round((rc.length * share) / 100))}${stateExo ? ` + state rule ${stateRule}` : ''} + awaiting registrar ${rocExo}`}>{fmt(exo)}</How></b><em>customer's number choice, state rules, registrar processing</em></div>
      </div>
      {rc.length > 0 && (
        <>
          <div className="lever" style={{ borderBottom: 0, paddingBottom: 4 }}>
            <div className="lt"><div className="ln">Special-number (customer choice) share of open RC</div><div className="lv">{share}%</div></div>
            <input className="range" type="range" min={0} max={60} value={share} onChange={(e) => setShare(+e.target.value)} aria-label="Special-number share of open RC" />
            <div className="ld">Modelled default {modelledShare}%. Replace with the dealer-call figure; it is the only input that moves the split.</div>
          </div>
          <div className="lt" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span className="note">Count state / inter-state rule cases as exogenous ({stateRule})</span>
            <Switch on={stateExo} onChange={setStateExo} label="State rule cases exogenous" />
          </div>
        </>
      )}
    </Card>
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
