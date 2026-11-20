import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { confirmationIdentity, credentialSchema, projectPayloadSchema, type SavedProject } from './saved-projects';

const access = z.object({ credential: credentialSchema });
async function ownerHash(credential: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(credential));
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
}
function result(row: { id: string; name: string; status: string; created_at: string; payload: unknown }): SavedProject {
  return { ...row, payload: projectPayloadSchema.parse(row.payload) };
}
export const listSavedProjects = createServerFn({ method: 'POST' }).inputValidator(access).handler(async ({ data }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const hash = await ownerHash(data.credential);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: rows, error } = await supabaseAdmin.from('saved_projects').select('id,name,status,created_at,payload').eq('owner_hash', hash).order('created_at', { ascending: false });
  if (error) throw new Error('تعذر تحميل المشاريع');
  return (rows ?? []).map(result);
});
export const saveProject = createServerFn({ method: 'POST' }).inputValidator(access.extend({ id: z.string().uuid(), payload: projectPayloadSchema })).handler(async ({ data }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const hash = await ownerHash(data.credential);
  const confirmationKey = await ownerHash(confirmationIdentity(data.payload));
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('saved_projects').upsert({ id: data.id, owner_hash: hash, confirmation_key: confirmationKey, name: data.payload.project.name, payload: data.payload }, { onConflict: 'owner_hash,confirmation_key', ignoreDuplicates: true });
  if (error) throw new Error('تعذر حفظ المشروع');
  const { data: row, error: readError } = await supabaseAdmin.from('saved_projects').select('id,name,status,created_at,payload').eq('confirmation_key', confirmationKey).eq('owner_hash', hash).single();
  if (readError || !row) throw new Error('تعذر حفظ المشروع');
  return result(row);
});
export const deleteSavedProject = createServerFn({ method: 'POST' }).inputValidator(access.extend({ id: z.string().uuid() })).handler(async ({ data }) => {
  const hash = await ownerHash(data.credential);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('saved_projects').delete().eq('id', data.id).eq('owner_hash', hash);
  if (error) throw new Error('تعذر حذف المشروع');
  return { deleted: true };
});