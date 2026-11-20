import { createFileRoute, redirect } from '@tanstack/react-router';
import { seo } from '@/lib/seo';
export const Route = createFileRoute('/welcome')({
  head: () => seo('الترحيب ببنيان', 'ابدأ رحلتك من أرضك إلى مشروع متوافق مع بنيان.'),
  beforeLoad: () => { throw redirect({ to: '/' }); },
});
