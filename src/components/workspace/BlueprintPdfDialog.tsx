import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import { ZoomIn, ZoomOut, Maximize2, Scan } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BlueprintVersion } from '@/lib/blueprint-sample';
const PdfCanvas = lazy(() => import('./PdfCanvas'));
const PAGE_RATIO = 1190.55 / 791.9; // A3 landscape sheet supplied for both revisions.

export function BlueprintPdfDialog({ open, onOpenChange, url, title, version, onVersion, canCompare }: { open: boolean; onOpenChange: (open: boolean) => void; url: string; title: string; version?: BlueprintVersion; onVersion?: (v: BlueprintVersion) => void; canCompare?: boolean }) {
  return <Dialog open={open} onOpenChange={onOpenChange}>{open && <Content url={url} title={title} version={version} onVersion={onVersion} canCompare={canCompare} />}</Dialog>;
}
function Content({ url, title, version, onVersion, canCompare }: { url: string; title: string; version?: BlueprintVersion | undefined; onVersion?: ((v: BlueprintVersion) => void) | undefined; canCompare?: boolean | undefined }) {
  const [zoom, setZoom] = useState(1), [fit, setFit] = useState(650);
  const ref = useRef<HTMLDivElement>(null);
  // Callback ref: the dialog portal may attach the element after the first effect pass.
  const area = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const measure = () => { if (el.clientWidth) setFit(Math.max(280, Math.min(el.clientWidth - 24, (el.clientHeight - 24) * PAGE_RATIO))); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, []);
  const fullscreen = async () => { if (!ref.current) return; if (document.fullscreenElement) await document.exitFullscreen(); else await ref.current.requestFullscreen(); };
  return <DialogContent ref={ref} dir="rtl" className="glass pdf-viewer flex h-[90dvh] max-w-[94vw] flex-col gap-0 overflow-hidden border-ivory/10 p-0 text-ivory sm:max-w-[94vw]">
    <header className="border-b border-ivory/10 p-4 pr-12"><DialogTitle className="text-sm">{title}</DialogTitle><DialogDescription className="text-xs text-ivory/60">{version ? `محاكاة فحص المخطط النموذجي · ${version === 'before' ? 'REV A — قبل الإصلاح' : 'REV B — بعد الإصلاح'}` : 'معاينة الملف المرفوع'}</DialogDescription></header>
    <div className="flex flex-wrap items-center justify-center gap-2 border-b border-ivory/10 p-2">
      {canCompare && onVersion && <div className="flex gap-1">{(['before', 'after'] as const).map(v => <Button key={v} variant="ghost" size="sm" onClick={() => onVersion(v)} className={cn('h-7 text-xs', version === v ? 'bg-olive text-ivory' : 'bg-ivory/10')}>{v === 'before' ? 'قبل الإصلاح' : 'بعد الإصلاح'}</Button>)}</div>}
      <Button variant="ghost" size="icon" aria-label="تصغير المخطط" disabled={zoom <= .5} onClick={() => setZoom(z => z - .25)}><ZoomOut /></Button>
      <span className="w-12 text-center text-xs">{Math.round(zoom * 100)}%</span>
      <Button variant="ghost" size="icon" aria-label="تكبير المخطط" disabled={zoom >= 3} onClick={() => setZoom(z => z + .25)}><ZoomIn /></Button>
      <Button variant="ghost" size="icon" aria-label="ملاءمة الصفحة" title="ملاءمة الصفحة" onClick={() => setZoom(1)}><Scan /></Button>
      <Button variant="ghost" size="icon" aria-label="ملء شاشة المخطط" title="ملء الشاشة" onClick={() => { void fullscreen().catch(() => {}); }}><Maximize2 /></Button>
    </div>
    <div ref={area} className="min-h-0 flex-1 overflow-auto p-3" dir="ltr"><div className="flex min-w-fit justify-center"><ClientOnly fallback={<p>جارٍ تحميل المخطط…</p>}><Suspense fallback={<p>جارٍ تحميل المخطط…</p>}><PdfCanvas key={url} url={url} page={1} zoom={zoom} width={fit} onLoad={() => {}} /></Suspense></ClientOnly></div></div>
  </DialogContent>;
}
