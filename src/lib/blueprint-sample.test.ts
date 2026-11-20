import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blueprintReferences, blueprintReferenceSources, evaluateFinding, formatArea, isPreparedSample, sampleAreas } from './blueprint-sample';

describe('prepared blueprint sample', () => {
  it('maps the 75% ground-floor finding to reference-1 PDF page 18', () => {
    expect(blueprintReferences['V-01'].documentId).toBe('reference-1');
    expect(blueprintReferences['V-01'].page).toBe(18);
    expect(blueprintReferenceSources.find(s => s.id === blueprintReferences['V-01'].documentId)?.url).toMatch(/\/reference-1\.pdf$/);
  });
  it('maps the 70% upper-annex finding to a separate reference-2 PDF page 18', () => {
    expect(blueprintReferences['V-02'].documentId).toBe('reference-2');
    expect(blueprintReferences['V-02'].page).toBe(18);
    const source = blueprintReferenceSources.find(s => s.id === blueprintReferences['V-02'].documentId);
    expect(source?.url).toMatch(/\/reference-2\.pdf$/);
    expect(source?.url).not.toBe(blueprintReferenceSources[0]?.url);
  });
  it('REV A ground floor is 160.08 m² = 80% of the 200.10 m² plot, exceeding 75% by 10.005 m²', () => {
    const r = evaluateFinding('V-01', 'before');
    expect(formatArea(r.current)).toBe('160.08');
    expect(formatArea(r.base)).toBe('200.10');
    expect(r.ratio).toBeCloseTo(0.8, 6);
    expect(r.allowed).toBeCloseTo(150.075, 6);
    expect(r.excess).toBeCloseTo(10.005, 6);
    expect(r.violates).toBe(true);
  });
  it('REV A upper level is 100% of the first floor, exceeding 70% (70.035 m²) by 30.015 m²', () => {
    const r = evaluateFinding('V-02', 'before');
    expect(r.ratio).toBeCloseTo(1, 6);
    expect(r.allowed).toBeCloseTo(70.035, 6);
    expect(r.excess).toBeCloseTo(30.015, 6);
  });
  it('REV B resolves both: 140.07 m² / 70% ground and no enclosed upper level', () => {
    const a = sampleAreas('after');
    expect(formatArea(a.ground)).toBe('140.07');
    expect(a.coverage).toBeCloseTo(0.7, 6);
    expect(sampleAreas('before').ground - a.ground).toBeCloseTo(20.01, 6);
    expect(evaluateFinding('V-01', 'after').violates).toBe(false);
    expect(evaluateFinding('V-02', 'after').violates).toBe(false);
  });
  it('rejects an unrelated file even when named like the sample', async () => {
    expect(await isPreparedSample(new File(['%PDF-1.4 other'], 'bunyan-blueprint-before.pdf'))).toBe(false);
  });
  it.skipIf(!existsSync('/mnt/user-uploads/bunyan-blueprint-before.pdf'))('recognizes the original PDF by content and rejects the corrected one', async () => {
    const before = readFileSync('/mnt/user-uploads/bunyan-blueprint-before.pdf');
    const after = readFileSync('/mnt/user-uploads/bunyan-blueprint-after.pdf');
    expect(await isPreparedSample(new Blob([before]))).toBe(true);
    expect(await isPreparedSample(new Blob([after]))).toBe(false);
  });
});
