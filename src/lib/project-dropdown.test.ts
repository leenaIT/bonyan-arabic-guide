import { describe, expect, it } from 'vitest';
import { dropdownProjects, deletedDemoProjectsKey, readDeletedDemoProjects } from './project-dropdown';
import { verifiedLocation } from './map-locations';
import type { SavedProject } from './saved-projects';

describe('unified project dropdown', () => {
  const payload = { land: verifiedLocation, landDetails: [] as [string, string][], project: { name: 'saved', type: 'فيلا سكنية' as const } };
  it('sorts saved projects newest first alongside all three demo plots without inventing dates', () => {
    const saved: SavedProject[] = ['2026-11-20T06:23:00Z', '2026-11-20T06:24:00Z'].map((created_at, i) => ({ id: `saved-${i}`, name: `saved-${i}`, status: 'قيد المراجعة', created_at, payload }));
    const rows = dropdownProjects(saved, []);
    expect(rows.map(row => row.id)).toEqual(['saved-1', 'saved-0', 'malqa-412', 'yasmin-1098', 'arid-233']);
    expect(rows.slice(2).map(row => [row.land.number, row.land.area, row.status])).toEqual([['412', 375, 'مكتمل'], ['1098', 450, 'قيد المراجعة'], ['233', 300, 'مسودة']]);
    expect(rows.slice(2).every(row => row.createdAt === null)).toBe(true);
  });
  it('persists deletion of each specified demo land without affecting saved projects', () => {
    const saved: SavedProject = { id: 'saved', name: 'saved', status: 'قيد المراجعة', created_at: '2026-11-20T06:24:00Z', payload };
    for (const id of ['malqa-412', 'yasmin-1098', 'arid-233']) {
      localStorage.setItem(deletedDemoProjectsKey, JSON.stringify([id]));
      const rows = dropdownProjects([saved], readDeletedDemoProjects());
      expect(rows.some(row => row.id === id)).toBe(false);
      expect(rows.some(row => row.id === 'saved')).toBe(true);
    }
    localStorage.removeItem(deletedDemoProjectsKey);
  });
});