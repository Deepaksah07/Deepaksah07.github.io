import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

/** Runs before paint in the browser and does nothing while the page is pre-rendered. */
export const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function onHash(listener: () => void) {
  addEventListener('hashchange', listener)
  addEventListener('popstate', listener)
  return () => {
    removeEventListener('hashchange', listener)
    removeEventListener('popstate', listener)
  }
}
export const useHash = () => useSyncExternalStore(onHash, () => location.hash.slice(1), () => '')

export function useMedia(query: string) {
  return useSyncExternalStore(
    (listener) => {
      const m = matchMedia(query)
      m.addEventListener('change', listener)
      return () => m.removeEventListener('change', listener)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}

/** True once the element has been on screen. */
export function useSeen<T extends Element>(margin = '0px 0px -15% 0px') {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, seen] as const
}

/** Width of an element, for charts that draw to fit. */
export function useWidth<T extends Element>(initial: number) {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(initial)
  useBrowserLayoutEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width) || initial))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [initial])
  return [ref, width] as const
}
