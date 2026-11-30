import { Fragment, useMemo, useState } from 'react';
import { Workflow, ChevronRight, Route, User, Store, Briefcase, Bot, Landmark, Ban } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, PageHead, Segmented, Src, BarRow } from '../components/ui.jsx';
import { RC_STAGES, ROC_STAGES, BUCKETS, BUCKET_LABEL, CASE_FACTS } from '../data/constants.js';
import { fmt, median, countBy } from '../lib/util.js';

const BUCKET_COL = { '0-15': 'var(--c-mint)', '16-30': 'var(--c-cyan)', '31-60': 'var(--c-amber)', '60+': 'var(--c-red)' };

const JOURNEY = {
  RC: {
    phases: ['Day 0 · disbursal', 'Day 1–7', 'Day 8–20', 'Day 21–30', 'Closure'],
    actors: [
      ['Customer', User, 'var(--c-violet)', ['Welcome message: what is needed and by when', 'Uploads any missing document via secure link', '', 'Signature tier: RM concierge call, doorstep pickup', '“All done” note; RC available in DigiLocker']],
      ['Dealer', Store, 'var(--c-cyan)', ['Registration task auto-created · 48h SLA', 'Files registration; Form 34 HPA on Vahan', 'TR → permanent; special-number cases flagged', 'Dealer principal pinged (L2) if still open', '']],
      ['Sentinel', Bot, 'var(--c-mint)', ['Opens obligation from LMS; sets expected registration date by cause and state', 'Daily Vahan pull; OCR checks uploads', 'Rule-based risk flag spots likely delays (T-7)', 'Auto-escalates by rule (RC stops at L3); queues field agent', 'Matches HPA on Vahan; vaults evidence']],
      ['MBFSI Ops', Briefcase, 'var(--c-amber)', ['', '', 'Works exceptions only, ranked by risk', 'L1–L3 interventions; state-rule cases to agent', 'Signs off closure']],
      ['RTO / Vahan', Landmark, 'var(--c-pink)', ['', 'Registers vehicle, endorses HPA', 'Special number / permanent RC issued', '', '']],
    ],
  },
  ROC: {
    phases: ['Day 0 · disbursal', 'Day 1–10', 'Day 11–20', 'Day 21–31', 'Closure'],
    actors: [
      ['Borrower company', User, 'var(--c-violet)', ['Checklist: board resolution, deed, DSC', 'Uploads docs; books DSC slot with CS/CFO', 'Signs CHG-1 with DSC', 'If silent: told MBFSI will file under s.78', '']],
      ['Sentinel', Bot, 'var(--c-mint)', ['Rules engine confirms applicability (company borrower) · statutory clock starts', 'Pre-fills CHG-1 from loan file; OCR checks docs', 'Tracks SRN status on MCA V3 daily', 'D25: L3 + s.78 charge-holder pack prepared', 'Confirms charge in MCA index; vaults CHG-2']],
      ['MBFSI Ops / CS', Briefcase, 'var(--c-amber)', ['', 'Exceptions only (missing CIN, unusual constitution)', 'Submits CHG-1 on MCA V3', 'D31: files as charge-holder (s.78) if borrower missed its 30 days', 'Signs off closure']],
      ['MCA / ROC', Landmark, 'var(--c-pink)', ['', '', 'Processes CHG-1, issues SRN', 'On a s.78 filing, gives the company 14 days\' notice; marks defects if any', 'Issues CHG-2 certificate']],
    ],
  },
};

export default function Pipeline() {
  const { openCases, typeFilter } = useStore();
  const [type, setType] = useState(typeFilter === 'ROC' ? 'ROC' : 'RC');
  const [stage, setStage] = useState(null);
  const stages = type === 'RC' ? RC_STAGES : ROC_STAGES;
  const list = useMemo(() => openCases.filter((c) => c.type === type), [openCases, type]);

  const nodes = stages.map((s, i) => {
    if (i === stages.length - 1) return { s, i, n: CASE_FACTS[type].tracked - CASE_FACTS[type].pending, closed: true };
    const cs = list.filter((c) => c.stage === i);
    return { s, i, n: cs.length, med: median(cs.map((c) => c.age)), mix: BUCKETS.map((b) => cs.filter((c) => c.bucket === b).length) };
  });

  const sel = stage !== null && stage < stages.length - 1 ? list.filter((c) => c.stage === stage) : list;
  const blk = Object.entries(countBy(sel, 'blocker')).sort((a, b) => b[1] - a[1]);
  const own = Object.entries(countBy(sel, 'owner')).sort((a, b) => b[1] - a[1]);
  const J = JOURNEY[type];

  return (
    <div className="page">
      <PageHead icon={Workflow} eyebrow="Operations · Execute" title="Journey Pipeline" soft={type === 'RC' ? 'Registration Certificate' : 'ROC charge'}
        lede="Where open obligations sit in the journey and how long they have been there. Click a stage to see what is holding it."
        right={<Segmented value={type} onChange={(t) => { setType(t); setStage(null); }} options={[{ value: 'RC', label: 'RC management' }, { value: 'ROC', label: 'ROC charge creation' }]} />} />

      <Card icon={Route} title="Stage flow" sub="Open cases waiting at each stage · bar = ageing mix · median = days since disbursement" actions={<><div className="legend">{BUCKETS.map((b) => <span key={b}><i style={{ background: BUCKET_COL[b] }} />{BUCKET_LABEL[b]}</span>)}</div><Src kind="model" /></>}>
        <div className="pipe">
          {nodes.map((nd, i) => (
            <Fragment key={nd.s}>
              <div className={`stage-node ${stage === i ? 'on' : ''}`} onClick={() => setStage(stage === i ? null : i)}
                style={nd.closed ? { borderStyle: 'dashed', cursor: 'default' } : undefined}>
                <div className="sn">Stage {i + 1}</div>
                <div className="st">{nd.s}</div>
                <div className="sv" style={{ color: nd.closed ? 'var(--c-mint)' : 'var(--text)' }}>{fmt(nd.n)}</div>
                {nd.closed ? <div className="note">closed in tracked book · <Src kind="case" /></div> : (
                  <>
                    <div className="stack">{nd.mix.map((m, j) => <i key={j} style={{ width: `${(m / Math.max(1, nd.n)) * 100}%`, background: BUCKET_COL[BUCKETS[j]] }} />)}</div>
                    <div className="note">median <b className="mono">{nd.med} d</b> · {Math.round((nd.n / list.length) * 100)}% of open</div>
                  </>
                )}
              </div>
              {i < nodes.length - 1 && <div className="pipe-arrow"><ChevronRight size={20} /></div>}
            </Fragment>
          ))}
        </div>
      </Card>

      <div className="grid g-2">
        <Card icon={Ban} title={`Blockers ${stage !== null && stage < stages.length - 1 ? `· ${stages[stage]}` : '· all stages'}`} sub={`${fmt(sel.length)} open cases`}>
          <div className="bars">{blk.map(([k, v]) => <BarRow key={k} name={k} value={v} max={blk[0][1]} color={type === 'RC' ? 'var(--c-cyan)' : 'var(--c-amber)'} />)}</div>
        </Card>
        <Card icon={User} title="Who holds the next action" sub="Every case has one named owner">
          <div className="bars">{own.map(([k, v]) => <BarRow key={k} name={k} value={v} max={own[0][1]} color="var(--c-violet)" right={<>{fmt(v)} <span>/ {Math.round((v / Math.max(1, sel.length)) * 100)}%</span></>} />)}</div>
        </Card>
      </div>

      <Card icon={Workflow} title="Future-state journey" sub="Who does what, when, under the Control Tower · the system does the chasing, people handle exceptions">
        <div className="table-wrap">
          <div className="swim" style={{ gridTemplateColumns: `170px repeat(${J.phases.length}, minmax(170px, 1fr))`, minWidth: 1000 }}>
            <div />
            {J.phases.map((p) => <div key={p} className="hd">{p}</div>)}
            {J.actors.map(([name, Ic, col, steps]) => (
              <Fragment key={name}>
                <div className="actor"><Ic size={16} style={{ color: col }} />{name}</div>
                {steps.map((st, i) => (
                  <div key={i} className="cellx">{st && <div className="stepx" style={{ '--accent': col }}>{st}</div>}</div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
