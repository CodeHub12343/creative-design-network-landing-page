import type { Metadata } from 'next';

import { Screen } from '@/components/layout/Screen';
import { WorkShowcase } from '@/components/sections/WorkShowcase';

export const metadata: Metadata = {
  title: 'Our work',
  description:
    'Projects appear here once they are live and the client has cleared them. Nothing on this page is invented.',
};

export default function WorkPage() {
  return (
    <Screen>
      <WorkShowcase />
    </Screen>
  );
}
