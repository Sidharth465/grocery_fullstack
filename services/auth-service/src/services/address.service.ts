import { NotFoundError } from '@grocery/shared';
import type { AddressDocument } from '../models/address.model.js';
import { addressRepository, type AddressInput } from '../repositories/address.repo.js';

function toDto(doc: AddressDocument) {
  return {
    id: doc._id.toString(),
    label: doc.label,
    name: doc.name,
    phone: doc.phone,
    line1: doc.line1,
    line2: doc.line2 ?? null,
    city: doc.city,
    state: doc.state,
    postalCode: doc.postalCode,
    country: doc.country,
    isDefault: Boolean(doc.isDefault),
  };
}

export class AddressService {
  async list(userId: string) {
    const items = await addressRepository.listByUser(userId);
    return items.map(toDto);
  }

  async create(userId: string, data: AddressInput) {
    const count = await addressRepository.countByUser(userId);
    const makeDefault = data.isDefault === true || count === 0;
    if (makeDefault) await addressRepository.clearDefault(userId);
    const created = await addressRepository.create(userId, {
      ...data,
      isDefault: makeDefault,
    });
    return toDto(created);
  }

  async update(userId: string, id: string, data: Partial<AddressInput>) {
    const existing = await addressRepository.findByIdForUser(userId, id);
    if (!existing) throw new NotFoundError('Address not found');

    if (data.isDefault === true) {
      await addressRepository.clearDefault(userId);
    }

    const updated = await addressRepository.update(userId, id, {
      ...data,
      ...(data.line2 !== undefined ? { line2: data.line2 || null } : {}),
    });
    if (!updated) throw new NotFoundError('Address not found');
    return toDto(updated);
  }

  async remove(userId: string, id: string) {
    const deleted = await addressRepository.delete(userId, id);
    if (!deleted) throw new NotFoundError('Address not found');

    if (deleted.isDefault) {
      const remaining = await addressRepository.listByUser(userId);
      if (remaining[0]) {
        await addressRepository.setDefault(userId, remaining[0]._id.toString());
      }
    }
    return { deleted: true };
  }

  async setDefault(userId: string, id: string) {
    const updated = await addressRepository.setDefault(userId, id);
    if (!updated) throw new NotFoundError('Address not found');
    return toDto(updated);
  }
}

export const addressService = new AddressService();
