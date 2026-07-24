import { api, idOf } from './client';
import type { AuthResponse, User } from './types';

function mapUser(raw: Record<string, unknown>): User {
  return {
    id: idOf(raw as { id?: string; _id?: string }),
    email: String(raw.email ?? ''),
    firstName: String(raw.firstName ?? ''),
    lastName: String(raw.lastName ?? ''),
    phone: (raw.phone as string | null | undefined) ?? null,
    role: raw.role ? String(raw.role) : undefined,
  };
}

function mapAuth(raw: AuthResponse & { user: Record<string, unknown> }): AuthResponse {
  return {
    ...raw,
    user: mapUser(raw.user as unknown as Record<string, unknown>),
  };
}

export async function loginApi(email: string, password: string) {
  const data = await api<AuthResponse & { user: Record<string, unknown> }>('/auth/login', 'POST', {
    email,
    password,
  });
  return mapAuth(data);
}

export async function registerApi(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}) {
  const data = await api<AuthResponse & { user: Record<string, unknown> }>(
    '/auth/register',
    'POST',
    input,
  );
  return mapAuth(data);
}

export async function me() {
  const data = await api<Record<string, unknown>>('/auth/me');
  return mapUser(data);
}

export async function updateMe(input: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>) {
  const data = await api<Record<string, unknown>>('/auth/me', 'PATCH', input);
  return mapUser(data);
}

export const logoutApi = (refreshToken: string) =>
  api<{ loggedOut: boolean }>('/auth/logout', 'POST', { refreshToken });
