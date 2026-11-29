import { Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LocationRow } from './LocationRow';
import { regulationUpdate } from '@/lib/regulation-update';
import type { DropdownProject } from '@/lib/project-dropdown';

const affectedItems = regulationUpdate.affectedItems.map(item => item.title).join(' · ');

/** Custom toast body for the demo regulation-update notice; presentation only, styled like the location search list. */
export function RegulationUpdateToast({ projects, onOpen, onClose }: { projects: DropdownProject[]; onOpen: (projectId: string) => void; onClose: () => void }) {
  const newest = projects[0];
  return <div dir="rtl" role="alert" className="glass pointer-events-auto w-full rounded-2xl bg-forest/95 p-3 text-ivory">
    <div className="border-b border-ivory/15 pb-3">
      <div className="flex items-center justify-between gap-2">
        <span className="whitespace-nowrap rounded-full bg-warn/25 px-2 py-0.5 text-[11px] text-warn">عرض تجريبي</span>
        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 hover:bg-ivory/10" aria-label="إغلاق الإشعار" onClick={onClose}><X className="h-3.5 w-3.5" /></Button>
      </div>
      <h2 className="mt-2 text-sm font-semibold text-ivory">{regulationUpdate.title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-ivory/65">صدر تحديث على الاشتراطات قد يؤثر على المشاريع التالية:</p>
    </div>
    <div className="my-2 max-h-72 space-y-1 overflow-y-auto" role="list" aria-label="المشاريع المتأثرة">
      {projects.map(project => <div key={project.id} role="listitem">
        <LocationRow location={project.land} label={project.saved ? project.name : undefined} onClick={() => onOpen(project.id)} />
        <p className="px-2 pb-1 ps-9 text-[11px] text-warn">البنود المتأثرة: {affectedItems}</p>
      </div>)}
    </div>
    <div className="border-t border-ivory/15 pt-3">
      <p className="mb-2 text-[11px] text-ivory/60">راجع التحديث مع وكيل بنيان عشان يوضح لك وش تغيّر وكيف يأثر على مشروعك.</p>
      {newest && <Button className="h-auto w-full flex-col gap-0.5 bg-olive py-2 text-ivory hover:bg-olive/80" onClick={() => onOpen(newest.id)}>
        <span className="flex items-center gap-2"><Sparkles className="h-4 w-4" />راجع مع وكيل بنيان</span>
        <span className="text-[10px] font-normal text-ivory/60">Claude</span>
      </Button>}
    </div>
  </div>;
}
