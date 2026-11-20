import { Edges, Line } from '@react-three/drei';
import { Annotation } from './ParcelIllustration';
import { blueprintSample, sampleAreas, formatArea, type BlueprintScene } from '@/lib/blueprint-sample';

/** Browser-only massing of the prepared sample; dimensions come from blueprint-sample.json, never from parcel 725. */
export default function BlueprintIllustration({ scene, showLabels }: { scene: BlueprintScene; showLabels: boolean }) {
  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--scene-${name}`).trim();
  const c = { ground: token('ground'), parcel: token('parcel'), line: token('line'), bad: token('discrepancy'), ok: token('common'), wall: token('wall'), slab: token('slab'), glass: token('glass'), door: token('door') };
  const { plot, floorToFloor: h } = blueprintSample;
  const v = blueprintSample.versions[scene.version];
  const areas = sampleAreas(scene.version);
  const W = plot.width, rear = -plot.depth / 2;
  const reducedDepth = blueprintSample.versions.after.groundDepth;
  const strip = blueprintSample.versions.before.groundDepth - reducedDepth;
  const wallH = h - .25;
  const box = (key: string, w: number, hh: number, d: number, pos: [number, number, number], color: string, highlighted = false) =>
    <mesh key={key} position={pos} castShadow receiveShadow><boxGeometry args={[w, hh, d]} /><meshStandardMaterial color={highlighted ? c.bad : color} emissive={highlighted ? c.bad : color} emissiveIntensity={highlighted ? .35 : 0} roughness={color === c.glass ? .2 : .8} /><Edges color={c.line} threshold={25} /></mesh>;
  const windows = (key: string, y: number, zFront: number, count = 3) => Array.from({ length: count }, (_, i) => box(`${key}-w${i}`, W * .2, 1.5, .1, [(-1 + i) * W * .33, y + 1.6, zFront + .06], c.glass));
  const upperDepth = v.upperDepth, upperZ = rear + upperDepth / 2, upperFront = rear + upperDepth;
  const v01 = scene.highlight === 'V-01', v02 = scene.highlight === 'V-02';
  const levels = v.enclosedLevels;
  return <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, -.09, 0]} receiveShadow><planeGeometry args={[plot.depth * 5, plot.depth * 5]} /><meshStandardMaterial color={c.ground} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, .02, 0]} receiveShadow><planeGeometry args={[W, plot.depth]} /><meshStandardMaterial color={c.parcel} /></mesh>
    <Line points={[[-W / 2, .06, rear], [W / 2, .06, rear], [W / 2, .06, -rear], [-W / 2, .06, -rear], [-W / 2, .06, rear]]} color={c.line} lineWidth={2} />
    {/* Ground floor: retained rear-aligned part plus (REV A only) the front reception/vestibule strip */}
    {box('g-main', W, wallH, reducedDepth, [0, wallH / 2, rear + reducedDepth / 2], c.wall)}
    {scene.version === 'before'
      ? box('g-strip', W, wallH, strip, [0, wallH / 2, rear + reducedDepth + strip / 2], c.wall, v01)
      : <Line points={[[-W / 2, .08, rear + reducedDepth], [-W / 2, .08, rear + reducedDepth + strip], [W / 2, .08, rear + reducedDepth + strip], [W / 2, .08, rear + reducedDepth]]} color={c.ok} lineWidth={1.5} dashed dashSize={.4} gapSize={.25} />}
    {box('g-slab', W + .2, .25, v.groundDepth + .2, [0, h - .125, rear + v.groundDepth / 2], c.slab)}
    {windows('g', 0, rear + v.groundDepth).filter((_, i) => i !== 1)}
    {box('door', W * .18, 2.4, .12, [0, 1.2, rear + v.groundDepth + .07], c.door)}
    {/* Upper enclosed levels, rear-aligned with the retained stair core */}
    {Array.from({ length: levels - 1 }, (_, i) => {
      const y = (i + 1) * h, top = i === 1;
      return <group key={`l${i}`}>
        {box(`u${i}`, W, wallH, upperDepth, [0, y + wallH / 2, upperZ], c.wall, top && v02)}
        {box(`u${i}-slab`, W + .2, .25, upperDepth + .2, [0, y + h - .125, upperZ], c.slab, top && v02)}
        {windows(`u${i}`, y, upperFront)}
      </group>;
    })}
    {/* Roof parapet (+0.80 m above roof level) */}
    {[-1, 1].map(s => box(`pz${s}`, W, .8, .16, [0, v.roofLevel + .4, upperZ + s * (upperDepth / 2 - .08)], c.wall))}
    {[-1, 1].map(s => box(`px${s}`, .16, .8, upperDepth, [s * (W / 2 - .08), v.roofLevel + .4, upperZ], c.wall))}
    {scene.version === 'after' && <Line points={[[1, v.roofLevel + .05, rear + 3], [3, v.roofLevel + .05, rear + 3], [3, v.roofLevel + .05, rear + 7], [1, v.roofLevel + .05, rear + 7], [1, v.roofLevel + .05, rear + 3]]} color={c.line} lineWidth={1.5} />}
    {showLabels && <>
      <Annotation position={[W / 2 + 2.2, 1.6, rear + v.groundDepth / 2]} text={`أرضي ${formatArea(areas.ground)} م²`} tone={v01 ? 'discrepancy' : 'line'} width={3.4} />
      <Annotation position={[W / 2 + 2.2, h + 1.6, upperZ]} text={`أول ${formatArea(areas.first)} م²`} width={3.2} />
      {levels >= 3 && <Annotation position={[W / 2 + 2.2, 2 * h + 1.6, upperZ]} text={`علوي ${formatArea(areas.upper)} م²`} tone={v02 ? 'discrepancy' : 'line'} width={3.2} />}
      <Annotation position={[0, v.parapetTop + 1, upperZ]} text={`${v.rev} · سطح +${v.roofLevel.toFixed(2)}`} width={3.6} />
    </>}
  </group>;
}
