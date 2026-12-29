import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { AREAS, projects, type Area, type Project } from '../data/projects'
import { Cover } from '../visuals/covers'
import { Heading } from './Heading'
import { Tilt } from './Tilt'

/** Column spans on a 12-column grid, by the number of cards on show. */
const spans: Record<number, number[]> = {
  1: [12],
  2: [7, 5],
  3: [12, 6, 6],
  4: [7, 5, 5, 7],
  5: [12, 7, 5, 5, 7],
  11: [12, 5, 7, 7, 5, 4, 4, 4, 4, 4, 4],
}
const spanClass: Record<number, string> = {
  12: 'md:col-span-2 lg:col-span-12',
  7: 'lg:col-span-7',
  6: 'lg:col-span-6',
  5: 'lg:col-span-5',
  4: 'lg:col-span-4',
}

function Card({ project, span }: { project: Project; span: number }) {
  const wide = span === 12
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className={spanClass[span]}
    >
      <div className="rise h-full">
        <Tilt max={wide ? 3 : 6} className="h-full">
          <article className={`card plate sheen relative flex h-full flex-col overflow-hidden rounded-[1.75rem] ${wide ? 'lg:grid lg:min-h-[27rem] lg:grid-cols-[5fr_7fr]' : ''}`}>
            <div className={`relative ${wide ? 'aspect-[16/11] lg:order-2 lg:aspect-auto' : span === 4 ? 'aspect-[16/11.5]' : 'aspect-[16/12] lg:aspect-auto lg:h-[22rem]'}`}>
              <Cover id={project.id} />
            </div>
            <div className={`flex flex-1 flex-col p-6 sm:p-7 ${wide ? 'lg:justify-end lg:p-10' : ''}`}>
              <h3 className={`wide leading-tight ${wide ? 'text-3xl sm:text-4xl lg:text-[2.9rem]' : span === 4 ? 'text-2xl' : 'text-[1.7rem]'}`} style={{ '--wdth': 114, '--wght': 600 } as React.CSSProperties}>
                <a href={`#work-${project.id}`} className="outline-none after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ice">
                  {project.title}
                </a>
              </h3>
              <p className={`mt-2.5 ${wide ? 'lead max-w-[27rem]' : ''}`}>{project.summary}</p>
              {wide && project.figure && (
                <p className="mt-7 flex max-w-[24rem] items-end gap-4 max-lg:hidden">
                  <strong className="wide text-[2.6rem] leading-none text-ink" style={{ '--wdth': 106, '--wght': 560 } as React.CSSProperties}>{project.figure.value}</strong>
                  <span className="text-[0.94rem] leading-snug">{project.figure.text}</span>
                </p>
              )}
              <p className="mt-auto pt-5 text-[0.94rem] text-muted">
                {project.areas[0]}. {project.kind}.
              </p>
            </div>
          </article>
        </Tilt>
      </div>
    </motion.li>
  )
}

export function Work() {
  const [area, setArea] = useState<Area | 'All'>('All')
  const shown = area === 'All' ? projects : projects.filter((p) => p.areas.includes(area))
  const pattern = spans[shown.length] ?? shown.map(() => 6)
  const count = (a: Area | 'All') => (a === 'All' ? projects.length : projects.filter((p) => p.areas.includes(a)).length)

  return (
    <section id="work" data-scene="3" className="py-28 md:py-40">
      <div className="wrap">
        <Heading lines={['Projects to open,', 'test and question']} />
        <div role="group" aria-label="Filter projects by area" className="no-bar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {(['All', ...AREAS] as const).map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
              className={`shrink-0 rounded-full border px-4 py-2 whitespace-nowrap transition-colors duration-300 ${
                area === a ? 'border-ink bg-ink text-night' : 'border-line bg-night/50 text-body hover:border-body/60 hover:text-ink'
              }`}
            >
              {a} <span className={`${area === a ? 'text-night/70' : 'text-muted'}`}>{count(a)}</span>
            </button>
          ))}
        </div>
        <p role="status" className="sr-only">{shown.length} projects shown</p>
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <Card key={p.id} project={p} span={pattern[i]} />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}
