import sample from '@/data/blueprint-sample.json';
import beforeAsset from '@/assets/bunyan-blueprint-before.pdf.asset.json';
import afterAsset from '@/assets/bunyan-blueprint-after.pdf.asset.json';
import reference1Asset from '@/assets/reference-1.pdf.asset.json';
import reference2Asset from '@/assets/reference-2.pdf.asset.json';
import type { SourceReference } from './workspace-data';

export { sample as blueprintSample };
export type BlueprintVersion = 'before' | 'after';
export type BlueprintFindingId = 'V-01' | 'V-02';
export type BlueprintScene = { version: BlueprintVersion; highlight: BlueprintFindingId | null; isolate: number | null; roof: boolean };

export const blueprintReferenceSources = [
  { id: 'reference-1', title: 'reference-1.pdf', authority: 'وزارة البلديات والإسكان', url: reference1Asset.url, pages: 42 },
  { id: 'reference-2', title: 'reference-2.pdf', authority: 'وزارة البلديات والإسكان', url: reference2Asset.url, pages: 42 },
];
export const blueprintReferences: Record<BlueprintFindingId, SourceReference> = {
  'V-01': { documentId: 'reference-1', page: 18, clause: 'البند 4-1 (1) — نسبة البناء بالدور الأرضي 75%' },
  'V-02': { documentId: 'reference-2', page: 18, clause: 'البند 4-1 (3) — نسبة مساحة الملحق العلوي 70%' },
};

export const blueprintDocuments: Record<BlueprintVersion, { url: string; filename: string }> = {
  before: { url: beforeAsset.url, filename: 'bunyan-blueprint-before.pdf' },
  after: { url: afterAsset.url, filename: 'bunyan-blueprint-after.pdf' },
};

const LIMITS: Record<BlueprintFindingId, number> = { 'V-01': 0.75, 'V-02': 0.7 };

/** Full-precision areas for one drawing revision of the prepared sample. */
export function sampleAreas(version: BlueprintVersion) {
  const v = sample.versions[version];
  const plot = sample.plot.width * sample.plot.depth;
  const ground = sample.plot.width * v.groundDepth;
  const first = sample.plot.width * v.upperDepth;
  const upper = v.enclosedLevels >= 3 ? sample.plot.width * v.upperDepth : 0;
  return { plot, ground, first, upper, coverage: ground / plot, upperRatio: first ? upper / first : 0 };
}

/** Deterministic check of the two predefined findings against the cited general limits. */
export function evaluateFinding(id: BlueprintFindingId, version: BlueprintVersion) {
  const a = sampleAreas(version);
  const limit = LIMITS[id];
  const [current, base] = id === 'V-01' ? [a.ground, a.plot] : [a.upper, a.first];
  const allowed = base * limit;
  const ratio = base ? current / base : 0;
  return { current, base, ratio, limit, allowed, excess: Math.max(0, current - allowed), violates: current > allowed + 1e-9 };
}

export const formatArea = (value: number) => value.toFixed(2);
export const formatPercent = (ratio: number) => `${+(ratio * 100).toFixed(2)}%`;

export async function sha256Hex(data: ArrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
}

/** Recognizes the prepared sample by exact content hash; filenames are never trusted. */
export async function isPreparedSample(file: Blob) {
  if (file.size > 20_000_000) return false;
  return (await sha256Hex(await readBytes(file))) === sample.originalSha256;
}

function readBytes(file: Blob): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.onerror = () => reject(reader.error); reader.readAsArrayBuffer(file); });
}
