import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const key = 'freshgo.tokens';
export type Tokens = { accessToken: string; refreshToken: string };
const storage = Platform.OS === 'web'
  ? { get: (k: string) => AsyncStorage.getItem(k), set: (k: string, v: string) => AsyncStorage.setItem(k, v), del: (k: string) => AsyncStorage.removeItem(k) }
  : { get: (k: string) => SecureStore.getItemAsync(k), set: (k: string, v: string) => SecureStore.setItemAsync(k, v), del: (k: string) => SecureStore.deleteItemAsync(k) };
export async function getTokens(): Promise<Tokens | null> { const raw = await storage.get(key); return raw ? JSON.parse(raw) as Tokens : null; }
export async function setTokens(tokens: Tokens) { await storage.set(key, JSON.stringify(tokens)); }
export async function clearTokens() { await storage.del(key); }
