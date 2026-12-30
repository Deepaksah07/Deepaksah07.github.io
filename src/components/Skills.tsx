import { useEffect, useRef, useState } from 'react'
import { alsoUsed, proofs, skillGroups } from '../data/skills'
import { useMedia, useSeen } from '../lib/hooks'
import { Heading } from './Heading'

const allSkills = skillGroups.flatMap((g) => g.skills)
const proofById = Object.fromEntries(proofs.map((p) => [p.id, p]))

type Line = { skill: string; proof: string; d: string }
type Focus = { skill?: string; proof?: string } | null

/** Lines run from each skill to the work that shows it. */
function useLines(map: React.RefObject<HTMLDivElement | null>, desktop: boolean) {
  const [lines, setLines] = useState<Line[]>([])
  useEffect(() => {
    const root = map.current
    if (!root) return
    const measure = () => {
      const box = root.getBoundingClientRect()
      const at = (selector: string) => root.querySelector(selector)?.getBoundingClientRect()
      setLines(
        allSkills.flatMap((s) =>
          s.proof.flatMap((id) => {
            const a = at(`[data-skill="${s.name}"]`)
            const b = at(`[data-proof="${id}"]`)
            if (!a || !b || !b.width) return []
            const [x1, y1, x2, y2] = [a.right - box.left + 6, a.top + a.height / 2 - box.top, b.left - box.left - 6, b.top + b.height / 2 - box.top]
            const bend = (x2 - x1) * 0.5
            return [{ skill: s.name, proof: id, d: `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}` }]
          }),
        ),
      )
    }
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [map, desktop])
  return lines
}

export function Skills() {
  const map = useRef<HTMLDivElement>(null)
    const [hover, setHover] = useState<Focus>(null)
  const [pinned, setPinned] = useState<Focus>(null)
  const [seenRef, seen] = useSeen<HTMLDivElement>('0px 0px -30% 0px')
  const focus = hover ?? pinned
  const desktop = useMedia('(min-width: 64rem)')
  const lines = useLines(map, desktop)

  const hit = (skill: string, proof: string) => !focus || focus.skill === skill || focus.proof === proof
  const skillOn = (name: string, proof: string[]) => !focus || focus.skill === name || proof.includes(focus.proof ?? '')
  const proofOn = (id: string) => !focus || focus.proof === id || Boolean(allSkills.find((s) => s.name === focus.skill)?.proof.includes(id))

  return (
    <section id="skills" data-scene="2" className="py-28 md:py-40">
      <div className="wrap">
        <Heading lines={['Every skill here', 'has work behind it']} />
        <p className="lead mt-6 max-w-[36rem]">
          <span className="hidden lg:inline">Point at a skill to see where I used it. The names on the right open the work itself.</span>
          <span className="lg:hidden">Under each skill is the work that shows it. Tap a name to open it.</span>
        </p>

        <div ref={seenRef} className="mt-14">
          <div ref={map} className="relative lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)_auto]" onPointerLeave={() => setHover(null)}>
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block">
              {lines.map((l, i) => (
                <path
                  key={l.skill + l.proof}
                  d={l.d}
                  pathLength={1}
                  fill="none"
                  strokeWidth={focus && hit(l.skill, l.proof) ? 1.8 : 1.1}
                  stroke={focus && hit(l.skill, l.proof) ? 'var(--color-ember)' : 'var(--color-ice)'}
                  strokeDasharray="1 1"
                  strokeDashoffset={seen ? 0 : 1}
                  opacity={focus ? (hit(l.skill, l.proof) ? 1 : 0.07) : 0.36}
                  style={{ transition: `stroke-dashoffset 1.5s ${i * 0.03}s var(--ease-swift), opacity .25s, stroke .25s` }}
                />
              ))}
            </svg>

            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:gap-7">
              {skillGroups.map((group) => (
                <div key={group.name}>
                  <h3 className="mb-2 text-[0.94rem] font-medium text-body">{group.name}</h3>
                  <ul>
                    {group.skills.map((s) => (
                      <li key={s.name} className="border-t border-line py-2.5 lg:border-0 lg:py-0">
                        {desktop ? (
                          <button
                            type="button"
                            data-skill={s.name}
                            aria-pressed={pinned?.skill === s.name}
                            aria-description={`Used in ${s.proof.map((id) => proofById[id].name).join(', ')}`}
                            onPointerEnter={() => setHover({ skill: s.name })}
                            onFocus={() => setHover({ skill: s.name })}
                            onBlur={() => setHover(null)}
                            onClick={() => setPinned(pinned?.skill === s.name ? null : { skill: s.name })}
                            className={`rounded-md py-1 pr-2 text-left text-[1.125rem] text-ink transition-opacity duration-300 ${skillOn(s.name, s.proof) ? '' : 'opacity-30'}`}
                          >
                            {s.name}
                          </button>
                        ) : (
                          <>
                            <span className="block text-[1.125rem] text-ink">{s.name}</span>
                            <span className="block text-[0.94rem]">
                              {s.proof.map((id, i) => (
                                <span key={id}>
                                  {i > 0 && ', '}
                                  <a className="link text-body!" href={proofById[id].href}>{proofById[id].name}</a>
                                </span>
                              ))}
                            </span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <ul className="col-start-3 hidden flex-col justify-between lg:flex">
              {desktop && proofs.map((p) => (
                <li key={p.id}>
                  <a
                    data-proof={p.id}
                    href={p.href}
                    onPointerEnter={() => setHover({ proof: p.id })}
                    onFocus={() => setHover({ proof: p.id })}
                    onBlur={() => setHover(null)}
                    className={`block rounded-md py-1 pl-2 text-[1.125rem] text-ink transition-opacity duration-300 hover:underline hover:decoration-ember hover:underline-offset-4 ${proofOn(p.id) ? '' : 'opacity-30'}`}
                  >
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-12 text-body">I have also worked with {alsoUsed}.</p>
      </div>
    </section>
  )
}
