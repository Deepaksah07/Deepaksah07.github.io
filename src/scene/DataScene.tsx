import { createRoot, extend, invalidate, type ReconcilerRoot } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { Mesh, PlaneGeometry, Points } from 'three'
import { stage } from '../lib/stage'
import { forcedQuality, pickQuality, type Quality } from './quality'
import { World } from './World'

// Only these parts of Three.js are used as tags. Naming them keeps the rest out of the download.
extend({ Mesh, PlaneGeometry, Points })

/** Remembers the pointer for the scene, unless it is over something to click. */
function usePointer() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      stage.pointer.x = (e.clientX / innerWidth) * 2 - 1
      stage.pointer.y = (e.clientY / innerHeight) * 2 - 1
      stage.pointer.inside = !(e.target as Element | null)?.closest?.('a, button, header, dialog')
    }
    const leave = () => (stage.pointer.inside = false)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])
}

/** Draws one finished frame per section, with a short fade instead of movement. */
function useStillFrames(active: boolean, wrap: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!active) return
    let shown = Math.round(stage.p)
    let timer = 0
    const check = () => {
      const next = Math.round(stage.p)
      if (next === shown || !wrap.current) return
      shown = next
      wrap.current.style.opacity = '0'
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        invalidate()
        if (wrap.current) wrap.current.style.opacity = '1'
      }, 260)
    }
    addEventListener('scroll', check, { passive: true })
    return () => {
      removeEventListener('scroll', check)
      clearTimeout(timer)
    }
  }, [active, wrap])
}

export default function DataScene() {
  const [quality, setQuality] = useState<Quality>(pickQuality)
  const [ready, setReady] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  usePointer()
  useStillFrames(quality === 'still', wrap)

  useEffect(() => {
    const box = wrap.current
    if (quality === 'none' || !box) return
    const still = quality === 'still'
    const phone = matchMedia('(max-width: 760px)').matches
    const canvas = box.appendChild(document.createElement('canvas'))
    const root: ReconcilerRoot<HTMLCanvasElement> = createRoot(canvas)
    let gone = false

    const draw = async () => {
      await root.configure({
        size: { width: box.clientWidth, height: box.clientHeight, top: 0, left: 0 },
        dpr: Math.min(devicePixelRatio, phone ? 1.5 : 1.75),
        flat: true,
        frameloop: still ? 'demand' : 'always',
        gl: { antialias: true, alpha: false, powerPreference: 'high-performance' },
        camera: { fov: 36, near: 0.1, far: 140, position: [0, 6, 18] },
      })
      if (gone) return
      root.render(<World still={still} onReady={() => setReady(true)} onSlow={() => forcedQuality() || setQuality('still')} />)
      invalidate()
    }
    void draw()

    // Phones change the window height while the address bar hides; the scene ignores that and only follows its box.
    const resize = new ResizeObserver(() => void draw())
    resize.observe(box)
    // Unmounting also ends the graphics context, so only react while this canvas is in use.
    canvas.addEventListener('webglcontextlost', () => gone || setQuality('none'))
    return () => {
      gone = true
      resize.disconnect()
      root.unmount()
      canvas.remove()
    }
  }, [quality])

  if (quality === 'none') return <div className="scene scene-picture" aria-hidden="true" />
  return <div ref={wrap} className="scene" aria-hidden="true" data-ready={ready} />
}
