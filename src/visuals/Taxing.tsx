import { useState } from 'react'
import { useSeen } from '../lib/hooks'
import { BarList } from './Bars'
import { Key, Numbers, Panel, Segmented } from './parts'

const fields = [
  { name: 'Number found in the city register', color: 'var(--color-c3)' },
  { name: 'Number, not confirmed', color: 'var(--color-c1)' },
  { name: 'Claims an exemption', color: 'var(--color-c4)' },
  { name: 'Other text', color: 'var(--color-c2)' },
  { name: 'Nothing', color: 'var(--color-none)' },
]
export const licence: [string, number[]][] = [
  ['Barcelona', [61.7, 8.2, 8.9, 3.1, 18.2]],
  ['New York', [0, 37.9, 49, 0, 13.1]],
  ['Prague', [0, 0, 0, 0, 100]],
  ['Brussels', [0, 0, 0, 0, 100]],
]
const supply: [string, number][] = [['New York', 10], ['Prague', 4.5], ['Brussels', -19], ['Barcelona', -28]]
const views = [['licence', 'Licence field'], ['hosts', 'Large hosts'], ['tax', 'Tax'], ['supply', 'Supply']] as const
type View = (typeof views)[number][0]

export function LicenceBars({ thin = false }: { thin?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [hover, setHover] = useState<{ city: string; i: number } | null>(null)
  return (
    <div ref={ref} className={thin ? 'space-y-3' : 'space-y-5'}>
      {licence.map(([city, parts], row) => (
        <div key={city}>
          <div className="mb-1.5 flex justify-between gap-3">
            <span className="text-ink">{city}</span>
            {!thin && hover?.city === city && (
              <span className="text-right">
                <strong className="font-semibold text-ink">{parts[hover.i]}%</strong> {fields[hover.i].name.toLowerCase()}
              </span>
            )}
          </div>
          <div className="flex h-5 gap-[2px]">
            {parts.map((v, i) =>
              v ? (
                <span
                  key={i}
                  onPointerEnter={() => setHover({ city, i })}
                  onPointerLeave={() => setHover(null)}
                  className="rounded-[4px] transition-[width,filter] duration-1000 ease-swift hover:brightness-125"
                  style={{ width: seen ? `${v}%` : 0, background: fields[i].color, transitionDelay: `${row * 90}ms, 0ms` }}
                />
              ) : null,
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function Supply() {
  const [ref, seen] = useSeen<HTMLUListElement>()
  return (
    <ul ref={ref} className="space-y-3">
      {supply.map(([city, v]) => (
        <li key={city} className="grid grid-cols-[6rem_1fr] items-center gap-3 sm:grid-cols-[9.5rem_1fr]">
          <span>{city}</span>
          <span className="relative block h-5">
            <span aria-hidden="true" className="absolute inset-y-[-6px] left-[70%] w-px bg-body/40" />
            <span
              className={`absolute inset-y-0.5 transition-[width] duration-1000 ease-swift ${v > 0 ? 'left-[70%] rounded-r-[4px]' : 'right-[30%] rounded-l-[4px]'}`}
              style={{ width: seen ? `${Math.abs(v) * 2}%` : 0, background: v > 0 ? 'var(--color-c1)' : 'var(--color-c2)' }}
            />
            <span className="absolute top-1/2 -translate-y-1/2 px-2 font-medium text-ink" style={v > 0 ? { left: `${70 + v * 2}%` } : { left: '70%' }}>
              {v > 0 ? '+' : '−'}{Math.abs(v)}%
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function Taxing() {
  const [view, setView] = useState<View>('licence')
  return (
    <Panel title="Four cities, four questions" action={<Segmented label="Question" value={view} onChange={setView} options={views} />}>
      {view === 'licence' && (
        <>
          <p className="mb-5 text-ink">What do short-stay listings show in the licence field?</p>
          <LicenceBars />
          <div className="mt-5"><Key items={fields} /></div>
          <Numbers head={['City', ...fields.map((f) => f.name)]} rows={licence.map(([c, p]) => [c, ...p.map((v) => `${v}%`)])} />
          <p className="mt-4 max-w-[46rem] text-[0.94rem]">Barcelona’s numbers were matched to its register. New York’s were only checked for their format. A match does not prove that a rental is allowed.</p>
        </>
      )}
      {view === 'hosts' && (
        <>
          <p className="mb-5 text-ink">How many short stays belong to accounts with five or more of them?</p>
          <BarList key="hosts" max={100} rows={[['Prague', 61.9], ['Barcelona', 55.6], ['New York', 45.3], ['Brussels', 24.4]].map(([name, value]) => ({ name: String(name), value: Number(value) }))} />
          <p className="mt-5 max-w-[46rem] text-[0.94rem]">In Prague, 513 accounts hold this share. An account is not the same as an owner, and size is no sign of a broken rule.</p>
        </>
      )}
      {view === 'tax' && (
        <>
          <p className="mb-5 text-ink">Tax on a platform night, compared with a hotel night at the same price</p>
          <BarList key="tax" max={100} digits={0} rows={[['New York', 100], ['Barcelona', 35], ['Brussels', 26], ['Prague', 25]].map(([name, value]) => ({ name: String(name), value: Number(value) }))} />
          <p className="mt-5 max-w-[46rem] text-[0.94rem]">One night for two guests at each city’s median price, assuming a host who lawfully charges no VAT. Most of the gap in Europe is VAT on the room.</p>
        </>
      )}
      {view === 'supply' && (
        <>
          <p className="mb-5 text-ink">How did the number of listings change from December 2025 to September 2026?</p>
          <Supply />
          <p className="mt-5 max-w-[46rem] text-[0.94rem]">Only nine months and no control group, so this describes what happened and not why.</p>
        </>
      )}
    </Panel>
  )
}
