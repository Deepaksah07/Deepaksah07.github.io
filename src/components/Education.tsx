import type { CSSProperties } from 'react'
import { education } from '../data/profile'
import { useSeen } from '../lib/hooks'
import { number } from '../visuals/scales'
import { Heading } from './Heading'
import { Tilt } from './Tilt'

function Credits({ done, total }: { done: number; total: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const r = 50
  const c = 2 * Math.PI * r
  return (
    <div ref={ref} className="flex items-center gap-4">
      <svg viewBox="0 0 120 120" className="size-[6.5rem] -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="8" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-ember)" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={seen ? c * (1 - done / total) : c} style={{ transition: 'stroke-dashoffset 1.8s .2s var(--ease-swift)' }} />
      </svg>
      <p>
        <span className="block text-2xl font-semibold text-ink">{done} of {total}</span>
        credits done
      </p>
    </div>
  )
}

function Grade({ value, best, worst }: { value: number; best: number; worst: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className="min-w-[13rem] flex-1">
      <p><span className="text-2xl font-semibold text-ink">{number(value, 2)}</span> average grade</p>
      <div className="relative mt-4 h-1 rounded-full bg-gradient-to-r from-ember to-[rgb(196_214_240/0.24)]">
        <span className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-[3px] border-panel bg-ink transition-[left] duration-[1600ms] ease-swift" style={{ left: `${seen ? ((value - best) / (worst - best)) * 100 : 100}%` }} />
      </div>
      <p className="mt-2 flex justify-between text-[0.88rem] text-muted"><span>1, best</span><span>4, fail</span></p>
    </div>
  )
}

export function Education() {
  return (
    <section id="education" data-scene="4" className="pt-28 md:pt-40">
      <div className="wrap">
        <Heading lines={['Education']} />
        <ol className="mt-12 grid gap-6 lg:grid-cols-[7fr_5fr]">
          {education.map((e) => (
            <li key={e.title}>
              <Tilt max={4} className="h-full">
                <article className="plate sheen relative flex h-full flex-col rounded-[1.75rem] p-6 sm:p-9">
                  <p>{e.dates}</p>
                  <h3 className="wide mt-3 text-[clamp(1.5rem,2.5vw,2.1rem)] leading-tight" style={{ '--wdth': 112, '--wght': 600 } as CSSProperties}>{e.title}</h3>
                  <p className="mt-2 text-ink">{e.place}</p>
                  <p className="mt-4 max-w-[34rem]">{e.text}</p>
                  {e.credits && e.grade && (
                    <div className="mt-auto flex flex-wrap items-center gap-x-12 gap-y-6 pt-9">
                      <Credits {...e.credits} />
                      <Grade {...e.grade} />
                    </div>
                  )}
                </article>
              </Tilt>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
