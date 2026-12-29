import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { findProject, projects, type Project, type Shot } from '../data/projects'
import { useHash } from '../lib/hooks'
import { closeCase, jumpTo, lockScroll, scrollToElement, switchCase } from '../lib/scroll'
import { stage } from '../lib/stage'
import { Flow } from '../visuals/Flow'
import { openImage } from './Lightbox'

/** Loaded only when a case study opens. */
const visuals: Record<string, ComponentType> = {
  forecastiq: lazy(() => import('../visuals/ForecastIQ')),
  sp500: lazy(() => import('../visuals/SP500')),
  taxing: lazy(() => import('../visuals/Taxing')),
  ardore: lazy(() => import('../visuals/Ardore')),
  uninudge: lazy(() => import('../visuals/UniNudge')),
  techtonic: lazy(() => import('../visuals/Models').then((m) => ({ default: m.Techtonic }))),
  bpmn: lazy(() => import('../visuals/Models').then((m) => ({ default: m.SupplyChain }))),
  thesis: lazy(() => import('../visuals/Thesis')),
  'shadow-it': lazy(() => import('../visuals/ShadowIT')),
  agile: lazy(() => import('../visuals/Agile')),
}

function Gallery({ shots }: { shots: Shot[] }) {
  const strip = useRef<HTMLUListElement>(null)
  const move = (by: number) => strip.current?.scrollBy({ left: by * strip.current.clientWidth * 0.75, behavior: 'smooth' })
  return (
    <section aria-label="Screenshots">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="text-[1.125rem] font-semibold">Screenshots</h3>
        {shots.length > 2 && (
          <div className="flex gap-2 max-sm:hidden">
            <button type="button" onClick={() => move(-1)} className="btn btn-line min-h-10! px-4! text-[0.94rem]">Back</button>
            <button type="button" onClick={() => move(1)} className="btn btn-line min-h-10! px-4! text-[0.94rem]">More</button>
          </div>
        )}
      </div>
      <ul ref={strip} className="no-bar flex snap-x gap-4 overflow-x-auto">
        {shots.map((s, i) => (
          <li key={s.src} className="shrink-0 snap-start">
            <button type="button" onClick={() => openImage(shots, i)} className="group block rounded-2xl text-left" aria-label={`Enlarge: ${s.caption}`}>
              <img src={`img/${s.src}`} alt={s.alt} width={s.width} height={s.height} loading="lazy" className="block h-[13rem] w-auto max-w-[84vw] rounded-2xl border border-line object-cover object-top transition-[filter] duration-300 group-hover:brightness-110 sm:h-[20rem]" />
              <span className="mt-2.5 block max-w-[30rem] text-[0.94rem]">{s.caption}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-line pt-4">
    <h3 className="mb-3 text-[1.125rem] font-semibold">{title}</h3>
    {children}
  </div>
)

const List = ({ items }: { items: string[] }) => (
  <ul className="space-y-2.5">
    {items.map((t) => (
      <li key={t} className="relative pl-5 before:absolute before:top-[0.7em] before:left-0 before:h-0.5 before:w-2.5 before:rounded-full before:bg-ember">{t}</li>
    ))}
  </ul>
)

function Content({ project }: { project: Project }) {
  const Visual = visuals[project.id]
  const gallery = project.gallery && <Gallery shots={project.gallery} />
  return (
    <div className="mx-auto max-w-[70rem] px-5 pt-10 pb-16 sm:px-10 md:pt-16">
      <p>{project.kind}, {project.year}</p>
      <h2 className="wide mt-3 text-[clamp(2.2rem,6vw,4.6rem)] leading-none" id="case-title">{project.title}</h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div>
          <p className="lead max-w-[38rem] text-ink!">{project.summary}</p>
          {project.links && (
            <div className="mt-7 flex flex-wrap gap-3">
              {project.links.map((l, i) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${i ? 'btn-line' : 'btn-solid'}`}>{l.label}</a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-[0.94rem] text-muted">Tools and methods</h3>
          <ul className="flex flex-wrap gap-1.5">
            {project.tools.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        </div>
      </div>

      <div className="mt-12 space-y-12 md:mt-16 md:space-y-16">
        {Visual ? (
          <Suspense fallback={<div className="plate h-[28rem] rounded-3xl" />}>
            <Visual />
          </Suspense>
        ) : (
          gallery
        )}
        <div className="grid gap-x-10 gap-y-9 md:grid-cols-2">
          <Block title="The problem"><p>{project.problem}</p></Block>
          <Block title="My part"><p>{project.role}</p></Block>
          <Block title="What was done"><List items={project.work} /></Block>
          <Block title="What came out of it"><List items={project.results} /></Block>
        </div>
        {project.flow && <Flow {...project.flow} />}
        {Visual && gallery}
        {project.note && <p className="max-w-[42rem] text-[0.94rem]">{project.note}</p>}
      </div>
    </div>
  )
}

/** Full-screen case study. Opens at `#work-<id>`, closes with Escape, the button or the browser's back button. */
export function CaseStudy() {
  const hash = useHash()
  const project = hash.startsWith('work-') ? findProject(hash.slice(5)) : undefined
  const [shown, setShown] = useState<Project>()
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  /** The card that was opened, and where the page was. */
  const origin = useRef<{ card: HTMLElement; y: number } | null>(null)

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (project) {
      setShown(project)
      body.current?.scrollTo(0, 0)
      if (!el.open) {
        const card = document.activeElement
        origin.current = card instanceof HTMLAnchorElement ? { card, y: scrollY } : null
        el.showModal()
        lockScroll(true)
        stage.paused = true
      }
    } else if (el.open) el.close()
  }, [project])

  const closed = () => {
    lockScroll(false)
    stage.paused = false
    if (location.hash.startsWith('#work-')) closeCase()
    // Going back in history can move the page and the focus, so put both back where they were.
    setTimeout(() => {
      const work = document.getElementById('work')
      if (origin.current) {
        jumpTo(origin.current.y)
        origin.current.card.focus({ preventScroll: true })
      } else if (work) scrollToElement(work)
    }, 80)
  }

  const at = shown ? projects.indexOf(shown) : 0
  const neighbour = (by: number) => projects[(at + by + projects.length) % projects.length]

  return (
    <dialog ref={dialog} aria-labelledby="case-title" onClose={closed} className="sheet m-0 mt-auto h-[calc(100dvh-1rem)] max-h-none w-screen max-w-none rounded-t-[2rem] border-t border-line bg-[#080d17] text-body md:h-[calc(100dvh-2.5rem)]">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-10">
          <div className="flex gap-2">
            <button type="button" onClick={() => switchCase(neighbour(-1).id)} className="btn btn-line min-h-10! px-4! text-[0.94rem]">Previous<span className="sr-only"> project</span></button>
            <button type="button" onClick={() => switchCase(neighbour(1).id)} className="btn btn-line min-h-10! px-4! text-[0.94rem]">Next<span className="sr-only"> project</span></button>
          </div>
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn btn-solid min-h-10! px-5! text-[0.94rem]">Close</button>
        </div>
        <div ref={body} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain">
          {shown && <Content key={shown.id} project={shown} />}
          {shown && (
            <button type="button" onClick={() => switchCase(neighbour(1).id)} className="group block w-full border-t border-line px-5 py-12 text-left transition-colors hover:bg-raised/60 sm:px-10 md:py-16">
              <span className="mx-auto block max-w-[65rem]">
                <span className="block">Next project</span>
                <span className="wide mt-2 block text-[clamp(1.8rem,4.4vw,3.4rem)] leading-tight text-ink">{neighbour(1).title}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
