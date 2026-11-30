import { ChevronDown } from 'lucide-react';
import { ESC_LEVELS } from '../data/constants.js';
import { fmt, riskColor } from '../lib/util.js';

// Numbers render at their final value immediately. No count-up: a judge's screenshot
// or a quick glance must never catch an in-between figure.
export const Count = ({ value, d = 0 }) => <>{d ? Number(value).toFixed(d) : fmt(Math.round(value))}</>;

// Hover / focus explanation of where a number comes from, e.g. "774 = 720 RC + 54 ROC"
export function How({ how, children }) {
  if (!how) return <>{children}</>;
  return <span className="how" tabIndex={0} data-how={how} aria-label={how}>{children}</span>;
}

export function Card({ icon: Icon, title, sub, actions, children, foot, className = '', bodyClass = '', id }) {
  return (
    <section className={`card glass ${className}`} id={id}>
      {(title || actions) && (
        <header className="card-head">
          {Icon && <Icon size={20} className="ci" />}
          <div>
            <div className="card-title">{title}</div>
            {sub && <div className="card-sub">{sub}</div>}
          </div>
          {actions && <div className="actions">{actions}</div>}
        </header>
      )}
      <div className={`card-body ${bodyClass}`}>{children}</div>
      {foot && <footer className="card-foot">{foot}</footer>}
    </section>
  );
}

export function Kpi({ label, icon: Icon, accent = 'var(--c-mint)', children, sub, bar, tick, onClick, src, how }) {
  const clickProps = onClick ? { role: 'button', tabIndex: 0, onClick, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } } : {};
  return (
    <div className={`kpi glass ${onClick ? 'click' : ''}`} style={{ '--accent': accent }} {...clickProps}>
      <div className="kpi-top">
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{label}{src && <Src kind={src} />}</span>
        {Icon && <Icon size={19} />}
      </div>
      <div className="kpi-value"><How how={how}>{children}</How></div>
      {sub && <div className="kpi-sub">{sub}</div>}
      {bar !== undefined && (
        <div className="kpi-bar">
          <i style={{ width: `${Math.min(100, bar)}%` }} />
          {tick !== undefined && <s style={{ left: `${tick}%` }} />}
        </div>
      )}
    </div>
  );
}

export const SRC_KINDS = {
  case: ['case', 'Case data', 'Figure given in the Cerebro 15.0 case brief'],
  law: ['law', 'Statute', 'Companies Act, 2013 s.77–78 and the Companies (Registration of Charges) Rules, 2014'],
  model: ['model', 'Modelled', 'Synthetic or assumed for illustration; reconciles to the case totals'],
  assume: ['assume', 'Assumption', 'Design dependency still to be verified (Vahan API access and dealer logins, to be confirmed on the dealer call)'],
};
export const Src = ({ kind }) => {
  const [cls, label, tip] = SRC_KINDS[kind] || SRC_KINDS.model;
  return <span className={`src ${cls}`} title={tip}>{label}</span>;
};

export const SrcLegend = ({ compact }) => (
  <div className={`src-legend ${compact ? 'compact' : ''}`}>
    {Object.entries(SRC_KINDS).map(([k, [, , tip]]) => (
      <span key={k}><Src kind={k} />{!compact && <em>{tip}</em>}</span>
    ))}
  </div>
);

export function BarRow({ name, note, value, max, color, ghost, tick, onClick, right }) {
  return (
    <div className="bar-row" onClick={onClick}>
      <div className="top">
        <div className="name">{name}{note && <em>{note}</em>}</div>
        <div className="val">{right ?? fmt(value)}</div>
      </div>
      <div className="track">
        {ghost !== undefined && <div className="ghost" style={{ left: `${(value / max) * 100}%`, width: `${((ghost - value) / max) * 100}%` }} />}
        <div className="fill" style={{ width: `${(value / max) * 100}%`, background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 65%, white))` }} />
        {tick !== undefined && <div className="tick" style={{ left: `${(tick / max) * 100}%` }} />}
      </div>
    </div>
  );
}

export const TypeBadge = ({ type }) => <span className={`type-badge ${type}`}>{type}</span>;
export const Level = ({ l }) => (
  <span className="lvl" style={{ color: ESC_LEVELS[l].color }} title={ESC_LEVELS[l].name}>{ESC_LEVELS[l].level}</span>
);
export const Risk = ({ r }) => (
  <span className="risk" style={{ color: riskColor(r) }}>
    <i><b style={{ width: `${r}%`, background: riskColor(r) }} /></i>{r}
  </span>
);

export function Select({ value, onChange, options, label }) {
  return (
    <label className="select" title={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
}

export const Switch = ({ on, onChange, label }) => (
  <button className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} aria-label={label} />
);

export function Segmented({ value, onChange, options, size }) {
  return (
    <div className={`segmented ${size || ''}`}>
      {options.map((o) => (
        <button key={o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function ChartTip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <div className="tt">{label}</div>
      {payload.filter((p) => p.value !== null && p.value !== undefined).map((p) => (
        <div className="tr" key={p.dataKey}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: p.color || p.stroke || p.fill }} />{p.name}</span>
          <b>{typeof p.value === 'number' ? fmt(p.value, p.value % 1 ? 1 : 0) : p.value}{suffix}</b>
        </div>
      ))}
    </div>
  );
}

export function PageHead({ icon: Icon, eyebrow, title, soft, lede, right }) {
  return (
    <div className="page-head">
      <div className="icon-tile glass"><Icon size={26} /></div>
      <div style={{ minWidth: 0 }}>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}{soft && <span className="soft"> · {soft}</span>}</h1>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {right && <div className="head-right">{right}</div>}
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 7, color = 'var(--c-mint)', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--track)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: 'stroke-dashoffset 1s ease', filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  );
}

export function Logo({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#5ee6a8" /><stop offset="1" stopColor="#5ccfe6" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="12.5" stroke="url(#lg1)" strokeWidth="1.6" opacity="0.45" />
      <circle cx="16" cy="16" r="7.5" stroke="url(#lg1)" strokeWidth="1.6" opacity="0.75" />
      <path d="M16 16 L26.5 9.5" stroke="url(#lg1)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.6" fill="url(#lg1)" />
      <circle cx="22.5" cy="20.5" r="1.6" fill="#f5b85c" />
    </svg>
  );
}
