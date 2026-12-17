import { notFound } from 'next/navigation';
import { OrderView } from '@/components/OrderView';
import { listOrderRefs, loadOrder } from '@/lib/orders';

export const instant = false;

export function generateStaticParams() {
  return listOrderRefs().map((ref) => ({ ref }));
}

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!listOrderRefs().includes(ref)) notFound();
  return <OrderView order={loadOrder(ref)} />;
}
