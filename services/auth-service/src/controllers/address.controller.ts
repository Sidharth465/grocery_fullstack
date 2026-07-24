import type { Request, Response } from 'express';
import { sendSuccess, ValidationError } from '@grocery/shared';
import { addressService } from '../services/address.service.js';
import { addressBodySchema, addressUpdateSchema } from '../validators/address.validators.js';

function parseOrThrow<T>(schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: { issues: Array<{ path: (string | number)[]; message: string }> } } }, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError(
      'Validation failed',
      parsed.error.issues.map((i) => ({
        field: i.path.join('.') || 'body',
        message: i.message,
      })),
    );
  }
  return parsed.data;
}

export class AddressController {
  list = async (req: Request, res: Response) => {
    const items = await addressService.list(req.user!.sub);
    sendSuccess(res, items, 'Addresses fetched');
  };

  create = async (req: Request, res: Response) => {
    const data = parseOrThrow(addressBodySchema, req.body);
    const item = await addressService.create(req.user!.sub, data);
    sendSuccess(res, item, 'Address created', 201);
  };

  update = async (req: Request, res: Response) => {
    const data = parseOrThrow(addressUpdateSchema, req.body);
    const item = await addressService.update(req.user!.sub, String(req.params.id), data);
    sendSuccess(res, item, 'Address updated');
  };

  remove = async (req: Request, res: Response) => {
    const result = await addressService.remove(req.user!.sub, String(req.params.id));
    sendSuccess(res, result, 'Address removed');
  };

  setDefault = async (req: Request, res: Response) => {
    const item = await addressService.setDefault(req.user!.sub, String(req.params.id));
    sendSuccess(res, item, 'Default address updated');
  };
}

export const addressController = new AddressController();
