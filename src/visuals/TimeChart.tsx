import { useId, useState } from 'react'
import { useWidth } from '../lib/hooks'
import { number, ticks, toPath } from './scales'

export type Series = { name: string; color: string; values: (number | null)[]; dashed?: boolean }

type Props = {
  dates: string[]
  series: Series[]
  band?: { upper: (number | null)[]; lower: (number | null)[]; color: string }
  /** Index where the shaded part begins, such as the forecast or the test period. */
  shadeFrom?: number
  shadeLabel?: string
  formatDate: (iso: string) => string
  label: string
  height?: number
  digits?: number
}

/** Line chart with a crosshair that reads every series at once. Works with a pointer, a finger and the arrow keys. */
export function TimeChart({ dates, series, band, shadeFrom, shadeLabel, formatDate, label, height = 340, digits = 0 }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>(900)
  const [at, setAt] = useState<number | null>(null)
  const clip = useId()
  const pad = { left: 46, right: 14, top: 14, bottom: 30 }
  const n = dates.length
  const every = [...series.flatMap((s) => s.values), ...(band ? [...band.upper, ...band.lower] : [])].filter((v): v is number => v !== null)
  const spread = Math.max(...every) - Math.min(...every)
  const min = Math.min(...every) - spread * 0.05
  const max = Math.max(...every) + spread * 0.05
  const x = (i: number) => pad.left + (i / (n - 1)) * (width - pad.left - pad.right)
  const y = (v: number) => pad.top + (1 - (v - min) / (max - min)) * (height - pad.top - pad.bottom)
  const points = (values: (number | null)[]) => values.flatMap((v, i): [number, number][] => (v === null ? [] : [[x(i), y(v)]]))

  const pick = (clientX: number, box: DOMRect) => setAt(Math.max(0, Math.min(n - 1, Math.round(((clientX - box.left - pad.left) / (width - pad.left - pad.right)) * (n - 1)))))
  const tickCount = width < 560 ? 3 : 6
  const xTicks = Array.from({ length: tickCount }, (_, i) => Math.round((i / (tickCount - 1)) * (n - 1)))
  const rows = at === null ? [] : series.flatMap((s) => (s.values[at] === null ? [] : [{ ...s, value: s.values[at] as number }]))

  return (
    <div ref={ref} className="relative">
      <svg
        width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} tabIndex={0}
        className="block touch-pan-y"
        onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
          if (!step) return
          e.preventDefault()
          setAt((v) => Math.max(0, Math.min(n - 1, (v ?? n - 1) + step * (e.shiftKey ? 10 : 1))))
        }}
      >
        <clipPath id={clip}>
          <rect className="reveal" x="0" y="0" width={width} height={height} />
        </clipPath>
        {shadeFrom !== undefined && (
          <>
            <rect x={x(shadeFrom)} y={pad.top} width={x(n - 1) - x(shadeFrom)} height={height - pad.top - pad.bottom} fill="rgb(196 214 240 / .07)" />
            {shadeLabel && (
              <text x={x(n - 1) - 6} y={pad.top + 16} textAnchor="end" className="fill-body text-[13px]">{shadeLabel}</text>
            )}
          </>
        )}
        {ticks(min, max).map((v) => (
          <g key={v}>
            <line x1={pad.left} x2={width - pad.right} y1={y(v)} y2={y(v)} stroke="rgb(196 214 240 / .14)" />
            <text x={pad.left - 8} y={y(v) + 4} textAnchor="end" className="fill-muted text-[12.5px]">{number(v)}</text>
          </g>
        ))}
        {xTicks.map((i, k) => (
          <text key={i} x={x(i)} y={height - 8} textAnchor={k === 0 ? 'start' : k === xTicks.length - 1 ? 'end' : 'middle'} className="fill-muted text-[12.5px]">{formatDate(dates[i])}</text>
        ))}
        <g clipPath={`url(#${clip})`}>
          {band && <path d={`${toPath(points(band.upper))}L${toPath(points(band.lower).reverse()).slice(1)}Z`} fill={band.color} opacity={0.16} />}
          {series.map((s) => (
            <path key={s.name} d={toPath(points(s.values))} fill="none" stroke={s.color} strokeWidth={s.dashed ? 1.5 : 2} strokeDasharray={s.dashed ? '6 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />
          ))}
        </g>
        {at !== null && (
          <g>
            <line x1={x(at)} x2={x(at)} y1={pad.top} y2={height - pad.bottom} stroke="rgb(214 228 250 / .6)" />
            {rows.map((r) => (
              <circle key={r.name} cx={x(at)} cy={y(r.value)} r={4.5} fill={r.color} stroke="var(--color-panel)" strokeWidth={2} />
            ))}
          </g>
        )}
      </svg>
      {at !== null && rows.length > 0 && (
        <div role="status" className="glass pointer-events-none absolute top-1 left-0 z-10 rounded-xl px-3.5 py-2 text-[0.94rem]" style={{ transform: `translateX(${Math.min(Math.max(x(at) - 90, pad.left), width - 200)}px)` }}>
          <div className="text-muted">{formatDate(dates[at])}</div>
          {rows.map((r) => (
            <div key={r.name} className="flex items-center gap-2 whitespace-nowrap">
              <span className="h-0.5 w-3.5 rounded-full" style={{ background: r.color }} />
              <strong className="font-semibold text-ink">{number(r.value, digits)}</strong> {r.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
