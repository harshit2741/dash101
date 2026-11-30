import {
  Boxes, Smartphone, Store, LayoutDashboard, Crown, MonitorCog, Send, Timer, Siren, Bot, Footprints, Scale, Brain, ScanText, Sparkles,
  Database, Archive, ScrollText, Landmark, Car, Building2, Server, MessageCircle, Fingerprint, ArrowDown, Layers, Rocket,
  FileCheck2, Unlock, ShieldCheck, Repeat, IdCard, FileStack, Network,
} from 'lucide-react';
import { Card, PageHead, Src } from '../components/ui.jsx';

const LAYERS = [
  { name: 'Experience', sub: 'Who sees what', accent: 'var(--c-violet)', blocks: [
    [Smartphone, 'Customer', 'WhatsApp nudges and a secure upload link. No app download needed.'],
    [Crown, 'RM concierge', 'Signature-tier cases handled by the RM, with no automated nags.'],
    [Store, 'Dealer portal', 'Tasks with a 48h SLA, Form 34 / TR status, scorecard.'],
    [MonitorCog, 'Ops console', 'One prioritised work queue with next best actions.'],
    [LayoutDashboard, 'Management view', 'Pendency, ageing, risk and compliance in real time.'],
  ] },
  { name: 'Action & workflow', sub: 'Who does what, by when', accent: 'var(--c-cyan)', blocks: [
    [Send, 'Nudge orchestrator', 'Omnichannel, tier-aware, quiet hours, frequency caps.'],
    [Timer, 'Task & SLA engine', 'Every obligation has an owner, a clock and a next step.'],
    [Siren, 'Escalation engine', 'L0–L4 ladder driven by rules and risk score.'],
    [Bot, 'RPA bots', 'Portal steps where no API exists (status pulls, form prefill).'],
    [Footprints, 'Field dispatch', 'Agents for RTO visits and document pickup.'],
  ] },
  { name: 'Intelligence', sub: 'Decide, predict, read', accent: 'var(--c-mint)', blocks: [
    [Scale, 'Rules engine', 'ROC applicability; RC state rules; rule-based risk flag (live from Day 1).'],
    [Brain, 'Delay prediction · later phase', 'ML model trained on outcome data once enough closures are logged; replaces the rule-based flag.'],
    [ScanText, 'Document AI', 'OCR + extraction checks RC, Form 20/21, board resolution.'],
    [Sparkles, 'GenAI copilot', 'Case summaries, drafted messages, "why is this stuck?"'],
  ] },
  { name: 'Obligation core', sub: 'Single source of truth', accent: 'var(--c-amber)', blocks: [
    [Database, 'Obligation register', 'One record per obligation, opened at disbursement.'],
    [Archive, 'Evidence vault', 'Final RC / CHG-2 stored with hash and timestamp.'],
    [ScrollText, 'Audit trail', 'Every touch, change and escalation is logged.'],
  ] },
  { name: 'Integrations', sub: 'Where data comes from', accent: 'var(--c-pink)', blocks: [
    [Server, 'LOS / LMS', 'Sanction and disbursement events open obligations.'],
    [Car, 'Vahan / Parivahan', 'Registration and hypothecation (HPA) status.'],
    [Landmark, 'MCA V3 + DSC', 'Charge index lookup, CHG-1 e-filing with DSC, SRN status.'],
    [Building2, 'Dealer DMS', 'Invoice, TR, delivery and registration events.'],
    [Fingerprint, 'DigiLocker / CKYC', 'Customer-consented document fetch.'],
    [MessageCircle, 'WhatsApp API', 'Two-way messaging and uploads.'],
  ] },
];

const MODULES = [
  { icon: Car, t: 'RC & hypothecation', d: 'Registration plus HPA endorsement, checked against Vahan.', st: 'Wave 1 · case scope', c: 'var(--c-mint)', vol: '12,500 tracked' },
  { icon: Landmark, t: 'ROC charge creation', d: 'Applicability, documents, CHG-1, CHG-2, with the s.78 backstop.', st: 'Wave 1 · case scope', c: 'var(--c-mint)', vol: '620 tracked' },
  { icon: FileCheck2, t: 'ROC charge satisfaction', d: 'CHG-4 on loan closure, so customers get clean records quickly.', st: 'Wave 2', c: 'var(--c-cyan)', vol: 'on closure' },
  { icon: Unlock, t: 'HPA removal & NOC', d: 'Form 35 and NOC issue at loan closure, tracked to Vahan.', st: 'Wave 2', c: 'var(--c-cyan)', vol: 'on closure' },
  { icon: ShieldCheck, t: 'Insurance continuity', d: 'Renewal and financier endorsement on the policy, before expiry.', st: 'Wave 2', c: 'var(--c-cyan)', vol: 'annual' },
  { icon: Repeat, t: 'NACH / e-mandate health', d: 'Mandate bounces and expiry spotted before EMI failure.', st: 'Wave 3', c: 'var(--c-violet)', vol: 'monthly' },
  { icon: IdCard, t: 'Periodic KYC refresh', d: 'Re-KYC due dates, using CKYC and secure links.', st: 'Wave 3', c: 'var(--c-violet)', vol: 'risk-based' },
  { icon: FileStack, t: 'Post-disbursal documents', d: 'Final invoice, stamped agreement and other PDD items.', st: 'Wave 3', c: 'var(--c-violet)', vol: 'per loan' },
];

const ROADMAP = [
  { p: 'Quick wins', w: '0–3 months', c: 'var(--c-mint)', items: ['Obligation register auto-fed from LMS', 'Ageing & owner dashboard (this view)', 'WhatsApp nudges + secure upload link', 'Dealer SLA in dealer agreements'] },
  { p: 'Build', w: '3–9 months', c: 'var(--c-cyan)', items: ['Vahan + MCA V3 status integration / RPA', 'Document AI on RC, Form 20/21, CHG docs', 'Rules engine + L0–L4 escalation', 'Section 78 playbook with CS team'] },
  { p: 'Scale', w: '9–18 months', c: 'var(--c-violet)', items: ['Delay-prediction model in production', 'GenAI copilot for ops & RMs', 'Wave 2 & 3 obligation modules', 'Dealer scorecards tied to incentives'] },
];

export default function Modules() {
  return (
    <div className="page">
      <PageHead icon={Boxes} eyebrow="Leadership · Strategy" title="Architecture & Scale" soft="one engine, many obligations"
        lede="RC and ROC are two playbooks on one obligation engine. Any post-disbursement duty with a trigger, an owner, a deadline and evidence can be added as a new module." />

      <Card icon={Network} title="Control Tower architecture" sub="Five layers · hover a block for its role" actions={<Src kind="model" />}>
        <div className="arch">
          {LAYERS.map((L, i) => (
            <div key={L.name}>
              <div className="layer" style={{ '--accent': L.accent }}>
                <div className="ln" style={{ borderColor: `color-mix(in srgb, ${L.accent} 45%, transparent)`, background: `color-mix(in srgb, ${L.accent} 8%, transparent)` }}>
                  <b style={{ color: L.accent }}>{L.name}</b><span>{L.sub}</span>
                </div>
                <div className="blocks">
                  {L.blocks.map(([Ic, t, d]) => (
                    <div key={t} className="blk"><div className="bt"><Ic size={16} />{t}</div><div className="bd">{d}</div></div>
                  ))}
                </div>
              </div>
              {i < LAYERS.length - 1 && <div className="flow-arrow"><ArrowDown size={16} /></div>}
            </div>
          ))}
        </div>
      </Card>

      <Card icon={Layers} title="Obligation modules" sub="The case covers Wave 1 (RC and ROC). Waves 2–3 are outside its scope and only show the engine extends.">
        <div className="grid g-4">
          {MODULES.map((m) => (
            <div key={m.t} className="module glass" style={{ '--accent': m.c }}>
              <div className="mh"><div className="mi"><m.icon size={20} /></div><span className="chip status" style={{ background: `color-mix(in srgb, ${m.c} 14%, transparent)`, color: m.c, borderColor: `color-mix(in srgb, ${m.c} 30%, transparent)` }}>{m.st}</span></div>
              <div className="mt">{m.t}</div>
              <div className="md">{m.d}</div>
              <div className="note" style={{ marginTop: 'auto' }}>Volume: <b className="mono">{m.vol}</b></div>
            </div>
          ))}
        </div>
      </Card>

      <Card icon={Rocket} title="Implementation roadmap" sub="Quick wins first, platform next, then scale">
        <div className="grid g-3">
          {ROADMAP.map((r, i) => (
            <div key={r.p} className="module glass" style={{ '--accent': r.c }}>
              <div className="mh">
                <div className="mi mono" style={{ fontWeight: 700 }}>{i + 1}</div>
                <div><div className="mt">{r.p}</div><div className="note">{r.w}</div></div>
              </div>
              <div className="doc-list">
                {r.items.map((it) => <div key={it} className="doc"><span className="dot" style={{ background: r.c, boxShadow: 'none' }} />{it}</div>)}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
