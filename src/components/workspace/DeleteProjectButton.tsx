import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { deleteSavedProject } from '@/lib/saved-projects.functions';
import { projectCredential } from '@/lib/saved-projects';

export function DeleteProjectButton({ project, onDeleted, onDelete, dialogOnly = false, onClose }: { project: { id: string; name: string }; onDeleted: () => void; onDelete?: () => void | Promise<void>; dialogOnly?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  const remove = useServerFn(deleteSavedProject);
  return <>{!dialogOnly && <Button size="icon" variant="ghost" aria-label={`حذف ${project.name}`} title="حذف المشروع" onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /></Button>}
    <AlertDialog open={dialogOnly || open} onOpenChange={value => { setOpen(value); if (!value) onClose?.(); }}><AlertDialogContent dir="rtl"><AlertDialogHeader><AlertDialogTitle>حذف المشروع؟</AlertDialogTitle><AlertDialogDescription>سيتم حذف «{project.name}». لا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>إلغاء</AlertDialogCancel><Button variant="destructive" disabled={busy} onClick={async () => { setBusy(true); try { if (onDelete) await onDelete(); else await remove({ data: { credential: projectCredential(), id: project.id } }); onDeleted(); setOpen(false); onClose?.(); toast.success('تم حذف المشروع'); } catch { toast.error('تعذر حذف المشروع، حاول مرة أخرى'); } finally { setBusy(false); } }}>حذف المشروع</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </>;
}