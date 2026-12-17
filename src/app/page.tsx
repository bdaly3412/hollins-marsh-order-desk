import { OrderDesk } from '@/components/OrderDesk';
import { loadAllOrders } from '@/lib/orders';

export default function Home() {
  return <OrderDesk orders={loadAllOrders()} />;
}
