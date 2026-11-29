import type { ComponentProps } from 'react';
import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MapLocation } from '@/lib/map-locations';

type Props = { location: MapLocation; label?: string | undefined } & Omit<ComponentProps<typeof Button>, 'children' | 'variant'>;

/** One location row, shared by the location search results and the regulation-update notice so both stay identical. */
export function LocationRow({ location, label, ...props }: Props) {
  return <Button variant="ghost" className="h-auto w-full justify-start gap-3 whitespace-normal px-2 py-3 text-right hover:bg-ivory/10 hover:text-ivory" {...props}>
    <MapPin className="h-4 w-4 shrink-0 text-olive" />
    <span className="min-w-0">
      {label && <span className="mb-1 block text-[11px] text-sand">{label}</span>}
      <span className="block text-sm">قطعة {location.number} — حي {location.district}</span>
      <span className="mt-1 block text-[11px] text-ivory/55">مخطط {location.planNumber} · {location.area} م²{!location.verified && ' · تجريبي'}</span>
    </span>
  </Button>;
}
