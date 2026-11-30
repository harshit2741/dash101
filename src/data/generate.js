import {
  AS_OF, CASE_FACTS, BUCKETS, bucketOf, STATES, MODELS,
  RC_BLOCKERS, ROC_BLOCKERS, RC_DOCS, ROC_DOCS, RC_STAGES, ROC_STAGES, RC_EXPECTED_DAYS, STATE_REG_ADJ, natureOf,
  FIRST_NAMES, LAST_NAMES, CORP_A, CORP_B,
} from './constants.js';

// Deterministic PRNG so every screen (and every teammate) sees the same book
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const DAY = 86400000;
const ZONES = ['North', 'South', 'East', 'West', 'Central'];
const OWNER_W = { Customer: 0.5, Dealer: 0.4, 'RTO / Vahan': 0.6, 'MCA / ROC': 0.1, 'MBFSI Ops': 0.2, 'Field agent': 0.35 };

function weighted(rng, items, wf) {
  const total = items.reduce((s, x) => s + wf(x), 0);
  let r = rng() * total;
  for (const x of items) { r -= wf(x); if (r <= 0) return x; }
  return items[items.length - 1];
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const randInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

function distributeExact(weights, total) {
  const W = weights.reduce((s, w) => s + w, 0);
  const raw = weights.map((w) => (w / W) * total);
  const base = raw.map(Math.floor);
  let rem = total - base.reduce((s, x) => s + x, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < rem; k++) base[order[k % order.length][1]] += 1;
  return base;
}

function buildDealers(rng) {
  const dealers = [];
  STATES.forEach((s) => {
    const n = Math.max(2, Math.round(s.w / 4));
    for (let i = 0; i < n; i++) {
      const city = s.cities[i % s.cities.length];
      dealers.push({
        code: `D-${s.code}${String(i + 1).padStart(2, '0')}`,
        name: `${city} ${ZONES[i % ZONES.length]}`,
        city, state: s.code,
        slowness: 0.55 + rng() * 1.1, // >1 means slower to close
      });
    }
  });
  return dealers;
}

function makeCases(type, rng, dealers, startSeq) {
  const facts = CASE_FACTS[type];
  const BLK = type === 'RC' ? RC_BLOCKERS : ROC_BLOCKERS;
  const blkKeys = Object.keys(BLK);
  const cases = [];
  let seq = startSeq;

  BUCKETS.forEach((b, bi) => {
    const n = facts.ageing[b];
    for (let i = 0; i < n; i++) {
      let age;
      if (b === '0-15') age = randInt(rng, 0, 15);
      else if (b === '16-30') age = randInt(rng, 16, 30);
      else if (b === '31-60') age = randInt(rng, 31, 60);
      else age = type === 'RC' ? 61 + Math.floor(Math.pow(rng(), 1.7) * 90) : 61 + Math.floor(Math.pow(rng(), 1.6) * 70);

      const state = weighted(rng, STATES, (s) => s.w);
      const stateDealers = dealers.filter((d) => d.state === state.code);
      const dealer = weighted(rng, stateDealers, (d) => (bi >= 2 ? d.slowness : 1 / d.slowness));
      const model = weighted(rng, MODELS, (m) => m.w * (type === 'ROC' ? m.corp : 1));
      const corporate = type === 'ROC' || rng() < 0.22;
      const customer = corporate
        ? `${pick(rng, CORP_A)} ${pick(rng, CORP_B)} ${rng() < 0.85 ? 'Pvt Ltd' : 'Ltd'}`
        : `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;

      const blockerKey = weighted(rng, blkKeys, (k) => BLK[k].w[bi]);
      const blk = BLK[blockerKey];
      const owner = blk.owner.length > 1 && rng() > 0.65 ? blk.owner[1] : blk.owner[0];

      let stage = blk.stage;
      if (type === 'RC') {
        if (blockerKey === 'Document gap') { const r = rng(); stage = r < 0.45 ? 0 : r < 0.75 ? 2 : 3; }
        if (blockerKey === 'Dealer dependency') stage = rng() < 0.6 ? 0 : 1;
        if (blockerKey === 'Customer unresponsive') { const r = rng(); stage = r < 0.5 ? 3 : r < 0.8 ? 2 : 0; }
        if (age <= 2 && stage > 0) stage = 0;
      } else {
        if (blockerKey === 'Customer unresponsive') stage = rng() < 0.5 ? 1 : 2;
      }

      const docPool = type === 'RC' ? RC_DOCS : ROC_DOCS;
      const needsDocs = ['Document gap', 'Board resolution / deed pending', 'DSC / signatory coordination', 'CHG-1 defect · resubmission'].includes(blockerKey);
      const missing = [];
      const nMissing = needsDocs ? randInt(rng, 1, 2) : rng() < 0.25 ? 1 : 0;
      while (missing.length < nMissing) { const d = pick(rng, docPool); if (!missing.includes(d)) missing.push(d); }
      if (blockerKey === 'HPA not endorsed on RC' && !missing.includes('Form 34 (HPA)')) missing.push('Form 34 (HPA)');
      if (blockerKey === 'Board resolution / deed pending' && !missing.some((m) => m === 'Board resolution' || m === 'Hypothecation deed')) missing.unshift('Board resolution');
      if (blockerKey === 'DSC / signatory coordination' && !missing.includes('DSC of director')) missing.unshift('DSC of director');

      const disbursed = new Date(AS_OF.getTime() - age * DAY);
      const yymm = `${String(disbursed.getFullYear()).slice(2)}${String(disbursed.getMonth() + 1).padStart(2, '0')}`;
      seq += randInt(rng, 3, 11);
      const id = `${type}-${yymm}-${String(seq).padStart(5, '0')}`;
      const price = model.price[0] + rng() * (model.price[1] - model.price[0]);
      const loan = Math.round(price * (0.62 + rng() * 0.23) * 2) / 2;

      cases.push({
        id, type, age, bucket: bucketOf(age), disbursed: disbursed.toISOString(),
        customer, corporate, tier: model.tier, model: model.name, loan,
        state: state.code, stateName: state.name, city: dealer.city, rto: pick(rng, state.rto),
        dealer: dealer.code, dealerName: dealer.name,
        blocker: blockerKey, owner, stage, missing,
        action: blk.action, blockerWeight: blk.weight,
        lastContact: Math.min(age, age > 45 ? randInt(rng, 2, 14) : randInt(rng, 0, 6)),
        channel: pick(rng, ['WhatsApp', 'Call', 'Email', 'Dealer portal', 'Field visit']),
        autoVerified: rng() < (type === 'RC' ? 0.78 : 0.7),
        _w: 0.4 + age / 10 + blk.weight * 2 + (model.tier === 'Signature' ? 0.5 : 0) + rng() * 1.5,
        _n: rng(),
      });
    }
  });

  // Touchpoints – distributed so the average matches the case exactly
  const tpTotal = Math.round(facts.avgTouchpoints * facts.pending);
  const tps = distributeExact(cases.map((c) => c._w), tpTotal);
  cases.forEach((c, i) => { c.touchpoints = tps[i]; });

  // Manual follow-up flag – exact share from the case, skewed to high-touch cases
  const k = Math.round(facts.manualShare * facts.pending);
  [...cases].sort((a, b) => b.touchpoints + b._n * 0.8 - (a.touchpoints + a._n * 0.8)).slice(0, k).forEach((c) => { c.manual = true; });

  cases.forEach((c) => {
    c.manual = !!c.manual;
    const x = -3.7 + 2.2 * Math.min(c.age / 30, 1.6) + 2.0 * c.blockerWeight + OWNER_W[c.owner] + 0.15 * c.touchpoints + (c._n - 0.5) * 1.2 + (type === 'ROC' ? 0.4 : 0);
    // Rule-based risk points (fixed formula, not a trained model)
    c.risk = Math.max(2, Math.min(99, Math.round(100 / (1 + Math.exp(-x)))));
    c.nature = natureOf(c.blocker);
    if (type === 'RC') {
      // RC is a forecast: compare against the expected registration date for this cause and state
      c.expectedDays = RC_EXPECTED_DAYS[c.blocker] + (STATE_REG_ADJ[c.state] || 0);
      c.expectedDate = new Date(new Date(c.disbursed).getTime() + c.expectedDays * DAY).toISOString();
      c.daysToSla = c.expectedDays - c.age;
      // Risk trigger that justifies L4 on an RC case: HPA missing on a loan whose EMI is 30+ days overdue (modelled)
      c.emiOverdue = c.age > 35 && hashStr(`${c.id}|emi`) % 100 < 4;
      c.riskTrigger = c.emiOverdue && (c.blocker === 'HPA not endorsed on RC' || c.missing.includes('Form 34 (HPA)'));
    } else {
      // ROC is a legal deadline: 30 days from charge creation (taken as the disbursement date)
      c.daysToSla = 30 - c.age;
      c.riskTrigger = false;
    }
    c.breachSoon = c.daysToSla >= 0 && c.daysToSla <= 7 && c.risk >= 70;
    c.concierge = c.tier === 'Signature';

    let lvl;
    if (type === 'RC') {
      // RC stops at L3 (regional head); L4 only with a risk trigger
      lvl = c.age <= 10 ? 0 : c.age <= 25 ? 1 : c.age <= 45 ? 2 : 3;
      if (c.risk >= 95 && lvl < 3) lvl += 1;
      if (c.riskTrigger) lvl = 4;
    } else {
      lvl = c.age <= 7 ? 0 : c.age <= 15 ? 1 : c.age <= 25 ? 2 : c.age <= 30 ? 3 : 4;
      if (c.risk >= 95 && lvl < 3) lvl += 1;
    }
    c.escalation = lvl;

    if (type === 'ROC') {
      c.statWindow = c.age <= 30 ? 'Within 30 days' : c.age <= 60 ? 'Additional-fee window' : c.age <= 120 ? 'Ad valorem window' : 'Condonation required';
      c.s78Eligible = c.stage < 3 && c.owner === 'Customer' && c.age >= 20;
      // Charge-holder (s.78) filing opens only once the borrower has missed its 30-day window
      c.s78FileFrom = new Date(new Date(c.disbursed).getTime() + 31 * DAY).toISOString();
      const line = c.age <= 30 ? 30 : c.age <= 60 ? 60 : c.age <= 120 ? 120 : null;
      c.nextLine = line;
      c.daysToLine = line === null ? null : line - c.age;
      c.source = c.stage < 3 ? 'MCA V3 · no charge in index' : c.blocker.includes('defect') ? 'MCA V3 · SRN marked for resubmission' : 'MCA V3 · SRN under processing';
    } else {
      c.source = c.stage === 0 ? 'Vahan · no registration record yet'
        : c.stage === 1 ? 'Vahan · application in progress (TR)'
        : c.blocker === 'HPA not endorsed on RC' ? 'Vahan · RC issued, HPA not found'
        : c.stage === 2 ? 'Vahan · RC issued, HPA check pending'
        : 'Vahan · HPA matched; RC copy not yet received';
    }
    c.stageName = (type === 'RC' ? RC_STAGES : ROC_STAGES)[c.stage];
    delete c._w; delete c._n;
  });

  return { cases, seq };
}

export function generateBook() {
  const rng = mulberry32(20261126);
  const dealers = buildDealers(rng);
  const rc = makeCases('RC', rng, dealers, 4100);
  const roc = makeCases('ROC', rng, dealers, 300);
  return { cases: [...rc.cases, ...roc.cases], dealers };
}

// Case activity log for the drawer (deterministic per case)
export function buildTimeline(c) {
  const rng = mulberry32(hashStr(c.id));
  const d0 = new Date(c.disbursed).getTime();
  const ev = [];
  const stages = c.type === 'RC' ? RC_STAGES : ROC_STAGES;
  ev.push({ t: d0, kind: 'system', text: `Loan disbursed · obligation auto-opened (${c.type === 'RC' ? 'RC + HPA' : 'ROC charge, s.77'})` });
  for (let s = 1; s <= c.stage; s++) {
    ev.push({ t: d0 + Math.round((c.age * s) / (c.stage + 1.5)) * DAY, kind: 'stage', text: `Stage reached: ${stages[s]}` });
  }
  const contacts = Math.min(c.touchpoints, 6);
  const who = { Customer: 'customer', Dealer: 'dealer', 'MBFSI Ops': 'ops desk', 'RTO / Vahan': 'RTO agent', 'MCA / ROC': 'CS team', 'Field agent': 'field agent' }[c.owner];
  const outcomes = ['acknowledged', 'promised by end of week', 'no response', 'asked for checklist again', 'shared partial documents', 'requested callback'];
  for (let i = 0; i < contacts; i++) {
    const day = Math.max(1, Math.round(((i + 1) / (contacts + 1)) * Math.max(c.age - c.lastContact, 1)));
    ev.push({ t: d0 + day * DAY, kind: 'touch', text: `${pick(rng, ['WhatsApp nudge', 'Call', 'Email reminder', 'Dealer-portal task'])} to ${who} · ${pick(rng, outcomes)}` });
  }
  ev.push({ t: AS_OF.getTime() - c.lastContact * DAY, kind: 'touch', text: `Last touchpoint via ${c.channel} · ${c.lastContact === 0 ? 'today' : c.lastContact + 'd ago'}` });
  ev.push({ t: AS_OF.getTime() - 3600000, kind: 'system', text: `Status reconciled: ${c.source}` });
  return ev.sort((a, b) => b.t - a.t);
}
