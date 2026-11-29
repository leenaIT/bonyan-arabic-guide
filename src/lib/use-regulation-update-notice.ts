import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useSavedProjects } from './use-saved-projects';
import { dropdownProjects, readDeletedDemoProjects } from './project-dropdown';
import { affectedProjects, noticeDescription, regulationUpdate, regulationUpdateShownKey, REGULATION_UPDATE_REVIEW } from './regulation-update';

const DELAY_MS = 30_000;
const TOAST_ID = 'regulation-update-notice';
const alreadyShown = () => { try { return sessionStorage.getItem(regulationUpdateShownKey) !== null; } catch { return true; } };

/** In-app notice shown once per browser session, 30 s after entering the land-selection stage. */
export function useRegulationUpdateNotice(enabled: boolean) {
  const navigate = useNavigate();
  const saved = useSavedProjects();
  const [elapsed, setElapsed] = useState(false);
  useEffect(() => {
    if (!enabled || alreadyShown()) return;
    const timer = setTimeout(() => setElapsed(true), DELAY_MS);
    return () => { clearTimeout(timer); setElapsed(false); toast.dismiss(TOAST_ID); };
  }, [enabled]);
  const loaded = Boolean(saved.data) || saved.isError;
  useEffect(() => {
    if (!enabled || !elapsed || !loaded || alreadyShown()) return;
    const affected = affectedProjects(dropdownProjects(saved.data ?? [], readDeletedDemoProjects()));
    const newest = affected[0];
    if (!newest) return;
    try { sessionStorage.setItem(regulationUpdateShownKey, new Date().toISOString()); } catch { return; }
    toast(regulationUpdate.title, {
      id: TOAST_ID, description: noticeDescription(affected), duration: Infinity, closeButton: true,
      action: { label: 'راجع مع وكيل بنيان', onClick: () => { void navigate({ to: '/workspace', search: { project: newest.id, review: REGULATION_UPDATE_REVIEW } }); } },
    });
  }, [enabled, elapsed, loaded, saved.data, navigate]);
}
