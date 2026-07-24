import { api, idOf } from './client';
import type { Category, Product } from './types';

type Raw = Record<string, unknown> & { _id?: string; id?: string; images?: string[] };

function mapProduct(raw: Raw): Product {
  const images = Array.isArray(raw.images) ? raw.images.map(String) : [];
  return {
    id: idOf(raw),
    sku: raw.sku ? String(raw.sku) : undefined,
    name: String(raw.name ?? ''),
    description: raw.description ? String(raw.description) : '',
    price: Number(raw.price ?? 0),
    mrp: raw.mrp == null ? null : Number(raw.mrp),
    unit: raw.unit ? String(raw.unit) : undefined,
    unitSize: raw.unitSize == null ? undefined : Number(raw.unitSize),
    stock: Number(raw.stock ?? 0),
    images,
    imageUrl: images[0],
    categoryId: raw.categoryId ? String(raw.categoryId) : undefined,
    isActive: raw.isActive !== false,
  };
}

function mapCategory(raw: Raw): Category {
  const rawName = String(raw.name ?? '').trim();
  // Smoke-test seeds used names like "Dairy-1784693077" — show the human part.
  const cleaned = rawName.replace(/-\d{8,}$/u, '').trim();
  return {
    id: idOf(raw),
    name: cleaned || rawName || 'Category',
    slug: raw.slug ? String(raw.slug).replace(/-\d{8,}$/u, '') : undefined,
    description: raw.description ? String(raw.description) : undefined,
    imageUrl: (raw.imageUrl as string | null | undefined) ?? null,
  };
}

const query = (p: Record<string, string | number | boolean | undefined>) => {
  const s = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v !== undefined && v !== '') s.set(k, String(v));
  });
  const q = s.toString();
  return q ? `?${q}` : '';
};

export async function products(params: Record<string, string | number | boolean | undefined> = {}) {
  const data = await api<{ items: Raw[] } | Raw[]>(`/products${query(params)}`);
  const items = Array.isArray(data) ? data : data.items ?? [];
  return items.map(mapProduct);
}

export async function product(id: string) {
  const data = await api<Raw>(`/products/${id}`);
  return mapProduct(data);
}

export async function categories() {
  const data = await api<Raw[] | { items: Raw[] }>('/categories');
  const items = Array.isArray(data) ? data : data.items ?? [];
  return items
    .map(mapCategory)
    .filter((c) => Boolean(c.id) && Boolean(c.name) && c.name !== 'Category');
}
