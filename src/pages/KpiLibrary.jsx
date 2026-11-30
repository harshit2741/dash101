import { Gauge, CalendarDays, Lock, Users2, CalendarCheck, Landmark, ShieldCheck, Fingerprint, ScrollText, KeyRound, BadgeCheck } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, PageHead, Src, How } from '../components/ui.jsx';
import { pct } from '../lib/util.js';

export default function KpiLibrary() {
  const { openCases } = useStore();
  const rc = openCases.filter((c) => c.type === 'RC');
  const roc = openCases.filter((c) => c.type === 'ROC');
  const o30 = (l) => pct(l.filter((c) => c.age > 30).length, l.length, 0);

  const K = [
    ['Pendency rate', 'Open obligations ÷ obligations tracked', 'Head of Ops', 'Daily', `${pct(rc.length, 12500)}% / ${pct(roc.length, 620)}%`, '6.3% / 3.5%', 'R', 'case', `RC ${rc.length} ÷ 12,500 · ROC ${roc.length} ÷ 620`],
    ['Ageing > 30 days', 'Open items older than 30 d ÷ open items', 'Head of Ops', 'Daily', `${o30(rc)}% / ${o30(roc)}%`, '< 15% / 0%', 'R', 'case', `RC ${rc.filter((c) => c.age > 30).length} ÷ ${rc.length} · ROC ${roc.filter((c) => c.age > 30).length} ÷ ${roc.length}`],
    ['RC past expected registration date', 'Open RC past the date set by cause and state ÷ open RC', 'Head of Ops', 'Daily', `${pct(rc.filter((c) => c.daysToSla < 0).length, rc.length, 0)}%`, '< 15%', 'R', 'model'],
    ['ROC filed within 30 days', 'Charges with CHG-1 filed ≤ 30 d ÷ charges created', 'Compliance', 'Daily', `${pct(620 - roc.filter((c) => c.age > 30).length, 620)}%`, '100%', 'A', 'case', `(620 − ${roc.filter((c) => c.age > 30).length} past day 30) ÷ 620`],
    ['Manual follow-up share', 'Cases needing a human touch ÷ open cases', 'Ops excellence', 'Weekly', '65% / 80%', '20% / 35%', 'R', 'case'],
    ['Touchpoints per open case', 'Stakeholder contacts ÷ open cases', 'Ops excellence', 'Weekly', '3.2 / 4.5', '1.8 / 2.8', 'A', 'case'],
    ['Median TAT to closure', 'Days from disbursement to evidence vaulted', 'Head of Ops', 'Weekly', '24 d / 34 d', '15 d / 20 d', 'A', 'model'],
    ['Straight-through verification', 'Status confirmed via API / RPA ÷ all status checks', 'Technology', 'Daily', '≈ 0% (manual)', '≥ 70%', 'R', 'assume'],
    ['First-time-right documents', 'Docs passing OCR validation first time ÷ received', 'Ops', 'Weekly', '72%', '≥ 90%', 'A', 'model'],
    ['Dealer 48h SLA adherence', 'Dealer tasks closed in 48h ÷ dealer tasks', 'Dealer network', 'Weekly', '60%', '≥ 85%', 'A', 'model'],
    ['Risk-flag precision', 'Rule-flagged cases that did miss their date ÷ flagged', 'Analytics', 'Monthly', 'n/a (new)', '≥ 75%', 'G', 'model'],
    ['L2+ escalation cycle time', 'Median days from L2+ escalation to closure', 'Regional heads', 'Weekly', '9 d', '≤ 4 d', 'A', 'model'],
    ['Signature-tier NPS', 'Post-closure pulse, top-tier customers', 'CX', 'Monthly', '+52', '≥ +60', 'G', 'model'],
  ];
  const rag = { R: ['Off track', 'var(--c-red)'], A: ['Watch', 'var(--c-amber)'], G: ['On track', 'var(--c-mint)'] };

  const cadence = [
    [Users2, 'Daily · 09:30', 'Ops huddle', 'Work queue top 50 by risk points; risk-flagged cases; L1–L2 actions'],
    [CalendarCheck, 'Weekly', 'Dealer review', 'Dealer scorecards, SLA misses, Form 34 / TR backlog'],
    [Landmark, 'Monthly', 'Risk committee', 'ROC compliance register, L4 cases, s.78 filings, model drift'],
    [ShieldCheck, 'Quarterly', 'Audit & board', 'Evidence-vault sampling, control testing, KPI trend vs target'],
  ];
  const controls = [
    [BadgeCheck, 'Maker-checker on closure', 'A case closes only after source match (Vahan / MCA) and a second sign-off.'],
    [Fingerprint, 'Tamper-evident evidence', 'RC / CHG-2 stored with hash and timestamp; any change is detectable.'],
    [ScrollText, 'Immutable audit trail', 'Every touch, status change and escalation logged with actor and time.'],
    [KeyRound, 'Role-based access', 'Dealers see their own tasks; customer data masked outside need-to-know.'],
  ];

  return (
    <div className="page">
      <PageHead icon={Gauge} eyebrow="Risk · Governance" title="KPI Library" soft="what we measure, who owns it"
        lede="Each KPI has a formula, an owner, a review cadence and a target, so the dashboard runs the business instead of decorating it." />

      <Card icon={Gauge} title="KPI definitions" sub="Current = today (RC / ROC where split) · targets are Year-1" bodyClass="tight">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>KPI</th><th>Formula</th><th>Owner</th><th>Cadence</th><th className="r">Current</th><th className="r">Target</th><th>Status</th><th>Source</th></tr></thead>
            <tbody>
              {K.map(([k, f, o, c, cur, t, r, src, how]) => (
                <tr key={k} style={{ cursor: 'default' }}>
                  <td style={{ fontWeight: 700 }}>{k}</td>
                  <td style={{ whiteSpace: 'normal', minWidth: 240, color: 'var(--text-2)' }}>{f}</td>
                  <td>{o}</td><td>{c}</td>
                  <td className="r mono"><How how={how}>{cur}</How></td><td className="r mono" style={{ color: 'var(--c-mint)' }}>{t}</td>
                  <td><span className="chip" style={{ background: `color-mix(in srgb, ${rag[r][1]} 14%, transparent)`, color: rag[r][1], borderColor: `color-mix(in srgb, ${rag[r][1]} 30%, transparent)` }}>{rag[r][0]}</span></td>
                  <td><Src kind={src} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid g-main">
        <Card icon={CalendarDays} title="Governance cadence" sub="Which forum looks at which view">
          <div className="grid g-2">
            {cadence.map(([Ic, w, t, d]) => (
              <div key={t} className="module glass" style={{ '--accent': 'var(--c-cyan)' }}>
                <div className="mh"><div className="mi"><Ic size={19} /></div><div><div className="mt">{t}</div><div className="note mono">{w}</div></div></div>
                <div className="md">{d}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card icon={Lock} title="Controls built in" sub="So the tower is also an audit asset">
          <div className="doc-list">
            {controls.map(([Ic, t, d]) => (
              <div key={t} className="doc" style={{ alignItems: 'flex-start' }}>
                <Ic size={17} style={{ color: 'var(--c-mint)', marginTop: 2, flex: 'none' }} />
                <div><b>{t}</b><div className="note">{d}</div></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
