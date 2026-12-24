// The 3D globe: map texture drawn from real country shapes, an atmosphere glow, stars, glowing clickable dots
// and travelling arcs from home. Auto-spins; drag to turn, scroll/pinch to zoom; picking a place flies to it.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoEquirectangular, geoPath, geoGraticule10 } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import { KIND_COLOR, type Place } from './places';

const R = 1;
const DEG = Math.PI / 180;

export function toVec(lat: number, lng: number, r = R) {
  const phi = (90 - lat) * DEG, theta = (lng + 180) * DEG;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  grd.addColorStop(0.32, 'rgba(255,255,255,0.35)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

async function mapTexture(maxAniso: number) {
  const world = (await import('world-atlas/countries-50m.json')).default as unknown as Topology<{ countries: GeometryCollection }>;
  const W = 4096, H = 2048;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  const path = geoPath(proj, g);
  // ocean
  const sea = g.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#071a3a'); sea.addColorStop(0.5, '#0a2550'); sea.addColorStop(1, '#071a3a');
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  // graticule
  g.beginPath(); path(geoGraticule10()); g.strokeStyle = 'rgba(120,170,255,0.10)'; g.lineWidth = 1.5; g.stroke();
  // land
  const land = feature(world, world.objects.countries);
  g.beginPath(); path(land); g.fillStyle = '#1d4f8f'; g.fill();
  // glowing edges: a wide faint stroke under a thin bright one (shadowBlur looks the same but freezes the page for seconds)
  const borders = new Path2D(), coast = new Path2D();
  geoPath(proj, borders as unknown as CanvasRenderingContext2D)(mesh(world, world.objects.countries, (a, b) => a !== b));
  geoPath(proj, coast as unknown as CanvasRenderingContext2D)(mesh(world, world.objects.countries, (a, b) => a === b));
  const glowLine = (p: Path2D, rgb: string, w: number, a: number) => {
    for (const [m, al] of [[6, 0.08], [3.2, 0.16], [1, a]] as const) { g.strokeStyle = `rgba(${rgb},${m === 1 ? al : al * a})`; g.lineWidth = w * m; g.stroke(p); }
  };
  g.lineJoin = 'round';
  glowLine(borders, '140,215,255', 1.6, 0.55);
  glowLine(coast, '170,230,255', 2.2, 0.95);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  return t;
}

const atmoVert = /* glsl */ `varying vec3 vN; varying vec3 vP;
void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }`;
const atmoFrag = /* glsl */ `varying vec3 vN; varying vec3 vP; uniform vec3 uColor;
void main(){ float f = pow(clamp(1.0 - abs(dot(normalize(-vP), vN)), 0.0, 1.0), 3.0); gl_FragColor = vec4(uColor, f * 1.1); }`;
const rimFrag = /* glsl */ `varying vec3 vN; varying vec3 vP; uniform vec3 uColor;
void main(){ float f = pow(1.0 - max(dot(normalize(-vP), vN), 0.0), 2.5); gl_FragColor = vec4(uColor * f * 0.55, 1.0); }`;

const arcVert = /* glsl */ `attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const arcFrag = /* glsl */ `varying float vT; uniform float uTime; uniform vec3 uColor; uniform float uSeed;
void main(){ float head = fract(uTime * 0.25 + uSeed); float d = head - vT; float trail = d >= 0.0 ? exp(-d * 9.0) : 0.0;
  float base = 0.18; gl_FragColor = vec4(uColor, base + trail * 0.9); }`;

export type GlobeApi = {
  setFilter: (fn: (p: Place) => boolean) => void;
  flyTo: (p: Place) => void;
  release: () => void;
  ready: Promise<void>;
};

export function createGlobe(host: HTMLElement, places: Place[], on: { hover: (p: Place | null, x: number, y: number) => void; pick: (p: Place) => void }): GlobeApi {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const home = places.find((p) => p.home) ?? places[0];
  camera.position.copy(toVec(home ? home.lat + 12 : 20, home ? home.lng : 0, 4.3));

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.6;
  controls.minDistance = 1.6; controls.maxDistance = 7;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.55;

  // stars
  const sv = new Float32Array(2400 * 3);
  for (let i = 0; i < 2400; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 30); sv.set([v.x, v.y, v.z], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sv, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xbfd8ff, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.8 })));

  const globe = new THREE.Group(); scene.add(globe);
  const earthMat = new THREE.MeshBasicMaterial({ color: 0x0a2550 });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), earthMat); globe.add(earth);
  // inner rim light on the globe's edge + outer atmosphere glow
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.001, 96, 64), new THREE.ShaderMaterial({
    vertexShader: atmoVert, fragmentShader: rimFrag, uniforms: { uColor: { value: new THREE.Color('#3aa8ff') } },
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 96, 64), new THREE.ShaderMaterial({
    vertexShader: atmoVert, fragmentShader: atmoFrag, uniforms: { uColor: { value: new THREE.Color('#2f9bff') } },
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));

  const ready = mapTexture(renderer.capabilities.getMaxAnisotropy()).then((t) => { earthMat.map = t; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; });

  // dots: glow sprite + pulsing ring, both facing out from the surface
  const glow = glowTexture();
  type Dot = { p: Place; sprite: THREE.Sprite; ring: THREE.Mesh; phase: number; on: boolean };
  const dots: Dot[] = places.map((p, i) => {
    const color = new THREE.Color(KIND_COLOR[p.kind]);
    const pos = toVec(p.lat, p.lng, R * 1.004);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    sprite.position.copy(pos); sprite.scale.setScalar(0.075); sprite.userData.i = i; globe.add(sprite);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 48), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(toVec(p.lat, p.lng, R * 1.002)); ring.lookAt(pos.clone().multiplyScalar(2)); globe.add(ring);
    return { p, sprite, ring, phase: i * 0.37, on: true };
  });

  // arcs from home to every other place
  const arcs: { mat: THREE.ShaderMaterial; line: THREE.Line; p: Place }[] = [];
  if (home) {
    const a = toVec(home.lat, home.lng);
    places.filter((p) => p !== home).forEach((p, i) => {
      const b = toVec(p.lat, p.lng);
      const ang = a.angleTo(b), lift = 1 + Math.min(0.45, ang * 0.22);
      const N = 96, pts: number[] = [], ts: number[] = [];
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const v = a.clone().lerp(b, t).normalize().multiplyScalar(R * (1 + (lift - 1) * Math.sin(Math.PI * t)));
        pts.push(v.x, v.y, v.z); ts.push(t);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
      const mat = new THREE.ShaderMaterial({ vertexShader: arcVert, fragmentShader: arcFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(KIND_COLOR[p.kind]) }, uSeed: { value: (i * 0.618) % 1 } } });
      const line = new THREE.Line(geo, mat); globe.add(line); arcs.push({ mat, line, p });
    });
  }

  // picking: a dot counts only if it's on the side facing us (not hidden behind the globe)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered: Dot | null = null, selected: Dot | null = null;
  const pickAt = (cx: number, cy: number): Dot | null => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hitEarth = ray.intersectObject(earth)[0]?.distance ?? Infinity;
    const live = dots.filter((d) => d.on);
    const hits = ray.intersectObjects(live.map((d) => d.sprite)).filter((h) => h.distance < hitEarth + 0.02);
    if (hits.length) return live.find((d) => d.sprite === hits[0].object) ?? null;
    // generous touch target: nearest visible dot within 22px
    let best: Dot | null = null, bd = 22;
    for (const d of live) {
      const w = d.sprite.getWorldPosition(new THREE.Vector3());
      if (w.clone().normalize().dot(camera.position.clone().normalize()) < 0.15) continue;
      const s = w.project(camera), sx = (s.x + 1) / 2 * r.width + r.left, sy = (1 - s.y) / 2 * r.height + r.top;
      const dd = Math.hypot(sx - cx, sy - cy); if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  };
  let down: { x: number; y: number } | null = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const d = pickAt(e.clientX, e.clientY);
    if (d !== hovered) { hovered = d; el.style.cursor = d ? 'pointer' : 'grab'; }
    on.hover(d?.p ?? null, e.clientX, e.clientY);
  });
  el.addEventListener('pointerleave', () => { hovered = null; on.hover(null, 0, 0); });
  el.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const d = pickAt(e.clientX, e.clientY); if (d) on.pick(d.p);
  });

  // camera flight
  let flight: { from: THREE.Vector3; to: THREE.Vector3; t: number } | null = null;
  let before = 0;   // how far out the visitor was before the first card opened
  const flyTo = (p: Place) => {
    if (!selected) before = camera.position.length();
    selected = dots.find((d) => d.p === p) ?? null;
    controls.autoRotate = false;
    const dist = Math.min(camera.position.length(), 2.7);
    flight = { from: camera.position.clone(), to: toVec(p.lat, p.lng, dist), t: 0 };
  };
  const release = () => {
    // glide back out, so the globe stops covering the hero reel beside it
    if (selected && camera.position.length() < before) flight = { from: camera.position.clone(), to: camera.position.clone().setLength(before), t: 0 };
    selected = null; controls.autoRotate = true;
  };
  controls.addEventListener('start', () => { flight = null; });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < 700 ? 52 : 40;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();

  // where the globe sits on screen (fraction of width/height): wide screens nudge it right so the title has room,
  // and slide it left while a card is open on the right; phones nudge it down below the title, and up while the card is open
  const shift = { x: 0, y: 0 };
  const shiftTarget = () => {
    const w = host.clientWidth;
    if (w >= 900) return { x: selected ? 0.17 : -0.11, y: 0 };
    if (w < 700) return { x: 0, y: selected ? 0.16 : -0.06 };
    return { x: selected ? 0.12 : 0, y: 0 };
  };
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 1.4);
      const e = flight.t < 0.5 ? 4 * flight.t ** 3 : 1 - (-2 * flight.t + 2) ** 3 / 2;
      const len = THREE.MathUtils.lerp(flight.from.length(), flight.to.length(), e);
      camera.position.copy(flight.from.clone().normalize().lerp(flight.to.clone().normalize(), e).normalize().multiplyScalar(len));
      if (flight.t >= 1) flight = null;
    }
    for (const d of dots) {
      const k = (t * 0.9 + d.phase) % 1;
      const big = d === selected || d === hovered ? 1.6 : 1;
      d.sprite.scale.setScalar((0.07 + Math.sin(t * 3 + d.phase * 6) * 0.008) * big * (d.on ? 1 : 0));
      d.ring.scale.setScalar((1 + k * 2.6) * (d.on ? 1 : 0));
      (d.ring.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.9;
    }
    for (const a of arcs) a.mat.uniforms.uTime.value = t;
    const st = shiftTarget(), k = 1 - Math.exp(-dt * 5);
    shift.x += (st.x - shift.x) * k; shift.y += (st.y - shift.y) * k;
    const w = host.clientWidth, h = host.clientHeight;
    camera.setViewOffset(w, h, w * shift.x, h * shift.y, w, h);
    controls.update(dt);
    renderer.render(scene, camera);
  });

  return {
    ready,
    flyTo,
    release,
    setFilter: (fn) => {
      for (const d of dots) d.on = fn(d.p);
      for (const a of arcs) a.line.visible = fn(a.p);
    },
  };
}
