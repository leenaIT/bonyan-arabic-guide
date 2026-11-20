import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Shared presentation for the two workspace review journeys; findings stay independent. */
export function RegulatoryResultCard({ title, status, tone = 'warn', selected = false, onSelect, disabled = false, children, references }: {
  title: string; status: string; tone?: 'warn' | 'bad' | 'ok'; selected?: boolean;
  onSelect?: (() => void) | undefined; disabled?: boolean; children: ReactNode; references: ReactNode;
}) {
  const Icon = tone === 'ok' ? CheckCircle2 : tone === 'bad' ? AlertTriangle : Info;
  const heading = <><Icon className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1">{title}</span></>;
  return <article data-result-card className={cn('rounded-lg border border-ivory/10 bg-ivory/5 p-3 text-xs leading-relaxed', selected && 'border-bad ring-2 ring-bad/20')}>
    <h3 className="mb-2 font-semibold">{onSelect ? <Button variant="ghost" disabled={disabled} aria-pressed={selected} onClick={onSelect} className="h-auto w-full justify-start whitespace-normal p-0 text-right text-xs hover:bg-transparent">{heading}</Button> : <span className="flex items-start gap-2">{heading}</span>}</h3>
    <div className="space-y-2">{children}</div>
    <p className={cn('mt-2 flex items-center gap-1 font-semibold', tone === 'ok' ? 'text-ok' : tone === 'bad' ? 'text-bad' : 'text-warn')}><Icon className="h-3.5 w-3.5" />{status}</p>
    <div className="mt-3 space-y-1 border-t border-ivory/10 pt-2 text-ivory/60">{references}</div>
  </article>;
}

export function ResultReferenceButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <Button variant="ghost" size="sm" className="h-auto w-full justify-start whitespace-normal p-1 text-right text-xs leading-relaxed text-sand" onClick={onClick}>{children}</Button>;
}