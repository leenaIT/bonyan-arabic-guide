import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { deleteSavedProject } from '@/lib/saved-projects.functions';
import { projectCredential, type SavedProject } from '@/lib/saved-projects';

export function DeleteProjectButton({ project, onDeleted }: { project: SavedProject; onDeleted: () => void }) {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  const remove = useServerFn(deleteSavedProject);
  return <><Button size="icon" variant="ghost" aria-label={`حذف ${project.name}`} title="حذف المشروع" onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /></Button>
    <AlertDialog open={open} onOpenChange={setOpen}><AlertDialogContent dir="rtl"><AlertDialogHeader><AlertDialogTitle>حذف المشروع؟</AlertDialogTitle><AlertDialogDescription>سيتم حذف «{project.name}». لا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>إلغاء</AlertDialogCancel><Button variant="destructive" disabled={busy} onClick={async () => { setBusy(true); try { await remove({ data: { credential: projectCredential(), id: project.id } }); onDeleted(); setOpen(false); toast.success('تم حذف المشروع'); } catch { toast.error('تعذر حذف المشروع، حاول مرة أخرى'); } finally { setBusy(false); } }}>حذف المشروع</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </>;
}