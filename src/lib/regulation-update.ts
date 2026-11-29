import update from '@/data/regulation-update.json';
import type { DropdownProject } from './project-dropdown';

// The update is a labeled demonstration dataset; it never feeds verified regulatory values.
export const regulationUpdate = update;
export const regulationUpdateShownKey = 'bunyan-regulation-update-shown';
export const REGULATION_UPDATE_REVIEW = 'regulation-update' as const;

/** Residential projects affected by the update, in the order given (dropdown order is newest first). Catalog examples are residential villas. */
export function affectedProjects(projects: DropdownProject[]): DropdownProject[] {
  return projects.filter(project => !project.saved || project.saved.payload.project.type === update.appliesToProjectType);
}

export function affectedNames(projects: DropdownProject[]): string {
  const names = projects.slice(0, 3).map(project => project.name).join('، ');
  const rest = projects.length - 3;
  return rest > 0 ? `${names} و ${rest} مشاريع أخرى` : names;
}

export function noticeDescription(projects: DropdownProject[]): string {
  return `${update.label} — صدر تحديث على الاشتراطات قد يؤثر على مشاريعك: ${affectedNames(projects)}. راجع التحديث مع وكيل بنيان عشان يوضح لك وش تغيّر وكيف يأثر على مشروعك.`;
}

/** Scripted agent message; plain text only so it never renders numbered source citations. */
export function regulationUpdateMessage(): string {
  return [
    `**${update.label}: ${update.title}** (${update.date})`,
    update.summary,
    '**البنود المتأثرة**',
    ...update.affectedItems.map(item => `${item.title} — ${item.change}`),
    'القيم الموثقة لقطعتك في المراجعة أعلاه لم تتغيّر، وهذا التحديث للعرض فقط.',
  ].join('\n\n');
}
