import { api, idOf } from './client';
import type { Address, Order, OrderItem, Paginated } from './types';

type RawOrder = Record<string, unknown> & {
  _id?: string;
  id?: string;
  orderNumber?: string;
  status?: string;
  items?: Array<Record<string, unknown>>;
  totals?: {
    subtotal?: number;
    discount?: number;
    tax?: number;
    deliveryFee?: number;
    grandTotal?: number;
  };
  currency?: string;
  deliveryAddress?: Address;
  payment?: { status?: string };
  createdAt?: string;
};

function mapItem(raw: Record<string, unknown>): OrderItem {
  return {
    productId: String(raw.productId ?? ''),
    sku: String(raw.sku ?? ''),
    name: String(raw.name ?? ''),
    quantity: Number(raw.quantity ?? 0),
    unitPrice: Number(raw.unitPrice ?? 0),
    lineTotal: Number(raw.lineTotal ?? 0),
  };
}

function mapOrder(raw: RawOrder): Order {
  return {
    id: idOf(raw),
    orderNumber: raw.orderNumber ? String(raw.orderNumber) : undefined,
    status: String(raw.status ?? 'PLACED'),
    items: (raw.items ?? []).map(mapItem),
    totals: raw.totals
      ? {
          subtotal: Number(raw.totals.subtotal ?? 0),
          discount: Number(raw.totals.discount ?? 0),
          tax: Number(raw.totals.tax ?? 0),
          deliveryFee: Number(raw.totals.deliveryFee ?? 0),
          grandTotal: Number(raw.totals.grandTotal ?? 0),
        }
      : undefined,
    currency: raw.currency ?? 'INR',
    deliveryAddress: raw.deliveryAddress,
    payment: raw.payment,
    createdAt: raw.createdAt,
  };
}

export async function checkout(deliveryAddress: Address) {
  return mapOrder(await api<RawOrder>('/orders/checkout', 'POST', { deliveryAddress }));
}

export async function orders(page = 1, limit = 20) {
  const data = await api<Paginated<RawOrder> | RawOrder[]>(`/orders?page=${page}&limit=${limit}`);
  const items = Array.isArray(data) ? data : data.items ?? [];
  return items.map(mapOrder);
}

export async function order(id: string) {
  return mapOrder(await api<RawOrder>(`/orders/${id}`));
}

export async function cancelOrder(id: string) {
  return mapOrder(await api<RawOrder>(`/orders/${id}/cancel`, 'POST'));
}
