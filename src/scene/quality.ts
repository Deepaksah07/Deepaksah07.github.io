/**
 * full  – animated scene
 * still – same scene, drawn once per section (reduced motion, software rendering, slow devices)
 * none  – a pre-rendered picture (no WebGL)
 *
 * `?quality=full|still|none` overrides the choice, which helps when testing.
 */
export type Quality = 'full' | 'still' | 'none'

/** Names of renderers that draw on the processor instead of a graphics card. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/i

function graphics(): 'card' | 'processor' | 'missing' {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return 'missing'
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return SOFTWARE.test(name) ? 'processor' : 'card'
  } catch {
    return 'missing'
  }
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function forcedQuality(): Quality | null {
  const value = new URLSearchParams(location.search).get('quality')
  return value === 'full' || value === 'still' || value === 'none' ? value : null
}

export function pickQuality(): Quality {
  const forced = forcedQuality()
  if (forced) return forced
  const kind = graphics()
  if (kind === 'missing') return 'none'
  return kind === 'processor' || reducedMotion() ? 'still' : 'full'
}
