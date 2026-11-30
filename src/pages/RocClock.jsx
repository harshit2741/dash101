import { useMemo, useState } from 'react';
import { Timer, ShieldCheck, ShieldAlert, Hourglass, Gavel, Scale, FileWarning, CircleCheck, Check, X, ListOrdered } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, Kpi, PageHead, Src, Count } from '../components/ui.jsx';
import { hashStr } from '../data/generate.js';
import { fmt, fmtDate } from '../lib/util.js';

const MAXD = 135;
const ZONES = [
  { from: 0, to: 30, label: 'Within 30 days', sub: 'normal fee', col: 'var(--c-mint)' },
  { from: 30, to: 60, label: 'Additional-fee window', sub: 'next 30 days', col: 'var(--c-amber)' },
  { from: 60, to: 120, label: 'Ad valorem window', sub: 'further 60 days', col: 'var(--c-red)' },
  { from: 120, to: MAXD, label: 'Condonation', sub: 'discretionary · CHG-8', col: 'var(--c-pink)' },
];
const statusOf = (c) => (c.s78Prepared ? ['s.78 draft ready', 'var(--c-amber)'] : c.stage >= 3 ? ['Filed · with ROC', 'var(--c-cyan)'] : c.owner === 'Customer' ? ['Waiting on borrower', 'var(--c-violet)'] : ['With MBFSI ops', 'var(--c-mint)']);

export default function RocClock() {
  const { openCases, setOpenCaseId, caseAction } = useStore();
  const roc = useMemo(() => openCases.filter((c) => c.type === 'ROC'), [openCases]);
  const [hover, setHover] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const w = (a) => roc.filter((c) => c.statWindow === a).length;
  const queue = roc.filter((c) => c.s78Eligible).sort((a, b) => b.age - a.age);
  const countdown = roc.filter((c) => c.daysToLine !== null).sort((a, b) => a.daysToLine - b.daysToLine || b.age - a.age);
  const [showAllCd, setShowAllCd] = useState(false);

  return (
    <div className="page">
      <PageHead icon={Timer} eyebrow="Risk · Compliance" title="ROC Statutory Clock" soft="Companies Act 2013, s.77–78"
        lede="A charge must be registered within 30 days of creation, with limited extensions for extra fees. Every ROC obligation runs on that clock. Sentinel prepares the charge-holder pack at day 25; if the borrower misses its 30-day window, MBFSI files under s.78 from day 31." />

      <div className="s78-flow glass">
        {[
          ['D0', 'Charge created', 'clock starts · borrower files CHG-1', 'var(--c-mint)'],
          ['D25', 'Prepare', 's.78 pack pre-filled · L3 · RM tells borrower', 'var(--c-amber)'],
          ['D31', 'File as charge-holder', 'borrower missed its 30 days · CHG-1 under s.78', 'var(--c-red)'],
          ['+14 d', 'Registrar notice', 'company has 14 days to register or object', 'var(--c-cyan)'],
          ['D120', 'Routine route ends', 'after this, condonation (CHG-8) is discretionary', 'var(--c-pink)'],
        ].map(([d, t, sub, col], i, arr) => (
          <div key={d} className="sf" style={{ '--accent': col }}>
            <b className="mono">{d}</b><div><div className="t">{t}</div><div className="note">{sub}</div></div>
            {i < arr.length - 1 && <span className="arr">→</span>}
          </div>
        ))}
        <Src kind="law" />
      </div>

      <div className="grid g-4">
        <Kpi label="Within 30 days" icon={ShieldCheck} accent="var(--c-mint)" src="law" sub="normal filing fee"><Count value={w('Within 30 days')} /></Kpi>
        <Kpi label="Additional-fee window" icon={Hourglass} accent="var(--c-amber)" src="law" sub="days 31–60 · costs rising"><Count value={w('Additional-fee window')} /></Kpi>
        <Kpi label="Ad valorem window" icon={ShieldAlert} accent="var(--c-red)" src="law" sub="days 61–120 · highest-cost filing"><Count value={w('Ad valorem window')} /></Kpi>
        <Kpi label="Past day 120" icon={FileWarning} accent="var(--c-pink)" src="law" sub="routine route closed · Regional Director may condone (discretionary)"><Count value={w('Condonation required')} /></Kpi>
      </div>

      <Card icon={Timer} title="Every open ROC obligation on the statutory clock" sub="Each dot is a case, placed by days since charge creation · hover for detail, click to open"
        actions={<div className="legend">{[['Waiting on borrower', 'var(--c-violet)'], ['With MBFSI ops', 'var(--c-mint)'], ['Filed · with ROC', 'var(--c-cyan)'], ['s.78 draft ready', 'var(--c-amber)']].map(([l, c]) => <span key={l}><i style={{ background: c, borderRadius: 9 }} />{l}</span>)}</div>}>
        <div className="clock">
          {ZONES.map((z) => (
            <div key={z.label} className="zone" style={{ left: `${(z.from / MAXD) * 100}%`, width: `${((z.to - z.from) / MAXD) * 100}%`, background: `linear-gradient(180deg, color-mix(in srgb, ${z.col} 13%, transparent), color-mix(in srgb, ${z.col} 3%, transparent))`, borderLeft: `1px dashed color-mix(in srgb, ${z.col} 50%, transparent)` }}>
              <div className="zl" style={{ color: z.col }}>{z.label}<span>{z.sub}</span></div>
            </div>
          ))}
          <div className="today prep" style={{ left: `${(25 / MAXD) * 100}%` }} title="Day 25: prepare the s.78 charge-holder pack" />
          <div className="today file" style={{ left: `${(31 / MAXD) * 100}%` }} title="Day 31: charge-holder filing under s.78 opens" />
          {roc.map((c) => {
            const y = 62 + (hashStr(c.id) % 1000) / 1000 * 180;
            const [, col] = statusOf(c);
            return (
              <div key={c.id} className="dotc" style={{ left: `${(Math.min(c.age, MAXD - 1) / MAXD) * 100}%`, top: y, background: col, boxShadow: `0 0 10px ${col}` }}
                onMouseEnter={() => setHover({ c, x: Math.min(c.age, MAXD - 1) / MAXD, y })} onMouseLeave={() => setHover(null)} onClick={() => setOpenCaseId(c.id)} />
            );
          })}
          {hover && (
            <div className="chart-tip" style={{ position: 'absolute', left: `calc(${hover.x * 100}% + ${hover.x > 0.7 ? -250 : 14}px)`, top: hover.y - 20, zIndex: 9, width: 236, pointerEvents: 'none' }}>
              <div className="tt">{hover.c.customer}</div>
              <div className="tr"><span>Case</span><b>{hover.c.id}</b></div>
              <div className="tr"><span>Age</span><b>{hover.c.age} d</b></div>
              <div className="tr"><span>Status</span><b style={{ fontFamily: 'inherit' }}>{statusOf(hover.c)[0]}</b></div>
              <div className="note" style={{ marginTop: 6 }}>{hover.c.blocker}</div>
            </div>
          )}
          <div className="axis">{[0, 15, 25, 31, 60, 90, 120].map((d) => <span key={d} style={{ left: `${(d / MAXD) * 100}%`, color: d === 25 ? 'var(--c-amber)' : d === 31 ? 'var(--c-red)' : undefined, fontWeight: d === 25 || d === 31 ? 700 : undefined }}>{d === 25 ? 'D25' : d === 31 ? 'D31' : `${d}d`}</span>)}</div>
        </div>
        <p className="note" style={{ marginTop: 12 }}><b style={{ color: 'var(--c-amber)' }}>Dashed amber line = D25 prepare</b>: if the borrower has not filed CHG-1, Sentinel escalates to L3 and pre-fills the charge-holder filing. <b style={{ color: 'var(--c-red)' }}>Solid red line = D31 file</b>: the charge-holder can apply only once the borrower has missed its 30 days (s.78); the Registrar then gives the company 14 days' notice. <b style={{ color: 'var(--c-pink)' }}>Day 120</b> ends the routine filing route; after it, condonation by the Regional Director is discretionary, and an unregistered charge does not bind a liquidator or other creditors if the borrower becomes insolvent. Windows per Companies Act 2013 s.77–78 and the Companies (Registration of Charges) Rules, 2014. Confirm the current fee schedule with the CS team.</p>
      </Card>

      <div className="grid g-main">
        <Card icon={Gavel} title="Section 78 queue · prepare at D25, file from D31" sub={`${queue.length} cases: borrower-side blocker, 20+ days old, CHG-1 not yet filed`} actions={<Src kind="law" />} bodyClass="tight">
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Case</th><th>Borrower · blocker</th><th className="r">Age</th><th className="r">Can file</th><th className="r">Action</th></tr></thead>
              <tbody>
                {(showAll ? queue : queue.slice(0, 8)).map((c) => (
                  <tr key={c.id} onClick={() => setOpenCaseId(c.id)}>
                    <td className="mono" style={{ fontSize: 12.5 }}>{c.id}</td>
                    <td><div style={{ fontWeight: 600 }}>{c.customer}</div><div className="sub">{c.blocker}</div></td>
                    <td className="r mono" style={{ color: c.age > 60 ? 'var(--c-red)' : c.age > 30 ? 'var(--c-amber)' : 'var(--text)' }}>{c.age} d</td>
                    <td className="r mono" style={{ fontSize: 12.5 }}>{c.age > 30 ? <span style={{ color: 'var(--c-red)' }}>now</span> : `${fmtDate(c.s78FileFrom)} · D31`}</td>
                    <td className="r" onClick={(e) => e.stopPropagation()}>
                      {c.s78Prepared ? <span className="chip"><CircleCheck size={13} /> Pack ready</span> : <button className="btn sm amber" onClick={() => caseAction(c.id, 's78')}><Gavel size={13} /> Prepare</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {queue.length > 8 && <div className="pager"><span>{showAll ? queue.length : 8} of {queue.length}</span><button className="btn sm" onClick={() => setShowAll((s) => !s)}>{showAll ? 'Show fewer' : 'Show all'}</button></div>}
        </Card>

        <Card icon={Scale} title="Applicability engine" sub="Decided at sanction, not found later" actions={<Src kind="model" />}>
          <div className="doc-list">
            {[
              ['Private / public limited company', true, 'Charge on its assets → CHG-1 within 30 days'],
              ['Individual / HUF', false, 'Hypothecation on RC only (Vahan)'],
              ['Sole proprietorship', false, 'Not a company · RC flow only'],
              ['Partnership firm', false, 'Not a company · RC flow only'],
            ].map(([k, y, d]) => (
              <div key={k} className="doc" style={{ alignItems: 'flex-start' }}>
                {y ? <Check size={16} style={{ color: 'var(--c-mint)', marginTop: 2 }} /> : <X size={16} style={{ color: 'var(--muted)', marginTop: 2 }} />}
                <div><b style={{ fontSize: 13.5 }}>{k}</b><div className="note">{d}</div></div>
                <span className={`st chip ${y ? '' : 'ghost'}`}>{y ? 'ROC applies' : 'No ROC'}</span>
              </div>
            ))}
          </div>
          <div className="recon" style={{ marginTop: 14, borderColor: 'color-mix(in srgb, var(--c-red) 35%, transparent)' }}>
            <FileWarning size={17} style={{ color: 'var(--c-red)' }} />
            <span><b className="mono">{roc.filter((c) => c.blocker === 'Applicability not identified').length}</b> open cases were not flagged at disbursement today. The engine reads borrower constitution and CIN from LOS, so these get opened on day 0.</span>
          </div>
          <p className="note" style={{ marginTop: 12 }}>Signals: constitution field in LOS · CIN validated against MCA master data · hypothecation deed executed. Edge cases (LLPs, trusts, unusual structures) go to the CS team for review.</p>
        </Card>
      </div>
      <Card icon={ListOrdered} title="Countdown to the next statutory line" sub="Open ROC charges sorted by days left to day 30, 60 or 120 · click to open" actions={<Src kind="law" />} bodyClass="tight">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Case</th><th>Borrower · status</th><th className="r">Age</th><th className="r">Next line</th><th className="r">Days left</th></tr></thead>
            <tbody>
              {(showAllCd ? countdown : countdown.slice(0, 10)).map((c) => (
                <tr key={c.id} onClick={() => setOpenCaseId(c.id)}>
                  <td className="mono" style={{ fontSize: 12.5 }}>{c.id}</td>
                  <td><div style={{ fontWeight: 600 }}>{c.customer}</div><div className="sub">{statusOf(c)[0]} · {c.blocker}</div></td>
                  <td className="r mono">{c.age} d</td>
                  <td className="r mono">Day {c.nextLine}</td>
                  <td className="r mono" style={{ fontWeight: 700, color: c.daysToLine <= 3 ? 'var(--c-red)' : c.daysToLine <= 7 ? 'var(--c-amber)' : 'var(--text)' }}>{c.daysToLine} d</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {countdown.length > 10 && <div className="pager"><span>{showAllCd ? countdown.length : 10} of {countdown.length} · {roc.length - countdown.length} past day 120 not listed</span><button className="btn sm" onClick={() => setShowAllCd((x) => !x)}>{showAllCd ? 'Show fewer' : 'Show all'}</button></div>}
      </Card>

      <p className="note">ROC tracked book: {fmt(620)} obligations · {fmt(roc.length)} open · <Src kind="case" /></p>
    </div>
  );
}
