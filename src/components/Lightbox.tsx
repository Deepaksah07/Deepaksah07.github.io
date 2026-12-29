import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { Shot } from '../data/projects'

type View = { shots: Shot[]; at: number } | null
let view: View = null
const listeners = new Set<() => void>()
const set = (next: View) => {
  view = next
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))

/** Shows an image large, with its neighbours one arrow key away. */
export const openImage = (shots: Shot[], at = 0) => set({ shots, at })

export function Lightbox() {
  const current = useSyncExternalStore(subscribe, () => view, () => null)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (current && !ref.current?.open) ref.current?.showModal()
  }, [current])

  const shot = current?.shots[current.at]
  const step = (by: number) => current && set({ ...current, at: (current.at + by + current.shots.length) % current.shots.length })
  const many = (current?.shots.length ?? 0) > 1

  return (
    <dialog
      ref={ref}
      aria-label="Image"
      data-lenis-prevent
      onClose={() => set(null)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      className="m-auto max-h-none max-w-none bg-transparent p-4 text-body"
    >
      {shot && (
        <figure className="flex max-h-[94dvh] flex-col items-center gap-3">
          <img src={`img/${shot.src}`} alt={shot.alt} width={shot.width} height={shot.height} className="max-h-[calc(94dvh-5rem)] w-auto max-w-[94vw] rounded-xl object-contain" />
          <figcaption className="flex w-full max-w-[94vw] flex-wrap items-center justify-between gap-3">
            <span className="text-ink">{shot.caption}</span>
            <span className="flex gap-2">
              {many && <button type="button" onClick={() => step(-1)} className="btn btn-line min-h-10! px-4!">Previous</button>}
              {many && <button type="button" onClick={() => step(1)} className="btn btn-line min-h-10! px-4!">Next</button>}
              <button type="button" onClick={() => ref.current?.close()} className="btn btn-solid min-h-10! px-4!">Close</button>
            </span>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}
