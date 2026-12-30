/** Colour from low (cool) to high (warm) prices. */
const palette = /* glsl */ `
  uniform vec3 uCool, uIce, uWarm; uniform vec2 uView;
  vec3 tint(float t) {
    t = clamp(t, 0., 1.);
    return t < .5 ? mix(uCool, uIce, t * 2.) : mix(uIce, uWarm, t * 2. - 1.);
  }
`

/** The backdrop. Bars fade into it with distance, so nothing ends in a hard edge. */
const scenery = /* glsl */ `
  uniform vec3 uFog; uniform float uHeat, uGlow, uRing, uRadius; uniform vec2 uCentre;
  vec3 backdrop() {
    vec2 uv = gl_FragCoord.xy / uView;
    vec2 d = (uv - uCentre) * vec2(uView.x / uView.y, 1.);
    float r = dot(d, d);
    vec3 dusk = mix(uCool, vec3(.34, .23, .26), uHeat);
    vec3 lamp = mix(uCool, mix(uWarm, vec3(1.), .1), uHeat);
    // The ring glows like an eclipse: a bright edge that fades quickly inwards and slowly outwards.
    float edge = length(d) / uRadius - 1.;
    float rim = exp(-abs(edge) * (edge < 0. ? 15. : 5.5));
    vec3 c = uFog + uGlow * mix(dusk * .045 * exp(-r * 2.1) + lamp * .03 * exp(-r * 9.), dusk * .02 * exp(-r * 1.6) + mix(lamp, vec3(1., .66, .34), rim) * .14 * rim, uRing);
    return c * (1. - .2 * smoothstep(.4, 1.1, length((uv - .5) * vec2(1.1, 1.))));
  }
`

/** Studio lighting written by hand: two softboxes, a rim strip and a horizon, seen as reflections. */
const studio = /* glsl */ `
  vec3 studio(vec3 d) {
    vec3 c = mix(vec3(.002,.004,.008), vec3(.02,.03,.05), smoothstep(-.2, 1., d.y));
    c += tint(.72) * 2.6 * smoothstep(.8, .98, dot(d, normalize(vec3(.7, .5, .5))));
    c += tint(.2) * 2.2 * smoothstep(.84, .985, dot(d, normalize(vec3(-.8, .22, -.4))));
    c += tint(.45) * 1.2 * smoothstep(.9, .995, dot(d, normalize(vec3(-.35, .3, .9))));
    c += tint(.3 + uHeat * .5) * .1 * exp(-abs(d.y) * 8.);
    return c;
  }
`

export const barVertex = /* glsl */ `
  attribute float aLevel; attribute float aId;
  uniform float uTime, uHover, uLift, uWave, uMirror; uniform vec2 uFloor;
  varying vec3 vN, vW; varying float vH, vLevel, vGlow;
  void main() {
    vec3 p = position;
    vec3 o = (instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
    float d = distance(o.xz, uFloor);
    float near = exp(-d * d * .3) * uLift;
    float hover = step(abs(aId - uHover), .5);
    float wave = uWave * (.5 + .5 * sin(o.x * .5 + uTime * .8) * cos(o.z * .55 - uTime * .6));
    p.y *= 1. + near * .3 + hover * .4 + wave * 2.6;
    vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.);
    vec3 n = normalize(mat3(instanceMatrix) * normal);
    if (uMirror > .5) { w.y = -w.y; n.y = -n.y; }
    vN = n; vW = w.xyz; vH = position.y; vLevel = aLevel; vGlow = near * .5 + hover * 1.8 + wave * .3;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

export const barFragment = /* glsl */ `
  uniform float uLight, uMirror, uFade;
  varying vec3 vN, vW; varying float vH, vLevel, vGlow;
  ${palette}
  ${scenery}
  ${studio}
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
    float fresnel = pow(1. - max(dot(N, V), 0.), 4.);
    vec3 heat = tint(vLevel);
    float strength = .1 + 1.1 * pow(vLevel, 1.3);
    // Satin metal in the tone of the room: a little darker towards the floor, shaped by what it reflects.
    // Where the light is low, behind text, the shapes get flatter as well.
    vec3 back = backdrop();
    float relief = .22 + .78 * min(uLight, 1.);
    vec3 body = back * (1. - .38 * relief * (1. - smoothstep(0., .8, vH))) * (1. + .3 * relief * dot(N, normalize(vec3(.5, .8, .35))));
    vec3 c = studio(reflect(-V, N)) * (.07 + .93 * fresnel) * (.15 + .85 * vH);
    // The price glows at the tip and runs down the bar.
    c += heat * strength * (pow(vH, 30.) * .8 + pow(vH, 4.) * .2);
    c += heat * vGlow * (.06 + .94 * vH * vH);
    c = body + 1. - exp(-c * uLight * 1.7);
    float near = exp(-pow(distance(cameraPosition, vW) * .0245, 2.4));
    if (uMirror > .5) near *= uFade * .5 * exp(vW.y * .55);
    gl_FragColor = vec4(mix(back, c, near), 1.);
    #include <colorspace_fragment>
  }
`

export const skyVertex = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 1., 1.); }
`

export const skyFragment = /* glsl */ `
  uniform float uTime;
  ${palette}
  ${scenery}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    gl_FragColor = vec4(backdrop(), 1.);
    #include <colorspace_fragment>
    // One step of noise hides banding in the dark gradient.
    gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 255.;
  }
`

/** Soft light around every tip. Cheaper than a bloom pass and it works on phones. */
export const haloVertex = /* glsl */ `
  attribute float aLevel; uniform float uLight; varying vec4 vC;
  ${palette}
  void main() {
    vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.);
    float near = exp(-pow(length(mv.xyz) * .0245, 2.4));
    vC = vec4(tint(aLevel), .085 * pow(aLevel, 1.6) * uLight * near * smoothstep(1., 5., -mv.z));
    gl_PointSize = uView.y * 1.9 / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

export const haloFragment = /* glsl */ `
  varying vec4 vC;
  void main() {
    float d = max(0., 1. - length(gl_PointCoord - .5) * 2.);
    gl_FragColor = vec4(vC.rgb, vC.a * d * d * d);
    #include <colorspace_fragment>
  }
`

export const dustVertex = /* glsl */ `
  attribute float aSeed; uniform float uTime; uniform vec2 uView; varying float vA;
  void main() {
    vec3 box = vec3(34., 15., 34.);
    vec3 drift = vec3(sin(uTime * .05 + aSeed * 40.) * 1.5, uTime * (.05 + aSeed * .12), cos(uTime * .04 + aSeed * 70.));
    vec3 p = mod(position + drift - cameraPosition + box * .5, box) - box * .5 + cameraPosition;
    vec4 mv = viewMatrix * vec4(p, 1.);
    vA = smoothstep(17., 6., -mv.z) * smoothstep(.6, 2.5, -mv.z) * (.55 + .45 * sin(uTime * .8 + aSeed * 90.));
    gl_PointSize = uView.y * .05 * (.5 + aSeed) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

export const dustFragment = /* glsl */ `
  uniform vec3 uIce, uWarm; uniform float uHeat; varying float vA;
  void main() {
    float d = length(gl_PointCoord - .5);
    gl_FragColor = vec4(mix(uIce, uWarm, uHeat), smoothstep(.5, .05, d) * vA * .45);
    #include <colorspace_fragment>
  }
`
