import { COUNT } from '../lib/prices'
import type { Layout } from './layouts'

const smooth = (t: number) => t * t * (3 - 2 * t)

/** How far each bar lags behind the others while the scene changes, so days move in order. */
const STAGGER = 0.55

/**
 * Writes the instance matrices, and the position of every bar's tip, for a point between two layouts.
 * Done by hand rather than through Matrix4, because it runs for every bar on every moving frame.
 */
export function blend(out: Float32Array, tips: Float32Array, a: Layout, b: Layout, t: number, arc: number) {
  for (let i = 0; i < COUNT; i++) {
    const own = smooth(Math.min(1, Math.max(0, t * (1 + STAGGER) - (i / COUNT) * STAGGER)))
    const inv = 1 - own
    const v = i * 3
    const r = i * 4

    const px = a.pos[v] * inv + b.pos[v] * own
    const py = a.pos[v + 1] * inv + b.pos[v + 1] * own + Math.sin(own * Math.PI) * arc
    const pz = a.pos[v + 2] * inv + b.pos[v + 2] * own
    const sx = a.size[v] * inv + b.size[v] * own
    const sy = a.size[v + 1] * inv + b.size[v + 1] * own
    const sz = a.size[v + 2] * inv + b.size[v + 2] * own

    // Shortest-path quaternion blend, normalised.
    const dot = a.rot[r] * b.rot[r] + a.rot[r + 1] * b.rot[r + 1] + a.rot[r + 2] * b.rot[r + 2] + a.rot[r + 3] * b.rot[r + 3]
    const k = dot < 0 ? -own : own
    let x = a.rot[r] * inv + b.rot[r] * k
    let y = a.rot[r + 1] * inv + b.rot[r + 1] * k
    let z = a.rot[r + 2] * inv + b.rot[r + 2] * k
    let w = a.rot[r + 3] * inv + b.rot[r + 3] * k
    const n = 1 / Math.hypot(x, y, z, w)
    x *= n
    y *= n
    z *= n
    w *= n

    const m = i * 16
    out[m] = (1 - 2 * (y * y + z * z)) * sx
    out[m + 1] = 2 * (x * y + w * z) * sx
    out[m + 2] = 2 * (x * z - w * y) * sx
    out[m + 4] = 2 * (x * y - w * z) * sy
    out[m + 5] = (1 - 2 * (x * x + z * z)) * sy
    out[m + 6] = 2 * (y * z + w * x) * sy
    out[m + 8] = 2 * (x * z + w * y) * sz
    out[m + 9] = 2 * (y * z - w * x) * sz
    out[m + 10] = (1 - 2 * (x * x + y * y)) * sz
    out[m + 12] = px
    out[m + 13] = py
    out[m + 14] = pz
    out[m + 15] = 1

    tips[v] = px + out[m + 4]
    tips[v + 1] = py + out[m + 5]
    tips[v + 2] = pz + out[m + 6]
  }
}
