import { create } from 'zustand';
import { loginApi, logoutApi, me, registerApi } from '@/src/api/auth';
import { clearTokens, getTokens, setTokens } from '@/src/lib/secureStorage';
import { useAddressStore } from '@/src/store/addressStore';
import type { User } from '@/src/api/types';

type State = {
  user: User | null;
  ready: boolean;
  pushToken: string | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (v: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  setPushToken: (token: string | null) => void;
};

export const useAuthStore = create<State>((set) => ({
  user: null,
  ready: false,
  pushToken: null,
  hydrate: async () => {
    const tokens = await getTokens();
    if (!tokens) {
      set({ ready: true });
      return;
    }
    try {
      set({ user: await me() });
      await useAddressStore.getState().refresh();
    } catch {
      await clearTokens();
      set({ user: null });
    } finally {
      set({ ready: true });
    }
  },
  login: async (email, password) => {
    const result = await loginApi(email, password);
    await setTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    set({ user: result.user });
    await useAddressStore.getState().refresh();
  },
  register: async (input) => {
    const result = await registerApi({
      ...input,
      phone: input.phone?.trim() ? input.phone.trim() : undefined,
    });
    await setTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    set({ user: result.user });
    await useAddressStore.getState().refresh();
  },
  logout: async () => {
    const tokens = await getTokens();
    try {
      if (tokens?.refreshToken) await logoutApi(tokens.refreshToken);
    } catch {
      // ignore logout network errors
    } finally {
      await clearTokens();
      useAddressStore.getState().resetLocal();
      set({ user: null });
    }
  },
  setPushToken: (pushToken) => set({ pushToken }),
}));
