import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader, Pill } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSavedProjects } from '@/lib/use-saved-projects';
import { projectDate } from '@/lib/saved-projects';
import { DeleteProjectButton } from '@/components/workspace/DeleteProjectButton';
import { seo } from "@/lib/seo";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/projects")({ head: () => seo("المشاريع السابقة", "مشاريع بنيان المحفوظة وتفاصيل الأراضي وحالة مراجعتها."), component: Projects });

function Projects() {
  const [q, setQ] = useState("");
  const [f, setF] = useState("الكل");
  const saved = useSavedProjects();
  const list = (saved.data ?? []).filter((p) => p.name.includes(q) && (f === "الكل" || p.payload.landDetails.some(([label, value]) => label === 'المدينة' && value === f)));
  return (
    <AppShell>
      <PageHeader title="المشاريع السابقة" desc="كل المشاريع مع نتائج التقييم التنظيمي." actions={<Button asChild><Link to="/workspace"><Plus className="h-4 w-4" /> مشروع جديد</Link></Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="ابحث باسم المشروع…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs bg-card" />
        {["الكل", "الرياض", "جدة", "الدمام"].map((c) => <Button key={c} size="sm" variant={f === c ? "default" : "outline"} onClick={() => setF(c)}>{c}</Button>)}
      </div>
      {saved.isError ? <p role="alert">تعذر تحميل المشاريع <Button variant="outline" onClick={() => saved.refetch()}>إعادة المحاولة</Button></p> : !saved.data ? <p>جاري التحميل…</p> : saved.data.length === 0 ? <p className="py-12 text-center text-muted-foreground">لا توجد مشاريع سابقة</p> : list.length === 0 ? <p className="py-12 text-center text-muted-foreground">لا توجد مشاريع مطابقة</p> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => (
          <article key={p.id} className="panel group p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
          <Link to="/workspace" search={{ project: p.id }} className="block">
            <div className="blueprint mb-4 flex h-28 items-end gap-1 rounded-lg bg-secondary/50 p-3">
              {[40, 70, 55, 85, 60].map((h, i) => <div key={i} className="flex-1 rounded-t bg-sand/70 transition-all group-hover:bg-olive/60" style={{ height: `${h}%` }} />)}
            </div>
            <div className="flex items-start justify-between gap-2"><div className="min-w-0"><div className="break-words font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">قطعة {p.payload.land.number} — حي {p.payload.land.district}</div></div><Pill tone="warn">{p.status}</Pill></div>
            <div className="mt-3 text-xs text-muted-foreground">{projectDate(p.created_at)}</div>
          </Link>
          <div className="mt-2 flex justify-end"><DeleteProjectButton project={p} onDeleted={() => { void saved.refresh(); }} /></div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
