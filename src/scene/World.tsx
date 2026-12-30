import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, FrontSide,
  InstancedBufferAttribute, InstancedMesh, PerspectiveCamera, Plane, Raycaster, ShaderMaterial, Sphere, Vector2, Vector3,
} from 'three'
import { COUNT, levels } from '../lib/prices'
import { hoverStore, stage } from '../lib/stage'
import { blend } from './blend'
import { cloud, layouts, moods, random, RING, SPIRAL_X, SUN_Y, views } from './layouts'
import {
  barFragment, barVertex, dustFragment, dustVertex, haloFragment, haloVertex, skyFragment, skyVertex,
} from './shaders'

const FOV = 36
const LAST = layouts.length - 1
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const approach = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

function createWorld() {
  const shared = {
    uCool: { value: new Color('#5088de') },
    uIce: { value: new Color('#a4c8f5') },
    uWarm: { value: new Color('#ffb676') },
    uFog: { value: new Color('#2a3442') },
    uHeat: { value: 0 },
    uTime: { value: 0 },
    uHover: { value: -1 },
    uLift: { value: 0 },
    uWave: { value: 0 },
    uFloor: { value: new Vector2(99, 99) },
    uLight: { value: 0 },
    uFade: { value: 1 },
    uGlow: { value: 0 },
    uRing: { value: 0 },
    uRadius: { value: 0.33 },
    uView: { value: new Vector2(1, 1) },
    uCentre: { value: new Vector2(0.5, 0.5) },
  }

  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  box.setAttribute('aLevel', new InstancedBufferAttribute(new Float32Array(levels), 1))
  box.setAttribute('aId', new InstancedBufferAttribute(Float32Array.from({ length: COUNT }, (_, i) => i), 1))

  const material = (mirror: boolean) =>
    new ShaderMaterial({
      vertexShader: barVertex,
      fragmentShader: barFragment,
      uniforms: { ...shared, uMirror: { value: mirror ? 1 : 0 } },
      side: mirror ? BackSide : FrontSide,
    })
  const bars = new InstancedMesh(box, material(false), COUNT)
  bars.instanceMatrix.setUsage(DynamicDrawUsage)
  const mirror = new InstancedMesh(box, material(true), COUNT)
  mirror.instanceMatrix = bars.instanceMatrix
  for (const mesh of [bars, mirror]) {
    mesh.frustumCulled = false
    mesh.boundingSphere = new Sphere(new Vector3(), 500)
  }

  const sky = new ShaderMaterial({
    vertexShader: skyVertex, fragmentShader: skyFragment, uniforms: shared, depthTest: false, depthWrite: false,
  })
  const light = (vertexShader: string, fragmentShader: string) =>
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending })

  const halo = new BufferGeometry()
  halo.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 3), 3).setUsage(DynamicDrawUsage))
  halo.setAttribute('aLevel', new BufferAttribute(new Float32Array(levels), 1))
  const haloMaterial = light(haloVertex, haloFragment)

  const DUST = 420
  const rnd = random(7)
  const dust = new BufferGeometry()
  dust.setAttribute('position', new BufferAttribute(Float32Array.from({ length: DUST * 3 }, () => (rnd() - 0.5) * 34), 3))
  dust.setAttribute('aSeed', new BufferAttribute(Float32Array.from({ length: DUST }, rnd), 1))
  const dustMaterial = light(dustVertex, dustFragment)

  return { shared, box, bars, mirror, sky, halo, haloMaterial, dust, dustMaterial }
}

/** The one 3D scene behind the whole page. `still` draws finished frames without any movement. */
export function World({ still, onReady, onSlow }: { still: boolean; onReady: () => void; onSlow: () => void }) {
  const world = useMemo(createWorld, [])
  const { size, setDpr, viewport, gl } = useThree()
  const run = useRef({
    p: stage.p, intro: still ? 1 : 0, drawn: '', px: 0, py: 0, spin: 0, frames: 0, pace: 16, gaps: 0, dpr: viewport.dpr, ready: false,
    eye: new Vector3(), look: new Vector3(), focus: new Vector3(), ray: new Raycaster(), ndc: new Vector2(),
    floor: new Plane(new Vector3(0, 1, 0), 0), hit: new Vector3(),
  })

  useEffect(
    () => () => {
      world.box.dispose()
      world.halo.dispose()
      world.dust.dispose()
      const { bars, mirror, sky, haloMaterial, dustMaterial } = world
      for (const m of [bars.material, mirror.material, sky, haloMaterial, dustMaterial]) (m as ShaderMaterial).dispose()
    },
    [world],
  )

  useFrame((state, delta) => {
    const r = run.current
    const { shared, bars, mirror, halo } = world
    const camera = state.camera as PerspectiveCamera
    if (stage.paused && r.ready && !still) return
    const dt = Math.min(delta, 0.1)
    const portrait = size.width < size.height

    // Where are we between scenes?
    r.p = still ? Math.round(stage.p) : lerp(r.p, stage.p, approach(6, dt))
    if (Math.abs(r.p - stage.p) < 0.0004) r.p = stage.p
    // The opening keeps to real time, so it does not crawl where frames are rare.
    if (r.intro < 1) r.intro = Math.min(1, r.intro + Math.min(delta, 0.4) / 2.9)
    const k = Math.min(LAST - 1, Math.floor(r.p))
    const t = Math.min(1, r.p - k)

    // Bars: rewrite the matrices only while something moves.
    const key = r.intro < 1 ? `i${r.intro}` : `${k}:${t.toFixed(4)}`
    if (key !== r.drawn) {
      const out = bars.instanceMatrix.array as Float32Array
      const tips = halo.attributes.position
      if (r.intro < 1) blend(out, tips.array as Float32Array, cloud, layouts[0], ease(r.intro), 0)
      else blend(out, tips.array as Float32Array, layouts[k], layouts[k + 1], t, 1.6)
      bars.instanceMatrix.needsUpdate = true
      tips.needsUpdate = true
      r.drawn = key
    }

    // Light and colour travel from cool to warm down the page.
    const e = ease(t)
    const mood = (name: 'light' | 'floor' | 'wave') => lerp(moods[k][name], moods[k + 1][name], e)
    shared.uTime.value += still ? 0 : dt
    shared.uHeat.value = r.p / LAST
    // On a phone the text sits on top of the scene, so the middle sections get less light.
    const dim = portrait ? 1 - 0.66 * Math.min(1, r.p, LAST - r.p) : 1
    shared.uLight.value = dim * mood('light') * (0.25 + 0.75 * ease(Math.min(1, r.intro * 1.6)))
    shared.uFade.value = mood('floor')
    shared.uWave.value = mood('wave')
    mirror.visible = shared.uFade.value > 0.02

    // Camera: blend between the two views, then add the pointer and a slow turn.
    r.px = lerp(r.px, still ? 0 : stage.pointer.x, approach(3, dt))
    r.py = lerp(r.py, still ? 0 : stage.pointer.y, approach(3, dt))
    const a = views[k](still ? 0.35 : stage.local[k], portrait)
    const b = views[k + 1](still ? 0.35 : stage.local[k + 1], portrait)
    r.eye.lerpVectors(a.eye, b.eye, e)
    r.look.lerpVectors(a.look, b.look, e)
    if (!still) r.spin += dt * 0.03
    if (r.p < 1) {
      // Turning camera and target together around the spiral's axis looks like the spiral itself turning.
      const turn = ((r.spin % (Math.PI * 2)) - (1 - ease(r.intro)) * 1.5 + r.px * 0.12) * (1 - e)
      const cos = Math.cos(turn)
      const sin = Math.sin(turn)
      for (const point of [r.eye, r.look]) {
        const x = point.x - SPIRAL_X * (1 - e)
        const z = point.z
        point.x = SPIRAL_X * (1 - e) + x * cos + z * sin
        point.z = z * cos - x * sin
      }
    }
    camera.position.copy(r.eye)
    camera.fov = portrait ? FOV + 6 : FOV
    camera.up.set(0, 1, 0)
    camera.lookAt(r.look)
    camera.translateX(r.px * 0.5)
    camera.translateY(-r.py * 0.3)
    camera.lookAt(r.look)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    // Glow sits behind whatever the camera is looking at.
    r.focus.set(k === 0 ? SPIRAL_X * (1 - e) : r.look.x, k === LAST - 1 ? lerp(r.look.y, SUN_Y, e) : r.look.y, r.look.z).project(camera)
    shared.uCentre.value.set(lerp(0.5, r.focus.x * 0.5 + 0.5, 0.7), lerp(0.55, r.focus.y * 0.5 + 0.5, 0.7))
    shared.uGlow.value = 0.35 + shared.uLight.value * 0.65
    shared.uRing.value = k === LAST - 1 ? e : 0
    // Radius of the ring as a share of the screen height, so the glow follows it on any screen.
    shared.uRadius.value = RING / (2 * r.eye.distanceTo(r.look) * Math.tan((camera.fov * Math.PI) / 360))
    gl.getDrawingBufferSize(shared.uView.value)

    // Pointer: bars rise near it, and the bar under it tells its date.
    const live = !still && r.p < 0.4 && r.intro > 0.75 && stage.pointer.inside
    shared.uLift.value = lerp(shared.uLift.value, live ? 1 : 0, approach(4, dt))
    if (live) {
      r.ndc.set(stage.pointer.x, -stage.pointer.y)
      r.ray.setFromCamera(r.ndc, camera)
      if (r.ray.ray.intersectPlane(r.floor, r.hit)) {
        shared.uFloor.value.x = lerp(shared.uFloor.value.x, r.hit.x, approach(9, dt))
        shared.uFloor.value.y = lerp(shared.uFloor.value.y, r.hit.z, approach(9, dt))
      }
      if (r.frames % 3 === 0) {
        const found = r.ray.intersectObject(bars, false)[0]?.instanceId
        hoverStore.set(found === undefined ? null : { index: found, x: stage.pointer.x, y: stage.pointer.y })
      }
    } else if (hoverStore.get()) hoverStore.set(null)
    shared.uHover.value = stage.hover

    // Drop resolution, then movement, on devices that cannot keep up. The first frames include loading, and a long
    // gap usually means the tab was in the background, so neither counts unless the gaps keep coming.
    r.frames++
    if (!still && r.frames > 8) {
      if (delta > 0.25) {
        if (++r.gaps > 15) onSlow()
      } else {
        r.gaps = 0
        r.pace = lerp(r.pace, delta * 1000, 0.04)
        if (r.pace > 26 && r.frames % 45 === 0) {
          if (r.dpr > 1) {
            setDpr((r.dpr = Math.max(1, r.dpr - 0.25)))
            r.pace = 20
          } else if (r.pace > 55) onSlow()
        }
      }
    }
    if (!r.ready) {
      r.ready = true
      onReady()
    }
  })

  return (
    <>
      <mesh frustumCulled={false} renderOrder={-1} material={world.sky}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <primitive object={world.bars} />
      <primitive object={world.mirror} />
      <points frustumCulled={false} geometry={world.halo} material={world.haloMaterial} />
      {!still && <points frustumCulled={false} geometry={world.dust} material={world.dustMaterial} />}
    </>
  )
}
