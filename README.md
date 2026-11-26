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

Global: RC / ROC / All filter, ⌘K / Ctrl+K search, alerts, Present mode (full screen), light / dark theme.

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
