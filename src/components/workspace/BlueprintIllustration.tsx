import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Edges, Line } from '@react-three/drei';
import * as THREE from 'three';
import { Annotation } from './ParcelIllustration';
import { blueprintSample, sampleAreas, formatArea, type BlueprintScene } from '@/lib/blueprint-sample';
import { sceneColors, architecturalMaterial } from './scene-materials';

/**
 * Browser-only architectural model of the prepared sample, traced from the supplied A-101 sheets.
 * Plan x runs drawing-left → right (-5…5 m); plan depth d runs from the rear wall (drawing top) toward the street.
 * Dimensions come from blueprint-sample.json and the sheet grid (4.000 / 2.000 / 4.000), never from parcel 725.
 */
type Opening = { at: number; w: number; kind: 'door' | 'window' | 'open'; sill?: number; head?: number };
type WallSpec = { a: [number, number]; b: [number, number]; ext?: boolean; open?: Opening[]; tag?: 'strip' };
type Room = { name: string; x: number; d: number };

const EXT = .25, INT = .12, SLAB = .25;
const win = (at: number, w = 1.6): Opening => ({ at, w, kind: 'window', sill: .9, head: 2.3 });
const door = (at: number, w = .9): Opening => ({ at, w, kind: 'door', head: 2.2 });
const gap = (at: number, w: number): Opening => ({ at, w, kind: 'open', head: 2.6 });
// Stair core (both revisions): x 1.2…5, d 5.2…8.4 — U-shaped, two flights.
const STAIR = { x1: 1.2, x2: 4.88, d1: 5.2, d2: 8.4 };

function groundWalls(depth: number, withStrip: boolean): WallSpec[] {
  const w: WallSpec[] = [
    { a: [-5, 0], b: [5, 0], ext: true, open: [win(-3), win(3, 1.2)] },
    { a: [-5, 0], b: [-5, depth], ext: true, open: [win(2.5, 1.8), win(7.5, 1.8), win(12, 1.6)] },
    { a: [5, 0], b: [5, depth], ext: true, open: [win(2.5, 1.4), win(12, 1.6)] },
    { a: [-5, 5.003], b: [-1, 5.003] }, { a: [1, 5.003], b: [5, 5.003], open: [] },
    { a: [-5, 10.005], b: [-1, 10.005] }, { a: [1, 10.005], b: [5, 10.005] },
    { a: [-1, 0], b: [-1, 14.007], open: [door(4.1), gap(7.5, 1.6), door(12.6)] },
    { a: [1, 0], b: [1, 14.007], open: [door(4.3), gap(6.8, 2.6), door(9.3, .75), door(12.6)] },
    { a: [1, 8.6], b: [3, 8.6] }, { a: [3, 8.6], b: [3, 10.005] }, // guest WC
  ];
  if (withStrip) {
    // REV A: the 2.001 m vestibule/reception strip in front of majlis and reception.
    w.push({ a: [-5, 14.007], b: [-1, 14.007], open: [win(-3, 1.8)] }, { a: [1, 14.007], b: [5, 14.007], open: [win(3, 1.8)] });
    w.push({ a: [-5, 14.007], b: [-5, 16.008], ext: true, tag: 'strip' }, { a: [5, 14.007], b: [5, 16.008], ext: true, tag: 'strip' });
    w.push({ a: [-5, 16.008], b: [5, 16.008], ext: true, tag: 'strip', open: [win(-3, 2.2), { at: 0, w: 1.5, kind: 'door', head: 2.4 }, win(3, 2.2)] });
  } else {
    w.push({ a: [-5, 14.007], b: [5, 14.007], ext: true, open: [win(-3, 1.8), { at: 0, w: 1.5, kind: 'door', head: 2.4 }, win(3, 1.8)] });
  }
  return w;
}
function upperWalls(level: 1 | 2): WallSpec[] {
  const common: WallSpec[] = [
    { a: [-5, 0], b: [5, 0], ext: true, open: [win(-3), win(0, .6), win(3)] },
    { a: [-5, 0], b: [-5, 10.005], ext: true, open: [win(2.5, 1.2), win(7.5, 1.8)] },
    { a: [5, 0], b: [5, 10.005], ext: true, open: [win(2.5, 1.2), win(9.2, .6)] },
    { a: [-5, 10.005], b: [5, 10.005], ext: true, open: [win(-3, 1.8), win(0, 1.2), win(3, 1.8)] },
    { a: [-5, 5.003], b: [-1, 5.003], open: level === 1 ? [gap(-3, 2.4)] : [door(-1.6)] }, { a: [1, 5.003], b: [5, 5.003], open: [door(1.6)] },
    { a: [-1, 0], b: [-1, 5.003], open: [door(4.3)] }, { a: [1, 0], b: [1, 5.003], open: [door(4.3)] },
    { a: [-1, 3], b: [1, 3], open: [door(0, .7)] }, // bath
    { a: [1, 5.003], b: [1, 8.4], open: [gap(6.8, 2.6)] },
  ];
  return level === 1
    ? [...common, { a: [-5, 7.3], b: [1, 7.3], open: [door(.3)] }, { a: [-1, 7.3], b: [-1, 10.005], open: [] }, { a: [1, 8.4], b: [5, 8.4], open: [door(2)] }, { a: [3, 8.4], b: [3, 10.005], open: [door(9.3, .7)] }, { a: [1, 7.3], b: [1, 10.005], open: [door(8.8, .8)] }]
    : [...common, { a: [-5, 7.6], b: [-.3, 7.6], open: [door(-.9)] }, { a: [.3, 7.6], b: [1, 7.6] }, { a: [1, 8.4], b: [5, 8.4], open: [door(1.6)] }, { a: [1, 8.4], b: [1, 10.005] }, { a: [.3, 7.6], b: [.3, 10.005] }, { a: [-.3, 7.6], b: [-.3, 10.005] }];
}
const groundRooms: Room[] = [
  { name: 'المعيشة', x: -3, d: 2.5 }, { name: 'المطبخ', x: 3, d: 2.5 }, { name: 'الطعام', x: -3, d: 7.5 }, { name: 'الدرج', x: 3, d: 6.8 },
  { name: 'المجلس', x: -3, d: 12 }, { name: 'الاستقبال', x: 3, d: 12 },
];
const upperRooms: Record<1 | 2, Room[]> = {
  1: [{ name: 'نوم 2', x: -3, d: 2.5 }, { name: 'نوم 3', x: 3, d: 2.5 }, { name: 'صالة', x: -2.5, d: 6.2 }, { name: 'نوم رئيسية', x: -2.5, d: 8.7 }],
  2: [{ name: 'نوم 4', x: -3, d: 2.5 }, { name: 'نوم 5', x: 3, d: 2.5 }, { name: 'مكتب', x: -3, d: 6.3 }, { name: 'نوم 6', x: -3, d: 8.8 }, { name: 'نوم 7', x: 3, d: 9.2 }],
};

export default function BlueprintIllustration({ scene, showLabels }: { scene: BlueprintScene; showLabels: boolean }) {
  const c = useMemo(sceneColors, []);
  const mat = useMemo(() => ({
    wall: architecturalMaterial(c.wall),
    inner: architecturalMaterial(c.wall),
    slab: architecturalMaterial(c.slab),
    floor: architecturalMaterial(c.parcel),
    glass: architecturalMaterial(c.glass, true),
    door: architecturalMaterial(c.door),
    bad: new THREE.MeshStandardMaterial({ color: c.bad, emissive: c.bad, emissiveIntensity: .35, roughness: .7 }),
    stair: architecturalMaterial(c.slab),
  }), [c]);
  useEffect(() => () => Object.values(mat).forEach(m => m.dispose()), [mat]);

  const { plot, floorToFloor: h } = blueprintSample;
  const v = blueprintSample.versions[scene.version];
  const areas = sampleAreas(scene.version);
  const rear = -plot.depth / 2, Z = (d: number) => rear + d;
  const before = scene.version === 'before', levels = v.enclosedLevels;
  const v01 = scene.highlight === 'V-01', v02 = scene.highlight === 'V-02';
  const wallH = h - SLAB;
  const visible = (lv: number) => scene.isolate == null ? true : lv === scene.isolate;
  const showRoof = scene.isolate == null && scene.roof;

  // Focus the camera on the geometry affected by the selected finding.
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null };
  useEffect(() => {
    if (!controls || !scene.highlight) return;
    const target = scene.highlight === 'V-01' ? new THREE.Vector3(0, 1.5, Z(15)) : new THREE.Vector3(0, 2 * h + 1.5, Z(5));
    const dir = camera.position.clone().sub(controls.target).normalize();
    controls.target.copy(target); camera.position.copy(target.clone().add(dir.multiplyScalar(22))); controls.update();
  }, [scene.highlight]); // eslint-disable-line react-hooks/exhaustive-deps

  const meshes: React.ReactNode[] = [];
  const box = (key: string, size: [number, number, number], pos: [number, number, number], m: THREE.Material, rotY = 0) =>
    meshes.push(<mesh key={key} position={pos} rotation-y={rotY} material={m} castShadow receiveShadow><boxGeometry args={size} /><Edges color={c.line} threshold={25} /></mesh>);

  const wall = (key: string, s: WallSpec, y: number, highlighted: boolean) => {
    const horizontal = s.a[1] === s.b[1];
    const t = s.ext ? EXT : INT, m = highlighted ? mat.bad : s.ext ? mat.wall : mat.inner;
    const [lo, hi] = horizontal ? [Math.min(s.a[0], s.b[0]), Math.max(s.a[0], s.b[0])] : [Math.min(s.a[1], s.b[1]), Math.max(s.a[1], s.b[1])];
    const fixed = horizontal ? s.a[1] : s.a[0];
    const place = (key2: string, from: number, to: number, y0: number, y1: number, material = m, thick = t) => {
      if (to - from < .01 || y1 - y0 < .01) return;
      const mid = (from + to) / 2, len = to - from, yh = (y0 + y1) / 2;
      if (horizontal) box(key2, [len, y1 - y0, thick], [mid, y + yh, Z(fixed)], material);
      else box(key2, [thick, y1 - y0, len], [fixed, y + yh, Z(mid)], material);
    };
    const opens = [...(s.open ?? [])].sort((p, q) => p.at - q.at);
    let cursor = lo;
    opens.forEach((o, i) => {
      const a = o.at - o.w / 2, b = o.at + o.w / 2;
      place(`${key}-s${i}`, cursor, a, 0, wallH);
      place(`${key}-h${i}`, a, b, o.head ?? 2.2, wallH);
      if (o.kind === 'window') { place(`${key}-b${i}`, a, b, 0, o.sill ?? .9); place(`${key}-g${i}`, a, b, o.sill ?? .9, o.head ?? 2.3, mat.glass, .04); }
      if (o.kind === 'door') {
        // Door leaf swung open ~60° from its hinge, as drawn on the plans.
        const leaf = Math.min(o.w, 1), yaw = Math.PI / 3, hx = horizontal ? a : fixed, hz = horizontal ? fixed : a;
        const cx = horizontal ? hx + Math.cos(yaw) * leaf / 2 : hx + Math.sin(yaw) * leaf / 2;
        const cz = horizontal ? hz + Math.sin(yaw) * leaf / 2 : hz + Math.cos(yaw) * leaf / 2;
        box(`${key}-d${i}`, horizontal ? [leaf, (o.head ?? 2.2) - .02, .05] : [.05, (o.head ?? 2.2) - .02, leaf], [cx, y + (o.head ?? 2.2) / 2, Z(cz)], mat.door, horizontal ? -yaw : yaw);
        if (o.w > 1.2 && horizontal) box(`${key}-d${i}b`, [leaf, (o.head ?? 2.2) - .02, .05], [b - Math.cos(yaw) * leaf / 2, y + (o.head ?? 2.2) / 2, Z(fixed + Math.sin(yaw) * leaf / 2)], mat.door, yaw);
      }
      cursor = b;
    });
    place(`${key}-e`, cursor, hi, 0, wallH);
  };
  // Slab with the stair-well opening cut out (except the roof of an open-roof REV B keeps a stair head).
  const slab = (key: string, y: number, depth: number, hole: boolean, m: THREE.Material) => {
    if (!hole) { box(key, [10, SLAB, depth], [0, y + SLAB / 2, Z(depth / 2)], m); return; }
    box(`${key}-r`, [10, SLAB, STAIR.d1], [0, y + SLAB / 2, Z(STAIR.d1 / 2)], m);
    box(`${key}-m`, [STAIR.x1 + 5, SLAB, STAIR.d2 - STAIR.d1], [(STAIR.x1 - 5) / 2, y + SLAB / 2, Z((STAIR.d1 + STAIR.d2) / 2)], m);
    box(`${key}-f`, [10, SLAB, depth - STAIR.d2], [0, y + SLAB / 2, Z((STAIR.d2 + depth) / 2)], m);
  };
  const stair = (key: string, y: number) => {
    const n = 10, rise = h / 2 / n, run = (STAIR.x2 - STAIR.x1 - 1) / n, w = (STAIR.d2 - STAIR.d1 - .1) / 2;
    for (let i = 0; i < n; i++) {
      // flight 1 climbs toward drawing-left along the rear band; landing at the right; flight 2 climbs back along the front band
      box(`${key}-a${i}`, [run, rise * (i + 1), w], [STAIR.x2 - run * (i + .5), y + rise * (i + 1) / 2, Z(STAIR.d1 + w / 2)], mat.stair);
      box(`${key}-b${i}`, [run, h / 2 + rise * (i + 1), w], [STAIR.x1 + 1 + run * (i + .5), y + (h / 2 + rise * (i + 1)) / 2, Z(STAIR.d2 - w / 2)], mat.stair);
    }
    box(`${key}-land`, [1, .2, STAIR.d2 - STAIR.d1], [STAIR.x1 + .5, y + h / 2 - .1, Z((STAIR.d1 + STAIR.d2) / 2)], mat.stair);
    box(`${key}-core`, [STAIR.x2 - STAIR.x1 - 1, h - SLAB, .08], [(STAIR.x1 + 1 + STAIR.x2) / 2, y + (h - SLAB) / 2, Z((STAIR.d1 + STAIR.d2) / 2)], mat.inner);
  };
  const parapet = (key: string, y: number, d0: number, d1: number, sides: ('rear' | 'front' | 'left' | 'right')[]) => {
    const ph = .8, len = d1 - d0;
    if (sides.includes('rear')) box(`${key}-r`, [10, ph, .2], [0, y + ph / 2, Z(d0 + .1)], mat.wall);
    if (sides.includes('front')) box(`${key}-f`, [10, ph, .2], [0, y + ph / 2, Z(d1 - .1)], mat.wall);
    if (sides.includes('left')) box(`${key}-l`, [.2, ph, len], [-4.9, y + ph / 2, Z(d0 + len / 2)], mat.wall);
    if (sides.includes('right')) box(`${key}-g`, [.2, ph, len], [4.9, y + ph / 2, Z(d0 + len / 2)], mat.wall);
  };

  // Ground floor
  if (visible(0)) {
    box('g-floor', [10, .1, v.groundDepth], [0, .05, Z(v.groundDepth / 2)], mat.floor);
    if (before) box('g-strip-floor', [10, .11, 2.001], [0, .06, Z(15.0075)], v01 ? mat.bad : mat.floor);
    groundWalls(v.groundDepth, before).forEach((s, i) => wall(`g${i}`, s, 0, v01 && s.tag === 'strip'));
    stair('g-st', 0);
  }
  // Ground roof / first-floor slab — front part beyond the upper footprint is a terrace with a parapet.
  if (scene.isolate == null || scene.isolate === 1) {
    slab('s1', wallH, v.upperDepth, true, mat.slab);
    box('s1-front', [10, SLAB, 14.007 - v.upperDepth], [0, wallH + SLAB / 2, Z((v.upperDepth + 14.007) / 2)], mat.slab);
    if (before) box('s1-strip', [10, SLAB, 2.001], [0, wallH + SLAB / 2, Z(15.0075)], v01 ? mat.bad : mat.slab);
    if (scene.isolate == null) parapet('t1', h, v.upperDepth, v.groundDepth, ['front', 'left', 'right']);
  }
  for (let lv = 1 as 1 | 2; lv < levels; lv = (lv + 1) as 1 | 2) {
    if (!visible(lv)) continue;
    const y = lv * h, top = lv === 2;
    upperWalls(lv).forEach((s, i) => wall(`u${lv}-${i}`, s, y, v02 && top));
    if (lv < levels - 1 || before) stair(`u${lv}-st`, y);
    if (lv < levels - 1 && scene.isolate == null) slab(`s${lv + 1}`, y + wallH, v.upperDepth, true, mat.slab);
  }
  // Match the original villa's projecting slab bands, entrance canopy and facade fins.
  for (let lv = 0; lv < levels; lv++) {
    if (!visible(lv)) continue;
    const depth = lv === 0 ? v.groundDepth : v.upperDepth;
    const y = (lv + 1) * h - .1, front = Z(depth);
    const finish = (lv === 0 && v01) || (lv === 2 && v02) ? mat.bad : mat.slab;
    box(`band-front-${lv}`, [10.22, .2, .22], [0, y, front], finish);
    box(`band-back-${lv}`, [10.22, .2, .22], [0, y, rear], finish);
    for (const side of [-1, 1]) box(`band-side-${lv}-${side}`, [.22, .2, depth], [side * 5, y, Z(depth / 2)], finish);
    for (const x of [-.18, -.08, .02]) box(`fin-${lv}-${x}`, [.12, h - .5, .12], [10 * x, lv * h + h / 2, front + .08], finish);
  }
  if (visible(0)) box('entrance-canopy', [2.2, .15, .75], [0, 2.6, Z(v.groundDepth) + .3], v01 ? mat.bad : mat.slab);
  // Roof
  const roofY = v.roofLevel - SLAB;
  if (showRoof) {
    if (before) slab('roof', roofY, v.upperDepth, false, v02 ? mat.bad : mat.slab);
    else {
      // REV B open roof: slab with the stair head opening and a guard rail, as on the roof plan.
      slab('roof', roofY, v.upperDepth, true, mat.slab);
      box('rail-a', [STAIR.x2 - STAIR.x1, 1, .05], [(STAIR.x1 + STAIR.x2) / 2, v.roofLevel + .5, Z(STAIR.d1)], mat.door);
      box('rail-b', [STAIR.x2 - STAIR.x1, 1, .05], [(STAIR.x1 + STAIR.x2) / 2, v.roofLevel + .5, Z(STAIR.d2)], mat.door);
      box('rail-c', [.05, 1, STAIR.d2 - STAIR.d1], [STAIR.x1, v.roofLevel + .5, Z((STAIR.d1 + STAIR.d2) / 2)], mat.door);
    }
    parapet('p', v.roofLevel, 0, v.upperDepth, ['rear', 'front', 'left', 'right']);
  }

  const rooms: { lv: number; r: Room }[] = scene.isolate == null ? [] : scene.isolate === 0 ? groundRooms.map(r => ({ lv: 0, r })) : upperRooms[scene.isolate as 1 | 2]?.map(r => ({ lv: scene.isolate as number, r })) ?? [];
  if (scene.isolate === 0 && before) rooms.push({ lv: 0, r: { name: 'الدهليز / الاستقبال', x: 0, d: 15 } });

  return <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, -.09, 0]} receiveShadow><planeGeometry args={[plot.depth * 5, plot.depth * 5]} /><meshStandardMaterial color={c.ground} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, .02, 0]} receiveShadow><planeGeometry args={[plot.width, plot.depth]} /><meshStandardMaterial color={c.parcel} /></mesh>
    <Line points={[[-5, .06, rear], [5, .06, rear], [5, .06, -rear], [-5, .06, -rear], [-5, .06, rear]]} color={c.line} lineWidth={2} />
    {!before && <Line points={[[-5, .12, Z(14.007)], [-5, .12, Z(16.008)], [5, .12, Z(16.008)], [5, .12, Z(14.007)]]} color={c.ok} lineWidth={1.5} dashed dashSize={.4} gapSize={.25} />}
    {meshes}
    {showLabels && rooms.map(({ lv, r }) => <Annotation key={`${lv}-${r.name}`} position={[r.x, lv * h + 1.2, Z(r.d)]} text={r.name} width={r.name.length > 8 ? 3 : 1.8} />)}
    {showLabels && scene.isolate == null && <>
      <Annotation position={[0, 1.6, Z(v.groundDepth) + 1.4]} text={`الأرضي ${formatArea(areas.ground)} م²`} tone={v01 ? 'discrepancy' : 'line'} width={3.6} />
      {levels > 2 && <Annotation position={[0, 2 * h + 1.6, Z(v.upperDepth) + 1.2]} text={`المستوى العلوي ${formatArea(areas.upper)} م²`} tone={v02 ? 'discrepancy' : 'line'} width={4.2} />}
      <Annotation position={[0, v.parapetTop + 1, Z(v.upperDepth / 2)]} text={`${v.rev} · السطح +${v.roofLevel.toFixed(2)}`} width={4} />
    </>}
  </group>;
}
