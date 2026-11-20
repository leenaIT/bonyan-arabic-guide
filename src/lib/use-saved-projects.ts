import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { listSavedProjects } from './saved-projects.functions';
import { projectCredential } from './saved-projects';

export function useSavedProjects() {
  const [credential, setCredential] = useState<string | null>(null);
  const [credentialError, setCredentialError] = useState(false);
  const list = useServerFn(listSavedProjects);
  const client = useQueryClient();
  useEffect(() => { try { setCredential(projectCredential()); } catch { setCredentialError(true); } }, []);
  const query = useQuery({ queryKey: ['saved-projects', credential], enabled: Boolean(credential), queryFn: () => {
    if (!credential) throw new Error('تعذر تحميل المشاريع');
    return list({ data: { credential } });
  } });
  return { ...query, isError: query.isError || credentialError, credential, refresh: () => client.invalidateQueries({ queryKey: ['saved-projects'] }) };
}