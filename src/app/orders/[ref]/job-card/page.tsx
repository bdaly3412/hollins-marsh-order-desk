import { notFound } from 'next/navigation';
import { JobCard } from '@/components/JobCard';
import { listOrderRefs, loadOrder } from '@/lib/orders';

export const instant = false;

export function generateStaticParams() {
  return listOrderRefs().map((ref) => ({ ref }));
}

export default async function JobCardPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!listOrderRefs().includes(ref)) notFound();
  return <JobCard order={loadOrder(ref)} />;
}
