/**
 * Shared, non-React state between the page and the 3D scene.
 * The page writes scroll and pointer values here; the scene reads them every frame.
 */
export const SCENES = { spiral: 0, horizon: 1, field: 2, corridor: 3, tower: 4, sun: 5 } as const

export const stage = {
  /** Position between scenes: 0 is the hero, 5 is the contact section. */
  p: 0,
  /** Progress through each scene's own sections, 0 to 1. */
  local: [0, 0, 0, 0, 0, 0],
  pointer: { x: 0, y: 0, inside: false },
  hover: -1,
  paused: false,
}

type Hover = { index: number; x: number; y: number } | null
let hover: Hover = null
const listeners = new Set<() => void>()

export const hoverStore = {
  get: () => hover,
  set(next: Hover) {
    if (next?.index === hover?.index && next?.x === hover?.x) return
    hover = next
    stage.hover = next ? next.index : -1
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Works out which scene to show from the `data-scene` sections on the page. */
export function trackScenes() {
  let groups: { n: number; top: number; end: number }[] = []
  const measure = () => {
    groups = []
    for (const el of document.querySelectorAll<HTMLElement>('[data-scene]')) {
      const n = Number(el.dataset.scene)
      const top = el.getBoundingClientRect().top + scrollY
      const last = groups.at(-1)
      if (last?.n === n) last.end = top + el.offsetHeight
      else groups.push({ n, top, end: top + el.offsetHeight })
    }
    update()
  }
  const update = () => {
    const y = scrollY
    const vh = innerHeight
    let p = 0
    groups.forEach((g, i) => {
      if (i) p += clamp((y + vh * 0.95 - g.top) / (vh * 0.9))
      stage.local[g.n] = clamp((y + vh * 0.5 - g.top) / Math.max(1, g.end - g.top))
    })
    stage.p = p
  }
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  addEventListener('scroll', update, { passive: true })
  measure()
  return () => {
    observer.disconnect()
    removeEventListener('scroll', update)
  }
}
