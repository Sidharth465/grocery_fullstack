import { api, idOf } from './client';
import type { Address } from './types';

export type SavedAddressDto = Address & {
  id: string;
  label: string;
  isDefault?: boolean;
};

type Raw = Record<string, unknown> & {
  _id?: string;
  id?: string;
  label?: string;
  name?: string;
  phone?: string;
  line1?: string;
  line2?: string | null;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  isDefault?: boolean;
};

function mapAddress(raw: Raw): SavedAddressDto {
  return {
    id: idOf(raw),
    label: String(raw.label ?? 'Home'),
    name: String(raw.name ?? ''),
    phone: String(raw.phone ?? ''),
    line1: String(raw.line1 ?? ''),
    line2: raw.line2 ? String(raw.line2) : undefined,
    city: String(raw.city ?? ''),
    state: String(raw.state ?? ''),
    postalCode: String(raw.postalCode ?? ''),
    country: String(raw.country ?? 'IN'),
    isDefault: Boolean(raw.isDefault),
  };
}

export type AddressPayload = Omit<SavedAddressDto, 'id'>;

export async function listAddresses() {
  const data = await api<Raw[]>('/addresses');
  return (Array.isArray(data) ? data : []).map(mapAddress);
}

export async function createAddress(body: AddressPayload) {
  return mapAddress(await api<Raw>('/addresses', 'POST', body));
}

export async function updateAddress(id: string, body: Partial<AddressPayload>) {
  return mapAddress(await api<Raw>(`/addresses/${id}`, 'PATCH', body));
}

export async function deleteAddress(id: string) {
  await api<unknown>(`/addresses/${id}`, 'DELETE');
}

export async function setDefaultAddress(id: string) {
  return mapAddress(await api<Raw>(`/addresses/${id}/default`, 'POST'));
}
