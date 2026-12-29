import gsap from 'gsap'
import { useRef } from 'react'
import { profile } from '../data/profile'
import { useBrowserLayoutEffect } from '../lib/hooks'
import { reducedMotion } from '../lib/scroll'
import { BarTooltip } from './BarTooltip'

const [first, ...rest] = profile.name.split(' ')
const lines = [first, rest.join(' ')]

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useBrowserLayoutEffect(() => {
    document.documentElement.classList.add('on')
    if (reducedMotion()) return
    const context = gsap.context(() => {
      // The letters open up while the bars rise behind them.
      gsap.fromTo('.char', { '--wdth': 75, '--wght': 200 }, { '--wdth': 122, '--wght': 620, duration: 2.1, ease: 'expo.inOut', stagger: { each: 0.05, from: 'start' } })
      gsap.to('.lift', {
        yPercent: -22, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 35%', scrub: true },
      })
    }, root)
    return () => context.revert()
  }, [])

  return (
    <section ref={root} id="top" data-scene="0" className="shade relative flex min-h-svh flex-col">
      <BarTooltip />
      <div className="wrap lift flex flex-1 flex-col justify-start pt-28 md:pt-36 md:landscape:justify-center md:landscape:pt-20">
        <h1 aria-label={profile.name} className="name text-ink">
          {lines.map((line) => (
            <span key={line} aria-hidden="true" className="line">
              {[...line].map((c, i) => (
                <span key={i} className="char">{c === ' ' ? '\u00a0' : c}</span>
              ))}
            </span>
          ))}
        </h1>
        <p className="lead mt-5 max-w-[31rem] md:mt-7">{profile.lead}</p>
        <div className="mt-7 flex flex-wrap gap-3 md:mt-9">
          <a href="#work" className="btn btn-solid">See my work</a>
          <a href={profile.cv} download className="btn btn-line">Download CV</a>
        </div>
      </div>
      <div className="wrap pt-8 pb-6 md:pb-8">
        <p className="max-w-[24rem] text-[0.94rem] leading-snug text-body">
          This sculpture is real data: 1,259 trading days of the S&P 500, from my forecasting project.{' '}
          <span className="pointer-coarse:hidden">Point at a bar to read it.</span>
          <span className="hidden pointer-coarse:inline">Tap a bar to read it.</span>
        </p>
      </div>
    </section>
  )
}
