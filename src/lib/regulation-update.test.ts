import { describe, expect, it } from 'vitest';
import { affectedNames, affectedProjects, noticeDescription, regulationUpdateMessage } from './regulation-update';
import { dropdownProjects, type DropdownProject } from './project-dropdown';
import { verifiedLocation } from './map-locations';
import type { SavedProject } from './saved-projects';

const savedProject = (id: string, created_at: string, type = 'فيلا سكنية'): SavedProject => ({
  id, name: id, status: 'قيد المراجعة', created_at,
  payload: { land: verifiedLocation, landDetails: [], project: { name: id, type: type as 'فيلا سكنية' } },
});

describe('regulation update notice', () => {
  it('treats every residential villa project as affected, newest first', () => {
    const rows = dropdownProjects([savedProject('old', '2026-11-20T06:23:00Z'), savedProject('new', '2026-11-21T06:23:00Z')], []);
    expect(affectedProjects(rows).map(row => row.id)).toEqual(['new', 'old', 'malqa-412', 'yasmin-1098', 'arid-233']);
  });
  it('excludes non-residential projects and deleted examples', () => {
    const rows = dropdownProjects([savedProject('shop', '2026-11-21T06:23:00Z', 'محل تجاري')], ['malqa-412', 'yasmin-1098', 'arid-233']);
    expect(affectedProjects(rows)).toEqual([]);
  });
  it('lists the first 3 names then counts the rest', () => {
    const rows = affectedProjects(dropdownProjects([savedProject('أ', '2026-11-22T00:00:00Z'), savedProject('ب', '2026-11-21T00:00:00Z')], []));
    expect(affectedNames(rows)).toBe('أ، ب، قطعة 412 — حي الملقا و 2 مشاريع أخرى');
    expect(affectedNames(rows.slice(0, 3))).toBe('أ، ب، قطعة 412 — حي الملقا');
    expect(noticeDescription(rows)).toContain('تحديث تجريبي');
  });
  it('keeps the scripted update message free of numbered source citations', () => {
    expect(regulationUpdateMessage()).not.toMatch(/\[\d+\]/);
  });
});
