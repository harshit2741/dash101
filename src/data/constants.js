// ─────────────────────────────────────────────────────────────
//  Case-given figures (Cerebro 15.0 brief, illustrative data)
// ─────────────────────────────────────────────────────────────
export const AS_OF = new Date('2026-11-26T07:00:00+05:30');

export const CASE_FACTS = {
  RC: {
    tracked: 12500,
    pending: 1850,
    pendencyRate: 14.8,
    over30: 720,
    over60: 310,
    manualShare: 0.65,
    avgTouchpoints: 3.2,
    ageing: { '0-15': 520, '16-30': 610, '31-60': 410, '60+': 310 },
  },
  ROC: {
    tracked: 620,
    pending: 115,
    pendencyRate: 18.5,
    over30: 54,
    over60: 23,
    manualShare: 0.8,
    avgTouchpoints: 4.5,
    ageing: { '0-15': 29, '16-30': 32, '31-60': 31, '60+': 23 },
  },
};

export const BUCKETS = ['0-15', '16-30', '31-60', '60+'];
export const BUCKET_LABEL = { '0-15': '0–15 days', '16-30': '16–30 days', '31-60': '31–60 days', '60+': '>60 days' };

export const bucketOf = (age) => (age <= 15 ? '0-15' : age <= 30 ? '16-30' : age <= 60 ? '31-60' : '60+');

// ─────────────────────────────────────────────────────────────
//  Modelled dimensions (assumptions – synthetic)
// ─────────────────────────────────────────────────────────────
export const STATES = [
  { code: 'MH', name: 'Maharashtra', city: 'Mumbai', w: 24, rto: ['MH-01', 'MH-02', 'MH-03', 'MH-12', 'MH-14'], cities: ['Mumbai', 'Pune'] },
  { code: 'DL', name: 'Delhi', city: 'New Delhi', w: 15, rto: ['DL-1C', 'DL-3C', 'DL-4C', 'DL-8C'], cities: ['New Delhi'] },
  { code: 'KA', name: 'Karnataka', city: 'Bengaluru', w: 12, rto: ['KA-01', 'KA-03', 'KA-05', 'KA-51'], cities: ['Bengaluru'] },
  { code: 'HR', name: 'Haryana', city: 'Gurugram', w: 8, rto: ['HR-26', 'HR-29'], cities: ['Gurugram', 'Faridabad'] },
  { code: 'TN', name: 'Tamil Nadu', city: 'Chennai', w: 8, rto: ['TN-01', 'TN-07', 'TN-09'], cities: ['Chennai', 'Coimbatore'] },
  { code: 'TS', name: 'Telangana', city: 'Hyderabad', w: 8, rto: ['TS-07', 'TS-08', 'TS-09'], cities: ['Hyderabad'] },
  { code: 'GJ', name: 'Gujarat', city: 'Ahmedabad', w: 7, rto: ['GJ-01', 'GJ-05', 'GJ-06'], cities: ['Ahmedabad', 'Surat'] },
  { code: 'UP', name: 'Uttar Pradesh', city: 'Noida', w: 5, rto: ['UP-16', 'UP-32'], cities: ['Noida', 'Lucknow'] },
  { code: 'WB', name: 'West Bengal', city: 'Kolkata', w: 4, rto: ['WB-02', 'WB-06'], cities: ['Kolkata'] },
  { code: 'PB', name: 'Punjab', city: 'Ludhiana', w: 3, rto: ['PB-10', 'PB-65'], cities: ['Ludhiana', 'Mohali'] },
  { code: 'KL', name: 'Kerala', city: 'Kochi', w: 3, rto: ['KL-07', 'KL-01'], cities: ['Kochi', 'Thiruvananthapuram'] },
  { code: 'RJ', name: 'Rajasthan', city: 'Jaipur', w: 3, rto: ['RJ-14', 'RJ-45'], cities: ['Jaipur'] },
];

// Vehicle line-up (illustrative ex-showroom bands, ₹ lakh)
export const MODELS = [
  { name: 'C 200', tier: 'Core', price: [62, 66], w: 10, corp: 0.6 },
  { name: 'GLA 200', tier: 'Core', price: [51, 56], w: 9, corp: 0.4 },
  { name: 'GLC 300', tier: 'Core', price: [76, 84], w: 12, corp: 0.8 },
  { name: 'E 200 LWB', tier: 'Prestige', price: [78, 82], w: 12, corp: 1.4 },
  { name: 'E 350d LWB', tier: 'Prestige', price: [92, 96], w: 6, corp: 1.4 },
  { name: 'GLE 300d', tier: 'Prestige', price: [99, 112], w: 13, corp: 1.0 },
  { name: 'GLS 450', tier: 'Prestige', price: [132, 140], w: 7, corp: 1.2 },
  { name: 'EQS 580 SUV', tier: 'Prestige', price: [142, 150], w: 4, corp: 0.9 },
  { name: 'S 450', tier: 'Signature', price: [182, 192], w: 6, corp: 2.2 },
  { name: 'AMG GLE 53', tier: 'Signature', price: [140, 150], w: 5, corp: 0.7 },
  { name: 'AMG G 63', tier: 'Signature', price: [250, 262], w: 4, corp: 0.8 },
  { name: 'Maybach S 680', tier: 'Signature', price: [340, 350], w: 2, corp: 2.6 },
  { name: 'Maybach GLS 600', tier: 'Signature', price: [278, 286], w: 2, corp: 1.8 },
];

export const OWNERS = {
  Customer: { color: 'var(--c-violet)', short: 'CU' },
  Dealer: { color: 'var(--c-cyan)', short: 'DL' },
  'MBFSI Ops': { color: 'var(--c-mint)', short: 'OP' },
  'RTO / Vahan': { color: 'var(--c-amber)', short: 'RT' },
  'MCA / ROC': { color: 'var(--c-amber)', short: 'MC' },
  'Field agent': { color: 'var(--c-pink)', short: 'AG' },
};

export const RC_STAGES = ['Disbursed', 'Registration applied', 'RC issued', 'HPA verified · copy pending', 'Closed · evidence vaulted'];
export const ROC_STAGES = ['Disbursed', 'Applicability confirmed', 'Docs & DSC ready', 'CHG-1 filed', 'Closed · CHG-2 vaulted'];

export const RC_BLOCKERS = {
  'Special number allotment': { owner: ['Customer', 'RTO / Vahan'], stage: 1, w: [12, 18, 24, 26], weight: 0.75,
    action: 'Confirm fancy-number auction slot with customer; keep TR validity under watch' },
  'Temporary → permanent registration': { owner: ['Dealer'], stage: 1, w: [30, 22, 12, 8], weight: 0.5,
    action: 'Dealer to file permanent registration before TR validity lapses' },
  'State / inter-state rule': { owner: ['Field agent', 'RTO / Vahan'], stage: 1, w: [7, 9, 13, 15], weight: 0.8,
    action: 'Agent to validate state rule (road-tax / NOC) and resubmit at RTO' },
  'Document gap': { owner: ['Customer'], stage: 0, w: [18, 18, 16, 13], weight: 0.55,
    action: 'Send secure upload link for missing document; OCR auto-validates on receipt' },
  'HPA not endorsed on RC': { owner: ['Dealer', 'RTO / Vahan'], stage: 2, w: [14, 13, 11, 9], weight: 0.6,
    action: 'Dealer to submit Form 34 hypothecation endorsement on Vahan' },
  'Dealer dependency': { owner: ['Dealer'], stage: 0, w: [14, 14, 13, 10], weight: 0.6,
    action: 'Dealer-portal task with 48h SLA; auto-escalate to dealer principal' },
  'Customer unresponsive': { owner: ['Customer'], stage: 2, w: [5, 6, 11, 19], weight: 0.9,
    action: 'RM concierge call; offer doorstep RC pickup' },
};

export const ROC_BLOCKERS = {
  'Applicability not identified': { owner: ['MBFSI Ops'], stage: 0, w: [26, 14, 8, 6], weight: 0.7,
    action: 'Run applicability rules on borrower constitution (CIN lookup) and open obligation' },
  'Board resolution / deed pending': { owner: ['Customer'], stage: 1, w: [30, 30, 25, 22], weight: 0.65,
    action: 'Collect board resolution & hypothecation deed via secure link' },
  'DSC / signatory coordination': { owner: ['Customer'], stage: 2, w: [18, 22, 20, 16], weight: 0.6,
    action: 'Book DSC signing slot with company secretary / CFO' },
  'Customer unresponsive': { owner: ['Customer'], stage: 1, w: [6, 10, 18, 26], weight: 0.9,
    action: 'Prepare Section 78 filing as charge-holder; RM to inform customer' },
  'CHG-1 filed · awaiting ROC': { owner: ['MCA / ROC'], stage: 3, w: [14, 16, 15, 14], weight: 0.35,
    action: 'Track SRN status on MCA V3; fetch CHG-2 certificate on approval' },
  'CHG-1 defect · resubmission': { owner: ['MBFSI Ops', 'Field agent'], stage: 3, w: [6, 8, 14, 16], weight: 0.7,
    action: 'Fix marked defect and resubmit CHG-1 within the allowed window' },
};

// RC has no legal deadline: each case is measured against an expected registration date,
// set by cause and state (modelled norms, days from disbursement). ROC runs on the statutory clock.
export const RC_EXPECTED_DAYS = {
  'Dealer dependency': 7,
  'Document gap': 10,
  'HPA not endorsed on RC': 15,
  'Customer unresponsive': 21,
  'Temporary → permanent registration': 30,
  'State / inter-state rule': 40,
  'Special number allotment': 45,
};
export const STATE_REG_ADJ = { DL: 5, KA: 5, MH: 3, TN: 2, WB: 3 };

// Avoidable = closable by better process (documents, dealer, follow-up, applicability).
// Exogenous = outside MBFSI's control (customer's choice of number, state rules, registrar processing).
export const BLOCKER_NATURE = {
  'Special number allotment': 'exogenous',
  'State / inter-state rule': 'exogenous',
  'CHG-1 filed · awaiting ROC': 'exogenous',
};
export const natureOf = (blocker) => BLOCKER_NATURE[blocker] || 'avoidable';

export const RC_DOCS = ['Form 20', 'Form 21 (sale certificate)', 'Form 22 (roadworthiness)', 'Insurance copy', 'Address proof', 'PAN / KYC', 'Form 34 (HPA)'];
export const ROC_DOCS = ['Board resolution', 'Hypothecation deed', 'Sanction letter', 'Loan agreement (stamped)', 'DSC of director', 'CIN / master data'];

export const ESC_LEVELS = [
  { level: 'L0', name: 'Auto-nudge', who: 'System', channel: 'WhatsApp · email · SMS', color: 'var(--c-mint)' },
  { level: 'L1', name: 'Ops executive', who: 'MBFSI Ops desk', channel: 'Call + task', color: 'var(--c-cyan)' },
  { level: 'L2', name: 'RM / Dealer principal', who: 'Relationship manager', channel: 'Call + dealer portal', color: 'var(--c-violet)' },
  { level: 'L3', name: 'Head of Ops (region)', who: 'Regional head', channel: 'Review + field agent', color: 'var(--c-amber)' },
  { level: 'L4', name: 'Risk & Compliance', who: 'CRO office', channel: 'Committee + legal · ROC, or RC with a risk trigger', color: 'var(--c-red)' },
];

export const FIRST_NAMES = ['Aarav', 'Vikram', 'Rohan', 'Ishaan', 'Kabir', 'Arjun', 'Neha', 'Ananya', 'Meera', 'Priya', 'Rahul', 'Karan', 'Siddharth', 'Aditi', 'Kavya', 'Nikhil', 'Varun', 'Ritika', 'Sanjay', 'Deepa', 'Harsh', 'Tanvi', 'Aditya', 'Pooja', 'Rajiv', 'Sneha', 'Manish', 'Ira', 'Dev', 'Nandini', 'Arnav', 'Shreya', 'Gaurav', 'Lakshmi', 'Farhan', 'Zoya', 'Jaspreet', 'Anil', 'Radhika', 'Vivek'];
export const LAST_NAMES = ['Mehta', 'Kapoor', 'Iyer', 'Reddy', 'Shah', 'Malhotra', 'Nair', 'Rao', 'Bansal', 'Chopra', 'Agarwal', 'Menon', 'Sethi', 'Khanna', 'Pillai', 'Desai', 'Bhatia', 'Joshi', 'Gill', 'Mukherjee', 'Kulkarni', 'Verma', 'Saxena', 'Thakur', 'Banerjee', 'Hegde', 'Ahuja', 'Chatterjee', 'Sood', 'Krishnan'];
export const CORP_A = ['Arvenna', 'Sahyadri', 'Nilgiri', 'Vantara', 'Kestrel', 'Tarang', 'Orbis', 'Meridia', 'Saptak', 'Halcyon', 'Ruvana', 'Indrava', 'Coralis', 'Zenmark', 'Pravah', 'Aurelis', 'Trivikram', 'Northbay', 'Kaveri', 'Ambit'];
export const CORP_B = ['Infra Projects', 'Logistics', 'Pharma', 'Realty', 'Textiles', 'Capital Advisors', 'Hospitality', 'Agro Foods', 'Engineering', 'Tech Solutions', 'Healthcare', 'Exports', 'Developers', 'Retail', 'Energy'];

export const MONTHS_HIST = ['Dec 25', 'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'May 26', 'Jun 26', 'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26'];
export const MONTHS_PROJ = ['Dec 26', 'Jan 27', 'Feb 27', 'Mar 27', 'Apr 27', 'May 27'];
