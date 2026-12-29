import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'

/** A small set of choices, one active. Used above charts and diagrams. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className="no-bar flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-night/60 p-1">
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`relative shrink-0 rounded-full px-4 py-1.5 text-[0.94rem] whitespace-nowrap transition-colors duration-300 ${value === key ? 'text-night' : 'text-body hover:text-ink'}`}
        >
          {value === key && (
            <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
          )}
          <span className="relative">{text}</span>
        </button>
      ))}
    </div>
  )
}

/** The numbers behind a chart, for anyone who prefers a table or cannot see the chart. */
export function Numbers({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-5 text-[0.94rem]">
      <summary className="w-fit text-body underline decoration-line underline-offset-4 hover:text-ink">Show the numbers</summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left">
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="border-b border-line py-1.5 pr-4 font-medium text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r[0])}>
                {r.map((c, i) => (
                  <td key={i} className={`border-b border-line/60 py-1.5 pr-4 ${i ? '' : 'text-ink'}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

export function Panel({ title, children, action, note }: { title: string; children: ReactNode; action?: ReactNode; note?: ReactNode }) {
  return (
    <section className="plate rounded-3xl p-4 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h3 className="text-[1.125rem] font-semibold">{title}</h3>
        {action}
      </div>
      {children}
      {note && <p className="mt-4 max-w-[46rem] text-[0.94rem] text-body">{note}</p>}
    </section>
  )
}

/** Colour key for a chart. */
export function Key({ items }: { items: { color: string; name: string; line?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.94rem]">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-2">
          <span aria-hidden="true" className={i.line ? 'h-0.5 w-4 rounded-full' : 'size-2.5 rounded-[3px]'} style={{ background: i.color }} />
          {i.name}
        </li>
      ))}
    </ul>
  )
}
