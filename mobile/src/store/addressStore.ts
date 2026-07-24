import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import * as addressApi from '@/src/api/addresses';
import type { Address } from '@/src/api/types';

const SELECTED_KEY = 'freshgo.selectedAddressId';
const LEGACY_KEY = 'freshgo.addresses';

export type SavedAddress = Address & {
  id: string;
  label: string;
  isDefault?: boolean;
};

type State = {
  addresses: SavedAddress[];
  selectedId: string | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  add: (address: Omit<SavedAddress, 'id'>) => Promise<SavedAddress>;
  update: (id: string, patch: Partial<SavedAddress>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  select: (id: string) => void;
  setDefault: (id: string) => Promise<void>;
  selected: () => SavedAddress | null;
  resetLocal: () => void;
};

async function rememberSelected(selectedId: string | null) {
  if (selectedId) await AsyncStorage.setItem(SELECTED_KEY, selectedId);
  else await AsyncStorage.removeItem(SELECTED_KEY);
}

async function migrateLegacyIfNeeded(remoteEmpty: boolean) {
  if (!remoteEmpty) return;
  const legacyRaw = await AsyncStorage.getItem(LEGACY_KEY);
  if (!legacyRaw) return;
  try {
    const parsed = JSON.parse(legacyRaw) as { addresses?: SavedAddress[] };
    for (const a of parsed.addresses ?? []) {
      await addressApi.createAddress({
        label: (['Home', 'Work', 'Other'].includes(a.label)
          ? a.label
          : 'Home') as 'Home' | 'Work' | 'Other',
        name: a.name,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: a.country || 'IN',
        isDefault: Boolean(a.isDefault),
      });
    }
    await AsyncStorage.removeItem(LEGACY_KEY);
  } catch {
    // ignore migration errors
  }
}

export const useAddressStore = create<State>((set, get) => ({
  addresses: [],
  selectedId: null,
  hydrated: false,

  hydrate: async () => {
    try {
      await get().refresh();
    } catch {
      const selectedId = await AsyncStorage.getItem(SELECTED_KEY);
      set({ addresses: [], selectedId, hydrated: true });
    }
  },

  refresh: async () => {
    let addresses = await addressApi.listAddresses();
    await migrateLegacyIfNeeded(addresses.length === 0);
    if (addresses.length === 0) {
      addresses = await addressApi.listAddresses();
    }

    const savedSelected = await AsyncStorage.getItem(SELECTED_KEY);
    const selectedId =
      (savedSelected && addresses.some((a) => a.id === savedSelected)
        ? savedSelected
        : null) ??
      addresses.find((a) => a.isDefault)?.id ??
      addresses[0]?.id ??
      null;

    set({ addresses, selectedId, hydrated: true });
    await rememberSelected(selectedId);
  },

  add: async (address) => {
    const created = await addressApi.createAddress({
      label: address.label || 'Home',
      name: address.name,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country || 'IN',
      isDefault: address.isDefault,
    });
    await get().refresh();
    set({ selectedId: created.id });
    await rememberSelected(created.id);
    return get().addresses.find((a) => a.id === created.id) ?? created;
  },

  update: async (id, patch) => {
    await addressApi.updateAddress(id, patch);
    await get().refresh();
  },

  remove: async (id) => {
    await addressApi.deleteAddress(id);
    const selectedId = get().selectedId === id ? null : get().selectedId;
    await rememberSelected(selectedId);
    set({ selectedId });
    await get().refresh();
  },

  select: (id) => {
    set({ selectedId: id });
    void rememberSelected(id);
  },

  setDefault: async (id) => {
    await addressApi.setDefaultAddress(id);
    set({ selectedId: id });
    await rememberSelected(id);
    await get().refresh();
  },

  selected: () => {
    const { addresses, selectedId } = get();
    if (selectedId) return addresses.find((a) => a.id === selectedId) ?? null;
    return addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  },

  resetLocal: () => set({ addresses: [], selectedId: null, hydrated: false }),
}));
