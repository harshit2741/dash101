import { useMemo, useState } from 'react';
import { Siren, ListTree, CalendarClock, Bot, UserRound, Hand } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, PageHead, Src, Switch, How } from '../components/ui.jsx';
import { ESC_LEVELS } from '../data/constants.js';
import { fmt } from '../lib/util.js';

// mode: auto = sent by the system with no person involved · human = needs a person today
const RULES = [
  { id: 'r1', mode: 'auto', name: 'Gentle start', text: 'WHEN type = RC AND age 3–10 d AND owner ∈ {Customer, Dealer} AND tier ≠ Signature THEN L0 WhatsApp nudge every 3 days', f: (c) => c.type === 'RC' && c.age >= 3 && c.age <= 10 && ['Customer', 'Dealer'].includes(c.owner) && !c.concierge },
  { id: 'r2', mode: 'human', name: 'Risk-flag pre-emption', text: 'WHEN risk points ≥ 70 AND ≤ 7 days to expected date (RC) / day 30 (ROC) THEN L1 ops call today + next best action', f: (c) => c.breachSoon },
  { id: 'r3', mode: 'auto', name: 'Dealer SLA breach', text: 'WHEN owner = Dealer AND age ≥ 15 d THEN L2 dealer-portal task to principal + scorecard hit', f: (c) => c.owner === 'Dealer' && c.age >= 15 },
  { id: 'r4', mode: 'human', name: 'RC long tail', text: 'WHEN type = RC AND age > 45 d AND weekly review slot due THEN L3 regional head batch review + field agent (RC stops at L3)', f: (c) => c.type === 'RC' && c.age > 45 && (c.age - 46) % 7 === 0 },
  { id: 'r4b', mode: 'auto', name: 'RC long-tail status pull', text: 'WHEN type = RC AND age > 45 d THEN daily Vahan re-check + auto-update owner task (no call)', f: (c) => c.type === 'RC' && c.age > 45 },
  { id: 'r9', mode: 'human', name: 'RC risk trigger', text: 'WHEN type = RC AND HPA missing AND EMI overdue 30+ d THEN L4 Risk & Compliance', f: (c) => c.riskTrigger },
  { id: 'r5', mode: 'auto', name: 'ROC day-25 prepare', text: 'WHEN type = ROC AND age 25–30 d AND CHG-1 not filed THEN L3 + system pre-fills s.78 charge-holder pack', f: (c) => c.type === 'ROC' && c.age >= 25 && c.age <= 30 && c.stage < 3 },
  { id: 'r6', mode: 'human', name: 'ROC day-31 file', text: 'WHEN type = ROC AND age > 30 d AND CHG-1 not filed THEN L4 Risk & Compliance + file CHG-1 under s.78', f: (c) => c.type === 'ROC' && c.age > 30 && c.stage < 3 },
  { id: 'r7', name: 'Signature guardrail', text: 'WHEN tier = Signature THEN suppress automated nudges, RM concierge only, max 1 contact / week', f: (c) => c.concierge, guard: true },
  { id: 'r8', name: 'Contact fatigue', text: 'WHEN touchpoints ≥ 6 AND last contact ≤ 2 d THEN pause nudges 72h and switch channel', f: (c) => c.touchpoints >= 6 && c.lastContact <= 2, guard: true },
];

function Code({ text }) {
  const parts = text.split(/\b(WHEN|AND|THEN)\b/);
  return <code>{parts.map((p, i) => (p === 'WHEN' || p === 'AND' ? <span key={i} className="kw">{p}</span> : p === 'THEN' ? <span key={i} className="then">{p}</span> : <span key={i}>{p}</span>))}</code>;
}

export default function Escalation() {
  const { scoped } = useStore();
  const [on, setOn] = useState(Object.fromEntries(RULES.map((r) => [r.id, true])));
  const counts = useMemo(() => Object.fromEntries(RULES.map((r) => [r.id, scoped.filter(r.f).length])), [scoped]);
  const split = useMemo(() => {
    const human = new Set();
    const auto = new Set();
    RULES.filter((r) => on[r.id] && r.mode === 'human').forEach((r) => scoped.filter(r.f).forEach((c) => human.add(c.id)));
    RULES.filter((r) => on[r.id] && r.mode === 'auto').forEach((r) => scoped.filter(r.f).forEach((c) => { if (!human.has(c.id)) auto.add(c.id); }));
    return { human: human.size, auto: auto.size };
  }, [scoped, on]);
  const manualToday = scoped.filter((c) => c.manual).length;
  const protectedN = useMemo(() => {
    const ids = new Set();
    RULES.filter((r) => on[r.id] && r.guard).forEach((r) => scoped.filter(r.f).forEach((c) => ids.add(c.id)));
    return ids.size;
  }, [scoped, on]);

  const ladder = ESC_LEVELS.map((e, i) => ({ ...e, n: scoped.filter((c) => c.escalation === i).length }));
  const maxL = Math.max(1, ...ladder.map((l) => l.n));

  return (
    <div className="page">
      <PageHead icon={Siren} eyebrow="Risk · Compliance" title="Escalation Engine" soft="rule-driven"
        lede="Escalations fire from rules and rule-based risk points, with a named owner and a timestamp. Most of the day's actions go out automatically; people only handle exceptions. Guardrails protect premium customers from being over-chased."
        right={<span className="chip amber">{fmt(protectedN)} cases under guardrails</span>} />

      <div className="grid g-3">
        <div className="kpi glass" style={{ '--accent': 'var(--c-mint)' }}>
          <div className="kpi-top"><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Automatic actions today <Src kind="model" /></span><Bot size={19} /></div>
          <div className="kpi-value"><How how="Cases touched only by auto rules (L0 nudges, dealer-portal tasks, s.78 pack pre-fill); no person involved">{fmt(split.auto)}</How></div>
          <div className="kpi-sub">nudges, portal tasks and pre-filled packs · no person involved</div>
        </div>
        <div className="kpi glass" style={{ '--accent': 'var(--c-amber)' }}>
          <div className="kpi-top"><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Human actions today <Src kind="model" /></span><UserRound size={19} /></div>
          <div className="kpi-value"><How how="Cases hit by at least one human rule: risk-flag call, regional review, L4 compliance, s.78 filing">{fmt(split.human)}</How></div>
          <div className="kpi-sub">calls, reviews and filings · exceptions only</div>
        </div>
        <div className="kpi glass" style={{ '--accent': 'var(--c-red)' }}>
          <div className="kpi-top"><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Today's process: manual follow-up <Src kind="case" /></span><Hand size={19} /></div>
          <div className="kpi-value"><How how={`${fmt(scoped.filter((c) => c.manual && c.type === 'RC').length)} RC (65%) + ${scoped.filter((c) => c.manual && c.type === 'ROC').length} ROC (80%) open cases are chased by hand`}>{fmt(manualToday)}</How></div>
          <div className="kpi-sub">open cases chased by hand today (RC 65% · ROC 80%)</div>
        </div>
      </div>

      <Card icon={Siren} title="Escalation ladder" sub="Open items at each level right now" actions={<Src kind="model" />}>
        <div className="ladder">
          {ladder.map((l) => (
            <div key={l.level} className="rung" style={{ '--accent': l.color, '--h': `${(l.n / maxL) * 100}%`, minHeight: 170 }}>
              <div className="rl">{l.level}</div>
              <div style={{ fontWeight: 700 }}>{l.name}</div>
              <div className="rv">{fmt(l.n)}</div>
              <div className="note">{l.who} · {l.channel}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid g-main">
        <Card icon={ListTree} title="Rule book" sub="Toggle a rule to see how the day's workload changes · counts are live" actions={<Src kind="model" />}>
          {RULES.map((r) => (
            <div key={r.id} className={`rule ${on[r.id] ? '' : 'off'}`}>
              <span className="mono" style={{ color: 'var(--muted)', fontSize: 12 }}>{r.id.toUpperCase()}</span>
              <div><div className="rn">{r.name} {r.guard ? <span className="chip amber" style={{ padding: '2px 8px', fontSize: 11 }}>guardrail</span> : <span className={`chip ${r.mode === 'auto' ? '' : 'violet'}`} style={{ padding: '2px 8px', fontSize: 11 }}>{r.mode === 'auto' ? 'automatic' : 'human'}</span>}</div><Code text={r.text} /></div>
              <span className="mono" style={{ fontWeight: 700, fontSize: 18, color: r.guard ? 'var(--c-amber)' : 'var(--c-mint)' }}>{fmt(counts[r.id])}</span>
              <Switch on={on[r.id]} onChange={(v) => setOn((o) => ({ ...o, [r.id]: v }))} label={r.name} />
            </div>
          ))}
        </Card>

        <Card icon={CalendarClock} title="When each level fires" sub="Days since disbursement (RC) / charge creation (ROC)">
          <table className="tbl" style={{ fontSize: 13 }}>
            <thead><tr><th>Level</th><th className="r">RC</th><th className="r">ROC</th></tr></thead>
            <tbody>
              {[['L0', '0–10', '0–7'], ['L1', '11–25', '8–15'], ['L2', '26–45', '16–25'], ['L3', '> 45', '26–30'], ['L4', 'risk trigger only', '> 30']].map(([l, a, b], i) => (
                <tr key={l} style={{ cursor: 'default' }}>
                  <td><span className="lvl" style={{ color: ESC_LEVELS[i].color }}>{l}</span> <span style={{ marginLeft: 8 }}>{ESC_LEVELS[i].name}</span></td>
                  <td className="r mono">{a}</td><td className="r mono">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note" style={{ marginTop: 14 }}>Risk points ≥ 95 move a case up one level early. <b>RC stops at L3</b> (regional head) unless there is a risk trigger, such as a missing HPA on a loan in default. ROC runs on a shorter ladder because the 30-day limit is a legal deadline; RC is measured against an expected registration date, which is a forecast, not a deadline.</p>
          <div className="recon" style={{ marginTop: 10 }}><span className="dot" />Every escalation sends the owner a case pack: status, missing items, history, suggested message.</div>
        </Card>
      </div>
    </div>
  );
}
