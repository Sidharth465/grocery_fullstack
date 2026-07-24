import type { Product } from '@/src/api/types';

/**
 * Holds the tapped product so the detail screen can mount shared-element
 * views on the first frame (before the network fetch finishes).
 * Without this, SET never runs because the destination starts as a spinner.
 */
let preview: Product | null = null;

export function setProductPreview(product: Product) {
  preview = product;
}

export function getProductPreview(id: string): Product | undefined {
  if (preview?.id === id) return preview;
  return undefined;
}

export function clearProductPreview() {
  preview = null;
}
