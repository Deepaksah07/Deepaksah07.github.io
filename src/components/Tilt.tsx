import type { CSSProperties, PointerEvent, ReactNode } from 'react'

/** Turns its only child towards the pointer. Touch and reduced motion leave it flat. */
export function Tilt({ children, max = 7, className = '', style }: { children: ReactNode; max?: number; className?: string; style?: CSSProperties }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    const s = e.currentTarget.style
    e.currentTarget.dataset.live = ''
    s.setProperty('--rx', `${(0.5 - y) * max}deg`)
    s.setProperty('--ry', `${(x - 0.5) * max}deg`)
    s.setProperty('--gx', `${x * 100}%`)
    s.setProperty('--gy', `${y * 100}%`)
  }
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    delete e.currentTarget.dataset.live
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }
  return (
    <div className={`tilt ${className}`} style={style} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  )
}
