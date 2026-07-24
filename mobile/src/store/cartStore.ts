import { create } from 'zustand';
import * as service from '@/src/api/cart';
import type { Cart } from '@/src/api/types';

type State = {
  cart: Cart | null;
  loading: boolean;
  fetch: () => Promise<void>;
  add: (id: string, qty?: number) => Promise<void>;
  update: (id: string, qty: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  resetLocal: () => void;
};

export const useCartStore = create<State>((set) => ({
  cart: null,
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      set({ cart: await service.getCart() });
    } finally {
      set({ loading: false });
    }
  },
  add: async (id, qty = 1) => set({ cart: await service.addItem(id, qty) }),
  update: async (id, qty) => set({ cart: await service.updateItem(id, qty) }),
  remove: async (id) => set({ cart: await service.removeItem(id) }),
  clear: async () => {
    await service.clearCart();
    set({ cart: { items: [] } });
  },
  resetLocal: () => set({ cart: null }),
}));
