# Sentinel CT · Post-Disbursement Control Tower

Interactive dashboard prototype for the **Cerebro 15.0 National Case Challenge (MBFSI)**:
one control tower that tracks RC management and ROC charge creation from disbursement to closure.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/ (deploy dist/ to Vercel / Netlify)
npm run build:single # one self-contained HTML file in dist-single/index.html
```

Vercel: import the folder, framework preset **Vite**, build `npm run build`, output `dist`.

## What's inside

| Persona | Page | What it shows |
|---|---|---|
| Leadership | Command Center | KPIs, pendency trend + glide path, ageing, blockers, early-warning radar, state heat |
| Leadership | Impact Simulator | Levers → projected pendency, ROC exposure, ops hours, FTE released; formulas + measurement plan |
| Leadership | Architecture & Scale | 5-layer architecture, obligation modules (Wave 1–3), implementation roadmap |
| Operations | Work Queue | Filter / sort / search 1,965 cases, bulk nudge, CSV export, case drawer with actions |
| Operations | Journey Pipeline | Stage flow with ageing mix, blockers & owners per stage, future-state swimlane journey |
| Operations | Stakeholder Scorecard | Dealer grades, next-action ownership donut, state × ageing heatmap |
| Risk | ROC Statutory Clock | Every ROC case on the 30/60/120-day clock, Section 78 queue, applicability engine |
| Risk | Escalation Engine | L0–L4 ladder, toggleable rule book with live counts, level timing |
| Risk | KPI Library | 12 KPIs with formula, owner, cadence, target, RAG; governance cadence; controls |

Global: RC / ROC / All filter, ⌘K / Ctrl+K search, alerts, Guided demo, Present mode (full screen), light / dark theme.

## v1.1 changes (stress-test fixes)

- **Honesty first:** banner on load ("Prototype · Day-1 view after go-live · not a live system"), tag legend
  (Case data / Statute / Modelled / Assumption) in the banner and sidebar, "Live book" pill replaced by "Prototype · Day-1 view".
  Hover any underlined number to see how it is built (e.g. 774 = 720 RC + 54 ROC).
- **s.78 timing corrected:** D25 prepare → D31 file as charge-holder → Registrar gives the company 14 days' notice.
  Day 120 ends the routine route; after it condonation (CHG-8) is discretionary — no "permanent loss" wording.
- **No count-up animation** and no chart draw-in animation: every number and line is final from the first frame.
- **Phone:** bottom tab bar (Command, Queue, ROC clock, Impact, More) and no horizontal overflow at 390 px.
- **Projector contrast:** muted/faint text ≥ 4.5:1 in both themes; light theme is the default.
- **Risk score renamed** "rule-based risk flag" / "risk points" (fixed formula; ML stays in the roadmap).
- **RC escalation capped at L3** unless a risk trigger applies (HPA missing on a loan with EMI 30+ days overdue).
- **Escalation Engine** splits today's actions into automatic vs human, against today's manual follow-up (case data).
- **Two clocks:** RC is measured against an expected registration date by cause and state (forecast); ROC against the
  statutory 30 days (deadline). ROC page adds a countdown list sorted by days to the next statutory line.
- **Avoidable vs exogenous** split on the Command Center, with one input (special-number share) to set from the dealer call.
- Duplicate 77% tile and median-age tile removed; manual follow-up and touchpoints shown as RC / ROC, not blended.
- Straight-through status checks carry an **Assumption** tag (Vahan API + dealer logins to be verified).
- **Guided demo** (top bar): an 8-step rail through the story; ← / → keys work while it is open.
- Keyboard focus ring visible everywhere; empty search shows "–" for average risk.

## Data

- **Case data** (green tag): all figures in the case brief. Generated cases reconcile exactly:
  RC 1,850 open (520/610/410/310 by ageing), ROC 115 (29/32/31/23), 65% / 80% manual follow-up,
  3.2 / 4.5 average touchpoints.
- **Modelled** (violet tag): states, dealers, blockers, risk scores, trend history, projections and
  simulator coefficients are synthetic assumptions, seeded so every run shows the same book.
- **Statute** (amber tag): ROC windows per Companies Act 2013 s.77–78 and the Companies
  (Registration of Charges) Rules, 2014. Confirm the current fee schedule before presenting fees.

Customer and dealer names are fictional. All data is illustrative.

## Structure

```
src/
  data/constants.js   case facts, dimensions, blockers, escalation levels
  data/generate.js    seeded generator (reconciles to case totals)
  store.jsx           app state, navigation, case actions, toasts
  components/         shell (sidebar, topbar, palette, alerts), case drawer, UI kit
  pages/              the nine screens
  styles.css          glassmorphism + neumorphic controls, dark & light themes
```

Stack: React 19 + Vite, Recharts, lucide-react, Plus Jakarta Sans + JetBrains Mono (bundled, no CDN).
