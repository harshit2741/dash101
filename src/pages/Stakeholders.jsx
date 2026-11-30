import { Fragment, useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Store, PieChart as PieIc, Grid3x3, ArrowDownUp } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, PageHead, Src, ChartTip } from '../components/ui.jsx';
import { STATES, BUCKETS, BUCKET_LABEL } from '../data/constants.js';
import { fmt, avg, ChartColors } from '../lib/chart.js';

const gradeOf = (w) => (w >= 0.7 ? ['A', 'var(--c-mint)'] : w >= 0.6 ? ['B', 'var(--c-cyan)'] : w >= 0.5 ? ['C', 'var(--c-amber)'] : ['D', 'var(--c-red)']);

export default function Stakeholders() {
  const { scoped, dealers, go } = useStore();
  const [sort, setSort] = useState({ k: 'within', dir: 1 });

  const rows = useMemo(() => dealers.map((d) => {
    const cs = scoped.filter((c) => c.dealer === d.code);
    const within = cs.length ? cs.filter((c) => c.age <= 30).length / cs.length : 1;
    return { ...d, n: cs.length, o30: cs.filter((c) => c.age > 30).length, age: avg(cs, 'age'), own: cs.filter((c) => c.owner === 'Dealer').length, within, tp: avg(cs, 'touchpoints') };
  }).filter((d) => d.n).sort((a, b) => (a[sort.k] - b[sort.k]) * sort.dir), [dealers, scoped, sort]);

  const owners = useMemo(() => {
    const m = {};
    scoped.forEach((c) => { (m[c.owner] ||= []).push(c); });
    return Object.entries(m).map(([k, cs]) => ({ name: k, value: cs.length, age: avg(cs, 'age') })).sort((a, b) => b.value - a.value);
  }, [scoped]);
  const ownerCol = { Customer: ChartColors.violet, Dealer: ChartColors.cyan, 'MBFSI Ops': ChartColors.mint, 'RTO / Vahan': ChartColors.amber, 'MCA / ROC': ChartColors.red, 'Field agent': ChartColors.pink };

  const matrix = useMemo(() => STATES.map((s) => ({ s, v: BUCKETS.map((b) => scoped.filter((c) => c.state === s.code && c.bucket === b).length) })).filter((r) => r.v.some(Boolean)), [scoped]);
  const mMax = Math.max(1, ...matrix.flatMap((r) => r.v));
  const bucketCol = ['var(--c-mint)', 'var(--c-cyan)', 'var(--c-amber)', 'var(--c-red)'];

  const th = (k, l) => <th className="sortable r" onClick={() => setSort((s) => ({ k, dir: s.k === k ? -s.dir : -1 }))}>{l} {sort.k === k ? (sort.dir < 0 ? '↓' : '↑') : <ArrowDownUp size={11} style={{ opacity: 0.4 }} />}</th>;

  return (
    <div className="page">
      <PageHead icon={Users} eyebrow="Operations · Network" title="Stakeholder Scorecard" soft="accountability"
        lede="Every open item is owned by someone. Dealer scorecards feed the weekly dealer review and can be linked to dealer incentives." />

      <div className="grid g-main">
        <Card icon={Store} title="Dealer scorecard" sub="Click a dealer to open its cases · grade = share of open cases still inside 30 days" actions={<Src kind="model" />} bodyClass="tight">
          <div className="table-wrap" style={{ maxHeight: 520, overflowY: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>Dealer</th>{th('n', 'Open')}{th('o30', '> 30 d')}{th('age', 'Avg age')}{th('own', 'Dealer-owned')}{th('within', 'Within SLA')}<th className="r">Grade</th></tr></thead>
              <tbody>
                {rows.map((d) => {
                  const [g, col] = gradeOf(d.within);
                  return (
                    <tr key={d.code} onClick={() => go('queue', { q: d.code })}>
                      <td><b className="mono" style={{ fontSize: 12.5 }}>{d.code}</b><div className="sub">{d.name}</div></td>
                      <td className="r mono">{fmt(d.n)}</td>
                      <td className="r mono" style={{ color: d.o30 / d.n > 0.45 ? 'var(--c-red)' : 'var(--text)' }}>{d.o30}</td>
                      <td className="r mono">{Math.round(d.age)} d</td>
                      <td className="r mono">{d.own}</td>
                      <td className="r">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                          <div className="track" style={{ width: 70, height: 5 }}><div className="fill" style={{ width: `${d.within * 100}%`, background: col }} /></div>
                          <span className="mono">{Math.round(d.within * 100)}%</span>
                        </div>
                      </td>
                      <td className="r"><span className="lvl" style={{ color: col }}>{g}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card icon={PieIc} title="Next-action ownership" sub="Open items by owner · avg age in brackets" actions={<Src kind="model" />}>
          <div style={{ height: 240, position: 'relative' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie isAnimationActive={false} data={owners} dataKey="value" nameKey="name" innerRadius={70} outerRadius={105} paddingAngle={3} stroke="none" cornerRadius={6}>
                  {owners.map((o) => <Cell key={o.name} fill={ownerCol[o.name]} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
              <div><div className="mono" style={{ fontSize: 28, fontWeight: 700 }}>{fmt(scoped.length)}</div><div className="note">open items</div></div>
            </div>
          </div>
          <div className="bars" style={{ gap: 10, marginTop: 10 }}>
            {owners.map((o) => (
              <div key={o.name} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
                <i style={{ width: 10, height: 10, borderRadius: 3, background: ownerCol[o.name] }} />{o.name}
                <span className="note">({Math.round(o.age)} d)</span>
                <b className="mono" style={{ marginLeft: 'auto' }}>{fmt(o.value)}</b>
                <span className="note mono" style={{ width: 42, textAlign: 'right' }}>{Math.round((o.value / scoped.length) * 100)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card icon={Grid3x3} title="State × ageing heatmap" sub="Open obligations by state and ageing bucket · click a cell to drill in" actions={<Src kind="model" />}>
        <div className="matrix" style={{ gridTemplateColumns: `180px repeat(${BUCKETS.length}, 1fr) 90px` }}>
          <div />
          {BUCKETS.map((b) => <div key={b} className="hd">{BUCKET_LABEL[b]}</div>)}
          <div className="hd">Total</div>
          {matrix.map((r) => (
            <Fragment key={r.s.code}>
              <div className="rh">{r.s.name}</div>
              {r.v.map((v, i) => (
                <div key={r.s.code + i} className="cell" onClick={() => go('queue', { state: r.s.code, bucket: BUCKETS[i] })}
                  style={{ cursor: 'pointer', background: `color-mix(in srgb, ${bucketCol[i]} ${Math.round((v / mMax) * 55) + 4}%, transparent)` }}>{v}</div>
              ))}
              <div className="cell" style={{ background: 'var(--glass)' }}>{fmt(r.v.reduce((a, b) => a + b, 0))}</div>
            </Fragment>
          ))}
        </div>
      </Card>
    </div>
  );
}
