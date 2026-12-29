import gsap from 'gsap'
import { useRef } from 'react'
import { useBrowserLayoutEffect } from '../lib/hooks'
import { reducedMotion } from '../lib/scroll'

/** Section heading. Its letters grow wider and heavier while it scrolls into place. */
export function Heading({ lines, className = '' }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useBrowserLayoutEffect(() => {
    if (reducedMotion()) return
    const tween = gsap.fromTo(
      ref.current,
      { '--wdth': 75, '--wght': 260 },
      { '--wdth': 122, '--wght': 620, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 96%', end: 'top 52%', scrub: 0.4 } },
    )
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [])
  return (
    <h2 ref={ref} className={`heading ${className}`}>
      {lines.map((line) => (
        <span className="line" key={line}>
          {line}{' '}
        </span>
      ))}
    </h2>
  )
}
