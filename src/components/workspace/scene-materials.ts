import * as THREE from 'three';

// Browser-only; all architectural branches use the original villa's finish settings.
export function sceneColors() {
  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--scene-${name}`).trim();
  return { ground: token('ground'), parcel: token('parcel'), line: token('line'), ok: token('common'), bad: token('discrepancy'), warn: token('review'), wall: token('wall'), slab: token('slab'), glass: token('glass'), door: token('door'), background: token('background'), light: token('light') };
}
export function architecturalFinish(glass = false) {
  return { roughness: glass ? .2 : .8, metalness: glass ? .25 : 0 };
}
export function architecturalMaterial(color: string, glass = false) {
  return new THREE.MeshStandardMaterial({ color, ...architecturalFinish(glass) });
}