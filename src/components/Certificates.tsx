import { certificates } from '../data/profile'
import type { Shot } from '../data/projects'
import { Heading } from './Heading'
import { openImage } from './Lightbox'
import { Tilt } from './Tilt'

const shots: Shot[] = certificates.flatMap((c) =>
  c.image ? [{ src: c.image, alt: `Certificate: ${c.title}, ${c.by}`, caption: `${c.title}, ${c.by}`, width: c.width!, height: c.height! }] : [],
)

export function Certificates() {
  return (
    <section id="certificates" data-scene="4" className="py-28 md:py-40">
      <div className="wrap">
        <Heading lines={['Certificates']} />
        <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {certificates.map((c) => {
            const at = shots.findIndex((s) => s.src === c.image)
            return (
              <li key={c.title} className={c.image ? '' : 'sm:col-span-2 lg:col-span-4'}>
                {c.image ? (
                  <Tilt max={14}>
                    <button type="button" onClick={() => openImage(shots, at)} aria-label={`Enlarge certificate: ${c.title}`} className="plate sheen relative block aspect-[4/3.4] w-full rounded-2xl" style={{ transformStyle: 'preserve-3d' }}>
                      <img src={`img/${c.image}`} alt={shots[at].alt} width={c.width} height={c.height} loading="lazy" className="absolute inset-5 h-[calc(100%-2.5rem)] w-[calc(100%-2.5rem)] bg-transparent object-contain drop-shadow-2xl" style={{ transform: 'translateZ(40px)' }} />
                    </button>
                  </Tilt>
                ) : null}
                <div className={c.image ? 'veil mt-4' : 'plate flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1 rounded-2xl px-6 py-5'}>
                  <h3 className="leading-snug font-semibold">{c.title}</h3>
                  <p>{c.by}{c.date && `, ${c.date}`}</p>
                  {c.note && <p className="text-[0.94rem]">{c.note}</p>}
                  {c.verify && <a href={c.verify} target="_blank" rel="noreferrer" className="link text-[0.94rem]">Verify this certificate</a>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
