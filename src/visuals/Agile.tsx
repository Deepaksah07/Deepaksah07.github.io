import { useState } from 'react'
import { useSeen } from '../lib/hooks'
import { Panel, Segmented } from './parts'

export const counts = [
  { n: 6, name: 'impediments', color: 'var(--color-c2)' },
  { n: 34, name: 'consequences', color: 'var(--color-c4)' },
  { n: 48, name: 'measures', color: 'var(--color-c3)' },
]
const groups = {
  process: ['Process', 'Careful estimates, smaller user stories, and regular visits to customers.'],
  artefacts: ['Artefacts', 'Time set aside for refactoring, labelled technical debt, and a backlog of impediments.'],
  technology: ['Technology', 'Code review by several people, continuous unit tests, and a modular architecture.'],
  customers: ['Customers', 'Frequent demos of real value, and pictures that show what a late change will cost.'],
} as const
type Group = keyof typeof groups

export function Dots({ size = 11 }: { size?: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className="grid grid-cols-[auto_auto_auto] justify-between gap-x-3">
      {counts.map((c, k) => (
        <div key={c.name} className="flex flex-col justify-end">
          <div aria-hidden="true" className="grid w-fit gap-1.5" style={{ gridTemplateColumns: `repeat(${c.n > 6 ? 6 : 3}, ${size}px)` }}>
            {Array.from({ length: c.n }, (_, i) => (
              <span
                key={i}
                className="rounded-full transition-[transform,opacity] duration-700 ease-swift"
                style={{ width: size, height: size, background: c.color, transform: seen ? 'none' : 'translateY(-26px) scale(.2)', opacity: seen ? 1 : 0, transitionDelay: `${k * 260 + i * 14}ms` }}
              />
            ))}
          </div>
          <div className="mt-3 text-3xl leading-none font-semibold text-ink">{c.n}</div>
          <div className="mt-1 text-[0.94em]">{c.name}</div>
        </div>
      ))}
    </div>
  )
}

export default function Agile() {
  const [key, setKey] = useState<Group>('process')
  return (
    <Panel title="What 19 experts reported" note="Counts from Meckenstock and Wallmichrath (2025). The grouping and the link to process improvement are the subject of the paper.">
      <div className="max-w-[34rem]"><Dots /></div>
      <div className="mt-9 border-t border-line pt-6">
        <h4 className="mb-4 font-semibold">Four kinds of adaptation</h4>
        <Segmented label="Kind of adaptation" value={key} onChange={setKey} options={(Object.keys(groups) as Group[]).map((g) => [g, groups[g][0]] as const)} />
        <p key={key} aria-live="polite" className="arrive mt-5 max-w-[40rem] text-[1.125rem] text-ink">{groups[key][1]}</p>
      </div>
    </Panel>
  )
}
