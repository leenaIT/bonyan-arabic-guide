import { z } from 'zod';

export const landSchema = z.object({
  id: z.string(), district: z.string(), number: z.string(), planNumber: z.string(),
  area: z.number().nonnegative(), status: z.string(), center: z.tuple([z.number(), z.number()]),
  coordinates: z.array(z.array(z.number())), verified: z.boolean(),
});
export const projectPayloadSchema = z.object({
  land: landSchema,
  landDetails: z.array(z.tuple([z.string(), z.string()])),
  project: z.object({ name: z.string().trim().min(1).max(120), type: z.literal('فيلا سكنية') }),
});
export type ProjectPayload = z.infer<typeof projectPayloadSchema>;
export type SavedProject = { id: string; name: string; status: string; created_at: string; payload: ProjectPayload };
export const credentialSchema = z.string().regex(/^[a-f0-9]{64}$/);
export function confirmationIdentity(payload: ProjectPayload) {
  return JSON.stringify([payload.land.id, payload.project.name.trim(), payload.project.type]);
}
export function newestProjects(projects: SavedProject[]) {
  return [...projects].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}
export function projectDate(value: string) {
  return new Date(value).toLocaleString('ar-SA', { dateStyle: 'medium', timeStyle: 'short' });
}
// A browser-held capability authenticates guest projects without introducing account signup.
export function projectCredential() {
  const key = 'bunyan-project-credential';
  const existing = localStorage.getItem(key);
  if (existing && credentialSchema.safeParse(existing).success) return existing;
  const credential = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(key, credential);
  return credential;
}