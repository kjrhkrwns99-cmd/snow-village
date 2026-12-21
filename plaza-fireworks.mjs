// Distances are in village units. Each cue gives the time of the burst (after
// the ascent), its offset from the plaza anchor, the radius and the palette.
import {DAILY_SHOW_SECONDS, SHOW_MS} from './new-year-world-show.mjs?v=festival1218';

const GOLD = [1, .63, .19], ICE = [.23, .77, 1], ROSE = [1, .23, .52];
const LILAC = [.65, .4, 1], MINT = [.23, 1, .72], PEARL = [1, .9, .69];
const PAIRS = [[GOLD, PEARL], [ICE, PEARL], [ROSE, GOLD], [LILAC, ICE], [MINT, GOLD]];
const RISE = 1.18;
const FADE = 3.6;

const opening = [
  [RISE, -26,  1,  5, 23, 0],
  [1.50,  13, -8,  7, 20, 1],
  [1.96, -52, -15, 4, 19, 2],
  [2.29,  36, -17, 0, 17, 3],
  [4.20, -10,  7, -10, 27, 0],
  [4.66, -41, -7,  5, 16, 1],
  [5.90,  13, -4,  8, 19, 2],
  [6.23, -28, -7,  1, 21, 4],
  [7.38,  -6,  7, -7, 23, 3],
  [8.36, -51, -15, 6, 17, 0],
  [8.65,  37, -19, 0, 16, 4],
  [9.12, -28,  0,  7, 23, 1],
  [9.49,  15, -8,  1, 21, 0],
  [10.6,  -9,  7, -9, 24, 2],
];
const finale = [
  [-5.55, -49, -13,  2, 21, 3],
  [-5.28,  33, -16,  5, 20, 2],
  [-4.42, -24,   0,  7, 22, 0],
  [-4.18,  12,  -5,  6, 21, 1],
  [-3.16,  -9,   7,-10, 30, 0],
];

function score(duration) {
  const cues = [...opening];
  // Alternate sweeping volleys and pairs through the longer midnight show.
  for (let i = 0, at = 12.1; at < duration - 7; i++, at += 5.75) {
    const side = i % 2 ? -1 : 1;
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * side;
      cues.push([at + j * .54, -7 + x * 23, j === 1 ? 7 : -11, j === 1 ? -8 : 4, 18 + j * 2, (i + j) % 5]);
    }
    cues.push([at + 2.7, -7 - side * 20, -2, 6, 22, (i + 3) % 5],
              [at + 2.93, -7 + side * 20, -6, 4, 21, (i + 1) % 5],
              [at + 4.12, -7, 8, -6, 26, i % 3]);
  }
  for (const [offset, ...cue] of finale) cues.push([duration + offset, ...cue]);
  return cues;
}
const daily = score(DAILY_SHOW_SECONDS);
const midnight = score(SHOW_MS / 1000);

// A single shared cloud. Each ray has a luminous head and a string of embers.
// The vertices live on the GPU, so joining a show midway only needs its clock.
function sparkCloud(T, lowPower) {
  const rays = lowPower ? 148 : 212;
  const samples = lowPower ? 40 : 52;
  const directions = [], sparks = [];
  function point(x, y, z, trail, seed, layer) {
    directions.push(x, y, z);
    sparks.push(trail, seed, layer);
  }
  // Reserved vertices for the launch trail and the bloom at ignition.
  for (let k = 0; k <= samples; k++) point(0, 0, 0, k / samples, 0, -1);
  point(0, 0, 0, 0, 0, -2);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < rays; i++) {
    const seed = (i * .754877666 + .37) % 1;
    const y = (i + .5) * 2 / rays - 1;
    const r = Math.sqrt(1 - y * y), angle = i * goldenAngle;
    const x = r * Math.cos(angle), z = r * Math.sin(angle);
    const inner = i % 5 === 0;
    for (let k = 0; k <= samples; k++) {
      point(x, y, z, k / samples, seed, inner ? 1 : 0);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(directions, 3));
  geometry.setAttribute('aSpark', new T.Float32BufferAttribute(sparks, 3));
  return geometry;
}

const vertexShader = `
  attribute vec3 aSpark;
  uniform vec3 uColor, uHeart;
  uniform float uAge, uRadius, uTurn, uPixels, uCalm, uFade, uWillow;
  varying vec3 tint;
  varying float light, flare;
  void main() {
    float trail = aSpark.x, seed = aSpark.y, layer = aSpark.z;
    float head = 1.0 - step(.001, trail);
    vec3 p = vec3(0.);
    float size;
    gl_Position = vec4(2.,2.,2.,1.);
    gl_PointSize = 1.;
    flare = 0.;
    if (layer == -1.) {
      // Ascent with a tapering trail of loose, warm sparks.
      float t = (uAge - trail * .43) / ${RISE.toFixed(2)};
      if (t < -1. || t > 0.) return;
      p.y = -82. * pow(-t, 1.48);
      p.x = 2.5 * t + trail * .42 * sin(138. * trail);
      tint = vec3(1., .64, .24);
      light = (1. - trail) * (.74 + head) * smoothstep(-1., -.86, t);
      size = mix(.62, 1.38, 1. - trail) + 1.7 * head;
      flare = head;
    } else if (layer == -2.) {
      if (uAge < 0. || uAge > .7) return;
      tint = mix(uColor, vec3(1.), .35);
      light = (1. - smoothstep(0., .7, uAge)) * (1. - .77 * uCalm);
      size = 13. + uAge * 26.;
    } else {
      float age = uAge - .22 * layer;
      if (age < 0. || (uCalm > .5 && seed < .36)) return;
      float life = 1.72 + seed * 1.55 - .42 * layer;
      float t = age - min(age, .92 + .31 * seed + .26 * uWillow) * trail;
      if (age > life + .29) return;
      float distanceOut = 1. - exp(-(2.75 - .57 * uWillow) * t);
      float radius = uRadius * mix(.84, 1.07, seed) * mix(1., .49, layer);
      p = position * (distanceOut * radius);
      float c = cos(uTurn), s = sin(uTurn);
      p.xz = mat2(c, s, -s, c) * p.xz;
      p.y += t * (2.7 - (2.85 + 1.28 * uWillow) * t);
      p.x += .54 * t * t;
      float fade = 1. - smoothstep(.58 * life, life + .29, age);
      float dust = .5 + .5 * sin(91. * seed + 132. * trail + 11. * age);
      float glitter = mix(1., .13 + 1.31 * dust, smoothstep(.48, 1.46, age) * (1. - uCalm));
      float gain = smoothstep(.0, .36, t) * fade * glitter;
      // As the shell slows, break the glowing strands into falling pinpoints.
      float stroke = pow(1. - trail, .87) * (1. - smoothstep(.80, 1.89 + .51 * uWillow, age));
      light = gain * (.56 + .47 * seed) * mix(stroke, 1.56, head);
      if (light < .016) return;
      size = mix(.88, 1.14, seed) + head * (.88 + seed);
      tint = mix(uColor, uHeart, layer);
      tint = mix(tint, vec3(1., .66, .25), .56 * smoothstep(1.3, 2.9, t));
      flare = head * (.48 + .52 * seed);
    }
    vec4 view = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(uPixels * size / max(1., -view.z), 2., 180.);
    light *= uFade;
  }
`;

const fragmentShader = `
  varying vec3 tint;
  varying float light, flare;
  void main() {
    vec2 p = abs(gl_PointCoord * 2. - 1.);
    float rr = dot(p, p);
    if (rr > 1.) discard;
    float core = exp(-rr * mix(13., 36., flare));
    float halo = exp(-rr * 4.) * .24;
    float star = flare * exp(-min(p.x, p.y) * 29. - rr * 3.) * .5;
    vec3 color = tint * (core + halo + star) + vec3(1., .94, .78) * (.35 * core * flare);
    gl_FragColor = vec4(color * light, 1.);
  }
`;

export function createPlazaFireworks(T, scene, renderer, camera, anchor, {lowPower = false} = {}) {
  const size = new T.Vector2();
  const shells = [];
  let geometry;
  function makeShell() {
    geometry ??= sparkCloud(T, lowPower);
    const material = new T.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, depthTest: true, depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        uColor: {value: new T.Vector3()}, uHeart: {value: new T.Vector3()},
        uAge: {value: 0}, uRadius: {value: 0}, uTurn: {value: 0},
        uPixels: {value: 0}, uCalm: {value: 0}, uFade: {value: 1}, uWillow: {value: 0}
      }
    });
    const shell = new T.Points(geometry, material);
    shell.name = 'plaza-firework';
    shell.frustumCulled = false;
    shell.renderOrder = 13;
    scene.add(shell);
    shells.push(shell);
    return shell;
  }
  function hide(from = 0) {
    for (let i = from; i < shells.length; i++) shells[i].visible = false;
  }
  function draw(seconds, isNewYear, reduced) {
    const cues = isNewYear ? midnight : daily;
    const duration = isNewYear ? SHOW_MS / 1000 : DAILY_SHOW_SECONDS;
    renderer.getDrawingBufferSize(size);
    const pixels = size.y * .5 * camera.projectionMatrix.elements[5];
    let count = 0;
    for (const [at, x, y, z, radius, palette] of cues) {
      const age = seconds - at;
      if (age < -RISE || age >= FADE) continue;
      const shell = shells[count] || makeShell();
      count++;
      shell.visible = true;
      shell.position.set(anchor[0] + x, anchor[1] + y, anchor[2] + z);
      const u = shell.material.uniforms;
      u.uColor.value.fromArray(PAIRS[palette][0]);
      u.uHeart.value.fromArray(PAIRS[palette][1]);
      u.uAge.value = age;
      u.uRadius.value = radius;
      u.uWillow.value = palette === 0 ? 1 : 0;
      u.uTurn.value = at * 1.84;
      u.uPixels.value = pixels;
      u.uCalm.value = reduced ? 1 : 0;
      u.uFade.value = Math.min(1, (duration - seconds) * 1.6) * (reduced ? .67 : 1);
    }
    hide(count);
  }
  return {draw, hide};
}
