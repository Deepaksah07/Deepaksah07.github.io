import { Euler, Quaternion, Vector3 } from 'three'
import { COUNT, levels } from '../lib/prices'

/** One arrangement of the bars: position, rotation and size for every trading day. */
export type Layout = { pos: Float32Array; rot: Float32Array; size: Float32Array }
type Bar = { p: [number, number, number]; r?: [number, number, number]; s: [number, number, number] }

const q = new Quaternion()
const e = new Euler()

function build(place: (i: number, level: number) => Bar): Layout {
  const pos = new Float32Array(COUNT * 3)
  const rot = new Float32Array(COUNT * 4)
  const size = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) {
    const bar = place(i, levels[i])
    pos.set(bar.p, i * 3)
    size.set(bar.s, i * 3)
    q.setFromEuler(e.set(...(bar.r ?? [0, 0, 0]), 'YXZ')).toArray(rot, i * 4)
  }
  return { pos, rot, size }
}

/** Repeatable random numbers, so the scene looks the same on every visit. */
export function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

// Hero: five years wound into a spiral, oldest day outside, newest at the centre.
const PITCH = 1.3
const STEP = 0.19
let angle = 0.6
const spiralAngles = Array.from({ length: COUNT }, () => {
  const radius = 10.2 - (PITCH * (angle - 0.6)) / (Math.PI * 2)
  const at = { angle, radius }
  angle += STEP / radius
  return at
})
export const SPIRAL_X = 5.6
const spiral = build((i, v) => {
  const { angle: a, radius } = spiralAngles[i]
  return {
    p: [SPIRAL_X + Math.cos(a) * radius, 0, Math.sin(a) * radius],
    r: [0, Math.PI / 2 - a, 0],
    s: [0.085, 0.3 + v ** 1.2 * 4.6, 0.95],
  }
})

// About: the same days as a skyline around the horizon.
const horizon = build((i, v) => {
  const a = (i / (COUNT - 1) - 0.5) * 2.75
  return { p: [Math.sin(a) * 25, 0, 3 - Math.cos(a) * 25], r: [0, -a, 0], s: [0.036, 0.4 + v * 7.4, 0.3] }
})

// Skills: a calm field, moved by waves in the shader.
const field = build((i, v) => {
  const col = i % 47
  const row = Math.floor(i / 47)
  return { p: [(col - 23) * 0.74, 0, (row - 13) * 0.86], s: [0.15, 0.12 + v * 0.75, 0.15] }
})

// Work: two walls that the camera flies between, from 2015 to 2020.
const corridor = build((i, v) => {
  const side = i % 2 ? 1 : -1
  return { p: [side * 7.6, 0, 14 - Math.floor(i / 2) * 0.155], s: [1.7, 0.5 + v * 6.4, 0.062] }
})

// The corridor ends here. The tower and the ring stand at this point, so the bars stream past the camera towards them.
const END = 66
export const FAR_Z = 15 - END - 13.5

// Experience: a tower of steps around one axis.
const tower = build((i, v) => {
  const a = i * 0.056
  const reach = 0.5 + v * 3.1
  const r = 1.15
  return { p: [5.4 + Math.cos(a) * r, i * 0.0172 - 2, FAR_Z + Math.sin(a) * r], r: [Math.PI / 2, Math.PI / 2 - a, 0], s: [0.3, reach, 0.05] }
})

// Contact: every day as a ray around one circle.
export const SUN_Y = 5
export const RING = 5.3
const sun = build((i, v) => {
  const a = Math.PI / 2 - (i / COUNT) * Math.PI * 2
  return { p: [Math.cos(a) * RING, SUN_Y + Math.sin(a) * RING, FAR_Z], r: [0, 0, a - Math.PI / 2], s: [0.018, 0.25 + v * 2.7, 0.24] }
})

export const layouts = [spiral, horizon, field, corridor, tower, sun]

// Opening moment: raw, unordered data.
const rnd = random(20)
export const cloud = build(() => {
  const a = rnd() * Math.PI * 2
  const radius = 3 + rnd() * 13
  const s = 0.05 + rnd() * 0.12
  return {
    p: [SPIRAL_X + Math.cos(a) * radius, rnd() * 9 + 0.3, Math.sin(a) * radius],
    r: [rnd() * 3, rnd() * 3, rnd() * 3],
    s: [s, s, s],
  }
})

type View = { eye: Vector3; look: Vector3 }
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** Camera for each scene. `t` is the progress through that scene's sections; phones get their own framing. */
export const views: ((t: number, portrait: boolean) => View)[] = [
  (t, portrait) =>
    portrait
      ? { eye: v(SPIRAL_X, 13 + t * 3, 30), look: v(SPIRAL_X, 5.4, 0) }
      : { eye: v(0.6, 6 + t * 3, 22.5), look: v(-1.5, 2.1, 0) },
  () => ({ eye: v(0, 2.6, 9), look: v(0, 6.6, -10) }),
  () => ({ eye: v(0, 8.2, 15.5), look: v(0, 0.2, -1) }),
  (t) => ({ eye: v(0, 3.1, 15 - t * END), look: v(0, 2.3, -6 - t * END) }),
  (t, portrait) =>
    portrait
      ? { eye: v(1.6, 1 + t * 15.5, FAR_Z + 17), look: v(2.6, 1.4 + t * 15.5, FAR_Z) }
      : { eye: v(0, 1 + t * 15.5, FAR_Z + 13.5), look: v(1.2, 1.4 + t * 15.5, FAR_Z) },
  (_, portrait) => ({ eye: v(0, SUN_Y, FAR_Z + (portrait ? 40 : 25)), look: v(0, SUN_Y, FAR_Z) }),
]

/** Per scene: overall light, floor reflection, wave strength. */
export const moods = [
  { light: 1, floor: 1, wave: 0 },
  { light: 0.36, floor: 0.5, wave: 0 },
  { light: 0.055, floor: 0.5, wave: 1 },
  { light: 0.6, floor: 1, wave: 0 },
  { light: 0.42, floor: 0, wave: 0 },
  { light: 1, floor: 0, wave: 0 },
]
