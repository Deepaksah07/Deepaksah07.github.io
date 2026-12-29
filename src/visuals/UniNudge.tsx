import { useState } from 'react'
import { useWidth } from '../lib/hooks'
import { Panel } from './parts'
import { number } from './scales'

const kc = (v: number) => `Kč ${number(Math.round(v))}`

function Slider({ label, value, text, ...range }: { label: string; value: number; text: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const { onChange, ...rest } = range
  return (
    <label className="block">
      <span className="flex justify-between gap-4">
        <span>{label}</span>
        <strong className="font-semibold text-ink">{text}</strong>
      </span>
      <input type="range" value={value} {...rest} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="slider w-full" />
    </label>
  )
}

/** The prototype's idea in one picture: spread a lump sum over the term and warn early. */
export default function UniNudge() {
  const [income, setIncome] = useState(80000)
  const [weeks, setWeeks] = useState(12)
  const [spend, setSpend] = useState(8500)
  const [ref, width] = useWidth<HTMLDivElement>(560)

  const safe = income / weeks
  const lasts = income / spend
  const short = lasts < weeks
  const h = 250
  const pad = { l: 8, r: 8, t: 14, b: 28 }
  const x = (w: number) => pad.l + (w / weeks) * (width - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / income) * (h - pad.t - pad.b)
  const end = Math.max(0, income - spend * weeks)

  return (
    <Panel title="Will the money last until the end of term?" note="Rebuilt for this page with the prototype’s calculation: income divided by the weeks in the term.">
      <div className="grid gap-8 lg:grid-cols-[19rem_1fr] lg:gap-12">
        <div className="space-y-4">
          <Slider label="Income for the term" value={income} text={kc(income)} min={20000} max={160000} step={5000} onChange={setIncome} />
          <Slider label="Weeks in the term" value={weeks} text={String(weeks)} min={8} max={20} step={1} onChange={setWeeks} />
          <Slider label="You spend each week" value={spend} text={kc(spend)} min={1000} max={16000} step={250} onChange={setSpend} />
          <div className="rounded-2xl bg-[rgb(47_165_135/0.16)] px-5 py-4">
            <div>Safe weekly spend</div>
            <div className="text-3xl font-semibold text-ink">{kc(safe)}</div>
          </div>
        </div>
        <div ref={ref}>
          <p aria-live="polite" className="mb-3 text-[1.125rem] text-ink">
            {short ? `At this pace the money runs out in week ${Math.ceil(lasts)} of ${weeks}.` : `You reach the end of term with ${kc(end)} left.`}
          </p>
          <svg width={width} height={h} role="img" aria-label="Money left over the weeks of the term" className="block">
            {Array.from({ length: weeks + 1 }, (_, w) => (
              <line key={w} x1={x(w)} x2={x(w)} y1={pad.t} y2={h - pad.b} stroke="rgb(160 190 230 / .1)" />
            ))}
            <line x1={x(0)} x2={x(weeks)} y1={h - pad.b} y2={h - pad.b} stroke="rgb(160 190 230 / .35)" />
            <path d={`M${x(0)} ${y(income)}L${x(weeks)} ${y(0)}`} stroke="var(--color-body)" strokeWidth={1.5} strokeDasharray="6 4" />
            <path
              d={`M${x(0)} ${y(income)}L${x(Math.min(lasts, weeks))} ${y(end)}`}
              stroke={short ? 'var(--color-c2)' : 'var(--color-c3)'} strokeWidth={3} strokeLinecap="round"
            />
            <circle cx={x(Math.min(lasts, weeks))} cy={y(end)} r={6} fill={short ? 'var(--color-c2)' : 'var(--color-c3)'} stroke="#0c1320" strokeWidth={2} />
            <text x={x(0)} y={h - 8} className="fill-muted text-[13px]">Start</text>
            <text x={x(weeks)} y={h - 8} textAnchor="end" className="fill-muted text-[13px]">End of term</text>
          </svg>
          <p className="mt-1 text-[0.94rem]">Dashed line: the safe plan. Solid line: your pace.</p>
        </div>
      </div>
    </Panel>
  )
}
