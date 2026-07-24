import { api, idOf } from './client';
import type { Cart, CartItem } from './types';

type RawCart = {
  id?: string;
  _id?: string;
  userId?: string;
  currency?: string;
  version?: number;
  subtotal?: number;
  items?: Array<{
    productId: string;
    sku: string;
    quantity: number;
    name?: string;
    unitPrice?: number;
    lineTotal?: number;
    stock?: number;
    images?: string[];
    imageUrl?: string | null;
  }>;
};

function mapCart(raw: RawCart): Cart {
  const items: CartItem[] = (raw.items ?? []).map((item) => {
    const images = Array.isArray(item.images) ? item.images.map(String) : [];
    return {
      productId: String(item.productId),
      sku: String(item.sku),
      quantity: Number(item.quantity),
      name: item.name,
      unitPrice: item.unitPrice == null ? undefined : Number(item.unitPrice),
      lineTotal: item.lineTotal == null ? undefined : Number(item.lineTotal),
      stock: item.stock == null ? undefined : Number(item.stock),
      images,
      imageUrl: item.imageUrl ?? images[0] ?? null,
    };
  });
  const subtotal =
    raw.subtotal ??
    items.reduce((sum, item) => sum + (item.lineTotal ?? (item.unitPrice ?? 0) * item.quantity), 0);

  return {
    id: idOf(raw),
    userId: raw.userId ? String(raw.userId) : undefined,
    items,
    currency: raw.currency ?? 'INR',
    version: raw.version,
    subtotal,
  };
}

export async function getCart() {
  return mapCart(await api<RawCart>('/cart'));
}

export async function addItem(productId: string, quantity: number) {
  return mapCart(await api<RawCart>('/cart/items', 'POST', { productId, quantity }));
}

export async function updateItem(productId: string, quantity: number) {
  return mapCart(await api<RawCart>(`/cart/items/${productId}`, 'PATCH', { quantity }));
}

export async function removeItem(productId: string) {
  return mapCart(await api<RawCart>(`/cart/items/${productId}`, 'DELETE'));
}

export async function clearCart() {
  await api<unknown>('/cart', 'DELETE');
}
