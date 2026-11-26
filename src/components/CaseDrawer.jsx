import { useMemo } from 'react';
import { X, Send, UserPlus, ArrowUpRight, Gavel, CircleCheck, FileText, Database, Crown, Check, Clock } from 'lucide-react';
import { useStore } from '../store.jsx';
import { buildTimeline } from '../data/generate.js';
import { RC_STAGES, ROC_STAGES, RC_DOCS, ROC_DOCS, ESC_LEVELS } from '../data/constants.js';
import { TypeBadge, Level, Risk } from './ui.jsx';
import { fmtDate, fmtShort, riskColor, ageColor, lakh } from '../lib/util.js';

export default function CaseDrawer() {
  const { openCaseId, setOpenCaseId, cases, caseAction, logs } = useStore();
  const c = cases.find((x) => x.id === openCaseId);
  const timeline = useMemo(() => (c ? [...(logs[c.id] || []), ...buildTimeline(c)].sort((a, b) => b.t - a.t) : []), [c, logs]);
  if (!c) return null;

  const stages = c.type === 'RC' ? RC_STAGES : ROC_STAGES;
  const docPool = c.type === 'RC' ? RC_DOCS.slice(0, 5).concat(['Form 34 (HPA)']) : ROC_DOCS;
  const docs = Array.from(new Set([...docPool.slice(0, 4), ...c.missing]));
  const slaLabel = c.type === 'ROC'
    ? (c.age <= 30 ? `${30 - c.age} days left in statutory 30-day window` : c.statWindow)
    : (c.age <= 30 ? `${30 - c.age} days to internal 30-day SLA` : `${c.age - 30} days past internal SLA`);
  const next = Math.min(4, c.escalation + 1);

  return (
    <>
      <div className="overlay" onClick={() => setOpenCaseId(null)} />
      <aside className="drawer" role="dialog" aria-label={`Case ${c.id}`}>
        <div className="drawer-head" style={{ position: 'relative' }}>
          <button className="tbtn icon close-x" onClick={() => setOpenCaseId(null)} aria-label="Close"><X size={18} /></button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <TypeBadge type={c.type} />
            <span className="mono" style={{ color: 'var(--muted)', fontSize: 13 }}>{c.id}</span>
            <span className={`tier ${c.tier}`}>{c.tier === 'Signature' && <Crown size={12} style={{ verticalAlign: -1 }} />} {c.tier}</span>
            {c.resolved && <span className="chip">Closed</span>}
          </div>
          <h2>{c.customer}</h2>
          <div style={{ color: 'var(--text-2)', fontSize: 13.5 }}>
            {c.model} · {lakh(c.loan)} · {c.city}, {c.stateName} · RTO {c.rto} · Dealer {c.dealer}
          </div>
        </div>

        <div className="drawer-body">
          <div className="kv" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div><div className="k">Age</div><div className="v mono" style={{ color: ageColor(c.age) }}>{c.age} d</div></div>
            <div><div className="k">Closure risk</div><div className="v"><Risk r={c.risk} /></div></div>
            <div><div className="k">Escalation</div><div className="v"><Level l={c.escalation} /></div></div>
            <div><div className="k">Touchpoints</div><div className="v mono">{c.touchpoints}</div></div>
          </div>

          <div className="recon" style={{ borderColor: c.age > 30 ? 'color-mix(in srgb, var(--c-red) 40%, transparent)' : 'var(--line)' }}>
            <Clock size={17} style={{ color: c.age > 30 ? 'var(--c-red)' : 'var(--c-mint)' }} />
            <span>{slaLabel}</span>
            <span className="st mono" style={{ color: 'var(--muted)' }}>Disbursed {fmtDate(c.disbursed)}</span>
          </div>

          <div>
            <div className="section-t">Journey</div>
            <div className="stepper">
              {stages.map((s, i) => (
                <div key={s} className={`step ${i < c.stage || c.resolved ? 'done' : i === c.stage ? 'cur' : ''}`}>
                  <div className="node">{i < c.stage || c.resolved ? <Check size={14} /> : i + 1}</div>
                  <div className="lab">{s}</div>
                </div>
              ))}
            </div>
          </div>

          {!c.resolved && (
            <div className="nba">
              <div className="section-t" style={{ margin: 0, color: 'var(--c-amber)' }}>Next best action · owner: {c.owner}</div>
              <div className="t">{c.s78Prepared ? 'CHG-1 drafted as charge-holder (s.78). Review and submit on MCA V3.' : c.action}</div>
              <div className="note">Blocker: <b>{c.blocker}</b>{c.concierge && <> · <b style={{ color: 'var(--c-amber)' }}>Concierge handling</b>: RM-led outreach, no automated reminders</>}</div>
              <div className="btns">
                <button className="btn sm mint" onClick={() => caseAction(c.id, 'nudge')}><Send size={14} /> {c.concierge ? 'Brief RM' : 'Send nudge'}</button>
                <button className="btn sm" onClick={() => caseAction(c.id, 'agent')}><UserPlus size={14} /> Assign agent</button>
                <button className="btn sm" disabled={c.escalation >= 4} onClick={() => caseAction(c.id, 'escalate')}><ArrowUpRight size={14} /> Escalate to {ESC_LEVELS[next].level}</button>
                {c.type === 'ROC' && c.stage < 3 && !c.s78Prepared && <button className="btn sm amber" onClick={() => caseAction(c.id, 's78')}><Gavel size={14} /> Prepare s.78 filing</button>}
                <button className="btn sm" onClick={() => caseAction(c.id, 'resolve')}><CircleCheck size={14} /> Verify & close</button>
              </div>
            </div>
          )}

          <div>
            <div className="section-t"><Database size={14} /> Source reconciliation</div>
            <div className="doc-list">
              <div className="recon"><span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{c.type === 'RC' ? 'VAHAN' : 'MCA V3'}</span>{c.source}<span className="st chip ghost">{c.autoVerified ? 'API · 06:45' : 'Manual check'}</span></div>
              <div className="recon"><span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>LMS</span>Loan account active · {c.type === 'RC' ? 'hypothecation clause present' : 'charge instrument executed'}<span className="st chip">Matched</span></div>
            </div>
          </div>

          <div>
            <div className="section-t"><FileText size={14} /> Document checklist · OCR-validated</div>
            <div className="doc-list">
              {docs.map((d) => {
                const miss = c.missing.includes(d);
                return (
                  <div className="doc" key={d}>
                    <FileText size={15} style={{ color: miss ? 'var(--c-red)' : 'var(--c-mint)' }} />{d}
                    <span className="st" style={{ color: miss ? 'var(--c-red)' : 'var(--c-mint)' }}>{miss ? 'Missing' : 'Verified'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="section-t">Activity & audit trail</div>
            <div className="timeline">
              {timeline.map((e, i) => (
                <div key={i} className={`tl ${e.kind}`}>
                  <div className="when">{fmtShort(e.t)}</div>
                  <div className="pin" />
                  <div>{e.text}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="note">Risk score {c.risk}/100 = modelled probability the case is still open in 15 days (age vs SLA, blocker type, owner, touch history). <span style={{ color: riskColor(c.risk) }}>Illustrative.</span></div>
        </div>
      </aside>
    </>
  );
}
