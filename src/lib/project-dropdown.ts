import { previousProjects, type MapLocation } from './map-locations';
import type { SavedProject } from './saved-projects';

export type DropdownProject = {
  id: string; name: string; land: MapLocation; status: string; createdAt: string | null;
  saved: SavedProject | null;
};
export const deletedDemoProjectsKey = 'bunyan-deleted-demo-projects';
export function dropdownProjects(saved: SavedProject[], deleted: string[]): DropdownProject[] {
  const rows: DropdownProject[] = saved.map(project => ({ id: project.id, name: project.name, land: project.payload.land, status: project.status, createdAt: project.created_at, saved: project }));
  rows.push(...previousProjects.filter(land => !deleted.includes(land.id)).map(land => ({ id: land.id, name: `قطعة ${land.number} — حي ${land.district}`, land, status: land.status, createdAt: null, saved: null })));
  // Catalog demos have no creation date; retain catalog order after dated saved projects.
  return rows.sort((a, b) => (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0));
}
export function readDeletedDemoProjects(): string[] {
  try { const value: unknown = JSON.parse(localStorage.getItem(deletedDemoProjectsKey) ?? '[]'); return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []; }
  catch { return []; }
}