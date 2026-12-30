import { useSeen } from '../lib/hooks'
import { number } from './scales'

export type BarRow = { name: string; value: number; tone?: 'main' | 'quiet' | 'highlight'; note?: string }

const tones = { main: 'var(--color-c1)', highlight: 'var(--color-c2)', quiet: 'var(--color-none)' }

/** Horizontal bars from zero, with the value at the tip. A dashed line can mark something to beat. */
export function BarList({ rows, max, unit = '%', digits = 1, mark }: { rows: BarRow[]; max: number; unit?: string; digits?: number; mark?: { value: number; label: string } }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref}>
      <ul className="space-y-2.5">
        {rows.map((r, i) => (
          <li key={r.name} title={r.note} className="group grid grid-cols-[6.6rem_1fr] items-center gap-3 sm:grid-cols-[9.5rem_1fr]">
            <span className={r.tone === 'highlight' ? 'text-ink' : ''}>{r.name}</span>
            <span className="relative flex items-center gap-2.5">
              {mark && (
                <span aria-hidden="true" className="absolute -inset-y-1.5 border-l-[1.5px] border-dashed border-body/70" style={{ left: `calc((100% - 4.4rem) * ${mark.value / max})` }} />
              )}
              <span
                className="h-4 rounded-r-[4px] transition-[width,filter] duration-1000 ease-swift group-hover:brightness-125"
                style={{ width: `calc((100% - 4.4rem) * ${seen ? r.value / max : 0})`, background: tones[r.tone ?? 'main'], transitionDelay: `${seen ? i * 60 : 0}ms` }}
              />
              <span className={`relative font-medium text-ink ${mark ? '-mx-1 rounded-sm bg-panel/90 px-1' : ''}`}>{number(r.value, digits)}{unit}</span>
            </span>
          </li>
        ))}
      </ul>
      {mark && <p className="mt-3 text-[0.94rem] text-body">Dashed line: {mark.label}</p>}
    </div>
  )
}
