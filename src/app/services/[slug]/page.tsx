import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Screen } from '@/components/layout/Screen';
import { ServiceDetailView } from '@/components/order/ServiceDetailView';
import { getService, services } from '@/config/pricing';

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: 'Service not found' };

  return {
    title: service.name,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);

  if (!service) notFound();

  return (
    <Screen header={false}>
      <ServiceDetailView service={service} />
    </Screen>
  );
}
