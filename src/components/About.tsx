import type { CSSProperties } from 'react'
import { profile } from '../data/profile'
import { Heading } from './Heading'
import { Tilt } from './Tilt'

const z = (px: number): CSSProperties => ({ transform: `translateZ(${px}px)` })

/** Portrait in a lit, layered frame. Shows initials until `profile.photo` is set. */
function Portrait() {
  const initials = profile.name.split(' ').map((w) => w[0]).join('')
  return (
    <Tilt max={11} className="mx-auto w-full max-w-[25rem]">
      <figure className="relative aspect-[4/5]">
        <div aria-hidden="true" className="absolute inset-x-0 -top-4 bottom-10 rounded-[2.2rem] border border-[rgb(255_190_130/0.35)] md:-inset-x-6 md:-top-6" style={z(-70)} />
        <div aria-hidden="true" className="absolute inset-x-6 -bottom-8 h-16 rounded-full bg-ember/20 blur-2xl" style={z(-60)} />
        <div className="frame sheen absolute inset-0 rounded-[1.9rem] p-[1px]">
          <div className="relative h-full overflow-hidden rounded-[1.85rem] bg-panel">
            {profile.photo ? (
              <img src={`img/${profile.photo}`} alt={`Portrait of ${profile.name}`} className="h-full w-full object-cover" />
            ) : (
              <div role="img" aria-label="Placeholder for a portrait photo" className="portrait-empty grid h-full place-items-center">
                <span aria-hidden="true" className="wide bg-gradient-to-br from-ice via-ink to-ember bg-clip-text text-[clamp(4.2rem,8vw,6.4rem)] leading-none text-transparent" style={{ '--wdth': 125, '--wght': 300 } as CSSProperties}>
                  {initials}
                </span>
              </div>
            )}
          </div>
        </div>
        <figcaption className="glass absolute right-4 bottom-6 rounded-2xl px-5 py-3 md:-right-9 md:bottom-7" style={z(70)}>
          <span className="block font-semibold text-ink">{profile.name}</span>
          <span className="block text-[0.94rem]">{profile.photo ? 'Prague, Czech Republic' : 'Photo coming soon'}</span>
        </figcaption>
      </figure>
    </Tilt>
  )
}

export function About() {
  return (
    <section id="about" data-scene="1" className="flex min-h-svh items-center py-28 md:py-40">
      <div className="wrap grid items-center gap-16 lg:grid-cols-[5fr_6fr] lg:gap-24">
        <Portrait />
        <div className="veil">
          <Heading lines={['I trust results', 'I can check']} />
          <div className="mt-8 max-w-[38rem] space-y-5 text-[1.125rem] md:mt-10">
            {profile.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-10 grid max-w-[38rem] gap-x-8 gap-y-5 sm:grid-cols-2">
            {profile.facts.map(([term, text]) => (
              <div key={term} className="border-t border-line pt-3">
                <dt className="text-[0.94rem] text-muted">{term}</dt>
                <dd className="text-ink">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
