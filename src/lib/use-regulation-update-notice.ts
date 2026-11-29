import { createElement, useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useSavedProjects } from './use-saved-projects';
import { dropdownProjects, readDeletedDemoProjects } from './project-dropdown';
import { affectedProjects, regulationUpdateShownKey, REGULATION_UPDATE_REVIEW } from './regulation-update';
import { RegulationUpdateToast } from '@/components/workspace/RegulationUpdateToast';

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
    if (!affected.length) return;
    try { sessionStorage.setItem(regulationUpdateShownKey, new Date().toISOString()); } catch { return; }
    const close = () => toast.dismiss(TOAST_ID);
    const open = (projectId: string) => { close(); void navigate({ to: '/workspace', search: { project: projectId, review: REGULATION_UPDATE_REVIEW } }); };
    toast.custom(() => createElement(RegulationUpdateToast, { projects: affected, onOpen: open, onClose: close }), { id: TOAST_ID, duration: Infinity, position: 'top-center', className: 'regulation-update-toast' });
  }, [enabled, elapsed, loaded, saved.data, navigate]);
}
