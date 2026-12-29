import { useEffect, useState } from 'react'
import { useSeen } from '../lib/hooks'
import { reducedMotion } from '../lib/scroll'
import { Panel } from './parts'

const FRAMES = 16
export const frame = (i: number) => `img/ardore/${String(i).padStart(2, '0')}.webp`

/** Real frames of the home page. The slider stands in for scrolling. */
export default function Ardore() {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [at, setAt] = useState(0)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!seen || touched) return
    if (reducedMotion()) return setAt(FRAMES - 1)
    const timer = setInterval(() => setAt((v) => (v >= FRAMES - 1 ? (clearInterval(timer), v) : v + 1)), 130)
    return () => clearInterval(timer)
  }, [seen, touched])

  return (
    <Panel title="Scroll the headline yourself" note="These are 16 real frames of the site’s opening. On the site, scrolling moves them.">
      <div ref={ref} className="relative aspect-[8/5] overflow-hidden rounded-2xl">
        {Array.from({ length: FRAMES }, (_, i) => (
          <img key={i} src={frame(i)} alt={i === at ? 'Ardore home page: the letters of the headline moving into place' : ''} width={880} height={550} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ visibility: i === at ? 'visible' : 'hidden' }} />
        ))}
      </div>
      <label className="mt-5 flex items-center gap-4">
        <span className="whitespace-nowrap">Scroll position</span>
        <input
          type="range" min={0} max={FRAMES - 1} value={at} className="slider flex-1"
          onChange={(e) => {
            setTouched(true)
            setAt(Number(e.target.value))
          }}
        />
      </label>
    </Panel>
  )
}
