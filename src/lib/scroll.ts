import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null
let openedHere = false

const announce = () => dispatchEvent(new PopStateEvent('popstate'))

/** Smooth scrolling with a mouse wheel, driven by the same clock as the animations. */
export function startScroll() {
  if (!reducedMotion()) {
    lenis = new Lenis({ lerp: 0.11 })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.lagSmoothing(0)
  }
  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  document.addEventListener('click', followAnchor)
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
  return () => {
    document.removeEventListener('click', followAnchor)
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** In-page links glide to their section and move keyboard focus there. */
function followAnchor(e: MouseEvent) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const link = (e.target as Element).closest?.('a[href^="#"]')
  const id = link?.getAttribute('href')?.slice(1)
  if (!id) return
  if (id.startsWith('work-')) {
    openedHere = true
    return
  }
  const target = document.getElementById(id)
  if (!target) return
  e.preventDefault()
  history.pushState(null, '', `#${id}`)
  scrollToElement(target)
  target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}

export function scrollToElement(target: HTMLElement) {
  lockScroll(false) // The menu may still be closing.
  if (lenis) lenis.scrollTo(target, { duration: 1.5 })
  else target.scrollIntoView()
}

/** Moves to a position at once, without gliding. */
export function jumpTo(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  else scrollTo({ top: y, behavior: 'instant' })
}

export function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  if (locked) lenis?.stop()
  else lenis?.start()
}

/** Case studies live at `#work-<id>`, so each one has its own link and the back button closes it. */
export function closeCase() {
  if (openedHere) {
    openedHere = false
    history.back()
  } else {
    history.replaceState(null, '', '#work')
    announce()
  }
}

export function switchCase(id: string) {
  history.replaceState(null, '', `#work-${id}`)
  announce()
}
