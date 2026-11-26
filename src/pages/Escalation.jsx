import { useMemo, useState } from 'react';
import { Siren, ListTree, CalendarClock, Zap } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, PageHead, Src, Switch } from '../components/ui.jsx';
import { ESC_LEVELS } from '../data/constants.js';
import { fmt } from '../lib/util.js';

const RULES = [
  { id: 'r1', name: 'Gentle start', text: 'WHEN type = RC AND age 3–10 d AND owner ∈ {Customer, Dealer} AND tier ≠ Signature THEN L0 WhatsApp nudge every 3 days', f: (c) => c.type === 'RC' && c.age >= 3 && c.age <= 10 && ['Customer', 'Dealer'].includes(c.owner) && !c.concierge },
  { id: 'r2', name: 'Predictive pre-emption', text: 'WHEN risk ≥ 70 AND days to SLA ≤ 7 THEN L1 ops call today + next best action', f: (c) => c.breachSoon },
  { id: 'r3', name: 'Dealer SLA breach', text: 'WHEN owner = Dealer AND age ≥ 15 d THEN L2 dealer principal + scorecard hit', f: (c) => c.owner === 'Dealer' && c.age >= 15 },
  { id: 'r4', name: 'RC long tail', text: 'WHEN type = RC AND age > 45 d THEN L3 regional head review + field agent', f: (c) => c.type === 'RC' && c.age > 45 },
  { id: 'r5', name: 'ROC day-25 trigger', text: 'WHEN type = ROC AND age ≥ 25 d AND CHG-1 not filed THEN L3 + prepare s.78 charge-holder filing', f: (c) => c.type === 'ROC' && c.age >= 25 && c.stage < 3 },
  { id: 'r6', name: 'ROC statutory breach', text: 'WHEN type = ROC AND age > 30 d THEN L4 Risk & Compliance + compliance register entry', f: (c) => c.type === 'ROC' && c.age > 30 },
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
  const queued = useMemo(() => {
    const ids = new Set();
    RULES.filter((r) => on[r.id] && !r.guard).forEach((r) => scoped.filter(r.f).forEach((c) => ids.add(c.id)));
    return ids.size;
  }, [scoped, on]);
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
        lede="Escalations fire from rules and risk scores, with a named owner and a timestamp. Guardrails protect premium customers from being over-chased."
        right={<><span className="chip red"><Zap size={13} /> {fmt(queued)} actions queued today</span><span className="chip amber">{fmt(protectedN)} cases under guardrails</span></>} />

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
              <div><div className="rn">{r.name} {r.guard && <span className="chip amber" style={{ padding: '2px 8px', fontSize: 11 }}>guardrail</span>}</div><Code text={r.text} /></div>
              <span className="mono" style={{ fontWeight: 700, fontSize: 18, color: r.guard ? 'var(--c-amber)' : 'var(--c-mint)' }}>{fmt(counts[r.id])}</span>
              <Switch on={on[r.id]} onChange={(v) => setOn((o) => ({ ...o, [r.id]: v }))} label={r.name} />
            </div>
          ))}
        </Card>

        <Card icon={CalendarClock} title="When each level fires" sub="Days since disbursement (RC) / charge creation (ROC)">
          <table className="tbl" style={{ fontSize: 13 }}>
            <thead><tr><th>Level</th><th className="r">RC</th><th className="r">ROC</th></tr></thead>
            <tbody>
              {[['L0', '0–10', '0–7'], ['L1', '11–25', '8–15'], ['L2', '26–45', '16–25'], ['L3', '46–75', '26–30'], ['L4', '> 75', '> 30']].map(([l, a, b], i) => (
                <tr key={l} style={{ cursor: 'default' }}>
                  <td><span className="lvl" style={{ color: ESC_LEVELS[i].color }}>{l}</span> <span style={{ marginLeft: 8 }}>{ESC_LEVELS[i].name}</span></td>
                  <td className="r mono">{a}</td><td className="r mono">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note" style={{ marginTop: 14 }}>A risk score ≥ 95 moves a case up one level early. ROC runs on a shorter ladder because the 30-day limit is a legal deadline; RC uses a 30-day internal SLA.</p>
          <div className="recon" style={{ marginTop: 10 }}><span className="dot" />Every escalation sends the owner a case pack: status, missing items, history, suggested message.</div>
        </Card>
      </div>
    </div>
  );
}
