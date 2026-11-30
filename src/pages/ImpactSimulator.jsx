import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SlidersHorizontal, Cog, Sigma, FlaskConical, RotateCcw, Target } from 'lucide-react';
import { Card, Src, PageHead, Switch, ChartTip } from '../components/ui.jsx';
import { CASE_FACTS } from '../data/constants.js';
import { fmt, ChartColors } from '../lib/chart.js';

const DEFAULTS = { auto: 70, nudges: true, dealer: 85, s78: true, minutes: 12, idHours: 264 };

export function simulate(p) {
  const a = p.auto / 100;
  const n = p.nudges ? 1 : 0;
  const dg = Math.max(0, (p.dealer - 60) / 35);
  const s = p.s78 ? 1 : 0;
  const RC = CASE_FACTS.RC, ROC = CASE_FACTS.ROC;

  const rcPendF = 1 - (0.48 * a + 0.13 * n + 0.15 * dg);
  const rc30F = 1 - (0.45 * a + 0.15 * n + 0.2 * dg);
  const rocPendF = 1 - (0.45 * a + 0.2 * n + 0.3 * s);
  const rocLateF = Math.max(0, 1 - (0.3 * a + 0.2 * n + 0.45 * s));

  const now = {
    rcPend: RC.pendencyRate, rocPend: ROC.pendencyRate,
    rc30: RC.over30, rocLate: ROC.over30,
    rcManual: RC.manualShare * 100, rocManual: ROC.manualShare * 100,
    rcTp: RC.avgTouchpoints, rocTp: ROC.avgTouchpoints,
  };
  const fut = {
    rcPend: now.rcPend * rcPendF, rocPend: now.rocPend * rocPendF,
    rc30: Math.round(now.rc30 * rc30F), rocLate: Math.round(now.rocLate * rocLateF),
    rcManual: now.rcManual * (1 - 0.85 * a) * (1 - 0.2 * n), rocManual: now.rocManual * (1 - 0.7 * a) * (1 - 0.15 * n),
    rcTp: now.rcTp * (1 - 0.5 * a) * (1 - 0.15 * n), rocTp: now.rocTp * (1 - 0.45 * a) * (1 - 0.1 * n),
  };
  const hours = (x, rcPending, rocPending) =>
    (rcPending * x.rcTp * (x.rcManual / 100) + rocPending * x.rocTp * (x.rocManual / 100)) * (p.minutes / 60);
  const rcPendingNow = RC.pending, rocPendingNow = ROC.pending;
  const rcPendingFut = Math.round((RC.tracked * fut.rcPend) / 100), rocPendingFut = Math.round((ROC.tracked * fut.rocPend) / 100);
  now.hours = hours(now, rcPendingNow, rocPendingNow) + p.idHours;
  fut.hours = hours(fut, rcPendingFut, rocPendingFut) + p.idHours * (1 - 0.9 * a);
  now.open = rcPendingNow + rocPendingNow; fut.open = rcPendingFut + rocPendingFut;
  return { now, fut };
}

export default function ImpactSimulator() {
  const [p, setP] = useState(DEFAULTS);
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const { now, fut } = useMemo(() => simulate(p), [p]);
  const fte = (now.hours - fut.hours) / 160;

  const tiles = [
    { k: 'RC pendency rate', a: `${now.rcPend.toFixed(1)}%`, b: `${fut.rcPend.toFixed(1)}%`, d: fut.rcPend - now.rcPend, u: 'pp' },
    { k: 'ROC pendency rate', a: `${now.rocPend.toFixed(1)}%`, b: `${fut.rocPend.toFixed(1)}%`, d: fut.rocPend - now.rocPend, u: 'pp' },
    { k: 'RC cases > 30 days', a: fmt(now.rc30), b: fmt(fut.rc30), d: fut.rc30 - now.rc30 },
    { k: 'ROC past statutory window', a: now.rocLate, b: fut.rocLate, d: fut.rocLate - now.rocLate },
    { k: 'Manual follow-up (RC / ROC)', a: `${Math.round(now.rcManual)}/${Math.round(now.rocManual)}%`, b: `${Math.round(fut.rcManual)}/${Math.round(fut.rocManual)}%`, d: fut.rcManual - now.rcManual, u: 'pp' },
    { k: 'Touchpoints per case (RC)', a: now.rcTp.toFixed(1), b: fut.rcTp.toFixed(1), d: fut.rcTp - now.rcTp, dec: 1 },
    { k: 'Ops effort, hours / month', a: fmt(now.hours), b: fmt(fut.hours), d: fut.hours - now.hours },
    { k: 'Capacity released', a: '—', b: `${fte.toFixed(1)} FTE`, d: null },
  ];

  const chart = [
    { m: 'Open items', Today: now.open, Target: fut.open },
    { m: 'RC > 30 d', Today: now.rc30, Target: fut.rc30 },
    { m: 'Ops hours', Today: Math.round(now.hours), Target: Math.round(fut.hours) },
  ];

  const levers = [
    { k: 'auto', name: 'Straight-through status checks', assume: true, desc: 'Share of RC / ROC status confirmed automatically via Vahan, MCA V3, dealer DMS and OCR, instead of calls and emails. Design dependency: assumes Vahan API access and dealer logins, still to be confirmed with dealers.', min: 0, max: 90, unit: '%' },
    { k: 'dealer', name: 'Dealer SLA adherence', desc: 'Share of dealer tasks (TR → permanent, Form 34 HPA) done inside a contracted 48h SLA. Assumed baseline 60%.', min: 60, max: 95, unit: '%' },
    { k: 'minutes', name: 'Minutes per manual touchpoint', desc: 'Average handling time for a call, email or follow-up, including logging.', min: 5, max: 30, unit: ' min' },
    { k: 'idHours', name: 'Hours spent finding cases today', desc: 'Monthly analyst time spent working out which cases need attention. The engine opens obligations at disbursement, so most of this goes away.', min: 80, max: 480, unit: ' h', step: 8 },
  ];

  return (
    <div className="page">
      <PageHead icon={SlidersHorizontal} eyebrow="Leadership · Strategy" title="Impact Simulator" soft="Year-1 target state"
        lede="Move the levers to see how the Control Tower changes pendency, compliance exposure and ops effort. Every output traces to a formula and a stated assumption below."
        right={<button className="btn" onClick={() => setP(DEFAULTS)}><RotateCcw size={15} /> Reset to base case</button>} />

      <div className="grid g-main-r">
        <Card icon={Cog} title="Levers" sub="Base case = recommended Year-1 design" actions={<Src kind="model" />}>
          {levers.map((l) => (
            <div className="lever" key={l.k}>
              <div className="lt"><div className="ln">{l.name} {l.assume && <Src kind="assume" />}</div><div className="lv">{p[l.k]}{l.unit}</div></div>
              <input className="range" type="range" min={l.min} max={l.max} step={l.step || 1} value={p[l.k]} onChange={(e) => set(l.k)(+e.target.value)} aria-label={l.name} />
              <div className="ld">{l.desc}</div>
            </div>
          ))}
          <div className="lever">
            <div className="lt"><div className="ln">Risk-flag nudges (T-7 days)</div><Switch on={p.nudges} onChange={set('nudges')} label="Risk-flag nudges" /></div>
            <div className="ld">The rule-based risk flag triggers reminders and escalations before the expected date, not after it.</div>
          </div>
          <div className="lever">
            <div className="lt"><div className="ln">Section 78 backstop filing</div><Switch on={p.s78} onChange={set('s78')} label="Section 78 backstop" /></div>
            <div className="ld">If the borrower hasn't filed CHG-1 by day 25, Sentinel prepares the charge-holder pack; MBFSI files from day 31, once the borrower has missed its 30-day window (Companies Act 2013, s.78). The Registrar then gives the company 14 days' notice.</div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="grid g-4">
            {tiles.map((t) => (
              <div key={t.k} className="cmp glass">
                <div className="k">{t.k}</div>
                <div className="vals"><span className="from">{t.a}</span><span className="to">{t.b}</span></div>
                {t.d !== null ? (
                  <span className={`delta ${t.d <= 0 ? 'good' : 'bad'}`}>
                    {t.d <= 0 ? '▼' : '▲'} {Math.abs(t.d).toFixed(t.u === 'pp' || t.dec ? 1 : 0)}{t.u === 'pp' ? ' pp' : ''}
                  </span>
                ) : <span className="delta good">≈ {fmt(now.hours - fut.hours)} h / month</span>}
              </div>
            ))}
          </div>

          <Card icon={Target} title="Today vs target" sub="Key volumes under the current lever settings" actions={<Src kind="model" />}>
            <div style={{ height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={chart} margin={{ top: 8, right: 8, left: -10, bottom: 0 }} barGap={6}>
                  <CartesianGrid stroke="var(--grid-line)" vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: 'var(--muted)', fontSize: 12.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: 'var(--glass)' }} />
                  <Legend wrapperStyle={{ fontSize: 12.5, color: 'var(--text-2)' }} iconType="circle" />
                  <Bar isAnimationActive={false} dataKey="Today" fill={ChartColors.muted} radius={[8, 8, 0, 0]} maxBarSize={56} />
                  <Bar isAnimationActive={false} dataKey="Target" fill={ChartColors.mint} radius={[8, 8, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid g-2">
        <Card icon={Sigma} title="How the numbers are calculated" sub="a = automation share · n = nudges on · d = dealer gain (0–1) · s = s.78 on" actions={<Src kind="model" />}>
          <div className="formula">{`RC pendency     = 14.8% × [1 − (0.48a + 0.13n + 0.15d)]
RC > 30 days    = 720 × [1 − (0.45a + 0.15n + 0.20d)]
ROC pendency    = 18.5% × [1 − (0.45a + 0.20n + 0.30s)]
ROC > 30 days   = 54 × [1 − (0.30a + 0.20n + 0.45s)]
Manual share RC = 65% × (1 − 0.85a) × (1 − 0.20n)
Touchpoints RC  = 3.2 × (1 − 0.50a) × (1 − 0.15n)
Ops hours       = Σ open × touchpoints × manual share × minutes/60
                  + case-finding hours × (1 − 0.9a)
FTE released    = hours saved ÷ 160`}</div>
          <p className="note" style={{ marginTop: 12 }}><b>Baselines</b> are the case figures. <b>Coefficients</b> are team assumptions, sized from typical automation outcomes in lending ops. Replace them with pilot results once the pilot ends.</p>
        </Card>
        <Card icon={FlaskConical} title="How we will measure success" sub="Prove the impact before scaling it">
          <div className="doc-list">
            {[
              ['Baseline (weeks 0–4)', 'Freeze today’s pendency, ageing, TAT and touchpoints from LMS + tracker data.'],
              ['Pilot vs control (weeks 5–16)', 'Run Sentinel in 2 states (MH, KA). Compare with similar states on the old process.'],
              ['Difference-in-differences', 'Impact = (pilot after − before) − (control after − before), on pendency, >30 d share and hours per case.'],
              ['Guardrails', 'Track customer complaints, NPS for Signature tier and dealer escalations, so faster closure isn’t bought with irritation.'],
              ['Scale gate', 'Go national if pendency drops ≥ 30% with no worse NPS, and the ROC past-window count reaches zero.'],
            ].map(([t, d]) => (
              <div key={t} className="doc" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                <b style={{ fontSize: 13.5 }}>{t}</b><span style={{ color: 'var(--text-2)', fontSize: 13 }}>{d}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
