import type { CSSProperties } from 'react'
import { job, timeline, type Entry } from '../data/profile'
import { useSeen } from '../lib/hooks'
import { Heading } from './Heading'

const FROM = 2022.4
const TO = 2027.6
const at = (year: number) => `${((year - FROM) / (TO - FROM)) * 100}%`
const today = 2026.99

const lanes: { name: Entry['lane']; tone: string; text: string }[] = [
  { name: 'Employment', tone: 'var(--color-c2)', text: 'Paid work' },
  { name: 'Education', tone: 'var(--color-c1)', text: 'Degrees' },
  { name: 'Own projects', tone: 'var(--color-c3)', text: 'Independent work' },
  { name: 'Certificates', tone: 'var(--color-c4)', text: 'Courses and exams' },
]

/** Four lanes on one time axis, so paid work never blends with study or side projects. */
function Lanes() {
  const [ref, seen] = useSeen<HTMLDivElement>('0px 0px -25% 0px')
  return (
    <div ref={ref} className="plate rounded-3xl p-5 sm:p-8">
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 md:left-[11rem]">
          {[2023, 2024, 2025, 2026, 2027].map((y) => (
            <div key={y} className="absolute inset-y-0 border-l border-line" style={{ left: at(y) }}>
              <span className="absolute top-0 left-2 text-[0.88rem] text-muted">{y}</span>
            </div>
          ))}
          <div className="absolute top-0 bottom-0 border-l-[1.5px] border-dashed border-ember/80" style={{ left: at(today) }} />
        </div>
        <ol className="relative space-y-7 pt-10 md:space-y-5">
          {lanes.map((lane, l) => (
            <li key={lane.name} className="md:grid md:grid-cols-[11rem_1fr] md:items-center">
              <h3 className="mb-2 md:mb-0">
                <span className="block font-semibold">{lane.name}</span>
                <span className="text-[0.88rem] text-body">{lane.text}</span>
              </h3>
              <ul className="relative h-14">
                {timeline.filter((e) => e.lane === lane.name).map((e, i) => {
                  const point = e.to === undefined
                  const style: CSSProperties = point
                    ? { left: at(e.from), background: lane.tone, transform: `translateX(-50%) scale(${seen ? 1 : 0})` }
                    : {
                        left: at(e.from), width: `calc(${((e.to! - e.from) / (TO - FROM)) * 100}% - 3px)`, transform: `scaleX(${seen ? 1 : 0})`,
                        background: e.open ? `linear-gradient(90deg, ${lane.tone} 55%, transparent)` : lane.tone,
                      }
                  const share = ((e.from - FROM) / (TO - FROM)) * 100
                  return (
                    <li key={e.title} className="group/entry">
                      <button
                        type="button"
                        aria-label={`${e.title}, ${e.place}, ${e.dates}`}
                        className={`absolute top-1/2 -mt-3 h-6 origin-left transition-[transform,filter] duration-[1100ms] ease-swift hover:brightness-125 ${point ? 'w-6 origin-center rounded-full border-[5px] border-panel' : 'min-w-3 rounded-md'}`}
                        style={{ ...style, transitionDelay: seen ? `${l * 180 + i * 140}ms` : '0ms' }}
                      />
                      <span
                        className={`glass pointer-events-none absolute bottom-[calc(50%+1.1rem)] z-10 rounded-xl px-3.5 py-2 text-[0.94rem] whitespace-nowrap opacity-0 transition-opacity duration-200 group-focus-within/entry:opacity-100 group-hover/entry:opacity-100 max-md:inset-x-0! max-md:transform-none! max-md:whitespace-normal`}
                        style={{ left: `${share}%`, transform: `translateX(-${share}%)` }}
                      >
                        <strong className="block font-semibold text-ink">{e.title}</strong>
                        {e.place}. {e.dates}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-5 text-[0.94rem]">
        <span className="pointer-coarse:hidden">Point at a bar or a dot for details.</span>
        <span className="hidden pointer-coarse:inline">Tap a bar or a dot for details.</span> The dashed line is December 2026.
      </p>
    </div>
  )
}

export function Experience() {
  return (
    <section id="experience" data-scene="4" className="pt-28 md:pt-40">
      <div className="wrap">
        <Heading lines={['Work and study,', 'kept apart']} />
        <div className="mt-12 md:mt-16"><Lanes /></div>

        <article className="veil mt-16 max-w-[44rem] md:mt-24">
          <p className="text-accent">Employment</p>
          <h3 className="wide mt-2 text-[clamp(1.7rem,3.4vw,2.7rem)] leading-tight" style={{ '--wdth': 114, '--wght': 600 } as CSSProperties}>{job.title}</h3>
          <p className="mt-2 text-[1.125rem] text-ink">{job.place}</p>
          <p>{job.dates}</p>
          <ul className="mt-6 space-y-3 text-[1.0625rem]">
            {job.points.map((p) => (
              <li key={p} className="border-t border-line pt-3">{p}</li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {job.tools.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
          <a href={`#work-${job.project}`} className="btn btn-line mt-7">See the project</a>
        </article>
      </div>
    </section>
  )
}
