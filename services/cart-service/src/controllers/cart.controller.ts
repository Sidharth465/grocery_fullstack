import type { Request, Response } from 'express';
import { sendSuccess, ValidationError } from '@grocery/shared';
import { cartService } from '../services/cart.service.js';
import { addItemSchema, quantitySchema } from '../validators/cart.validators.js';
function parse<T>(schema: { safeParse(value: unknown): { success: boolean; data?: T; error?: { issues: Array<{ path: (string | number)[]; message: string }> } } }, value: unknown): T { const r = schema.safeParse(value); if (!r.success) throw new ValidationError('Validation failed', r.error!.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))); return r.data!; }
export class CartController {
  get = async (req: Request, res: Response) => sendSuccess(res, await cartService.get(req.user!.sub, req.id), 'Cart fetched');
  add = async (req: Request, res: Response) => { const data = parse(addItemSchema, req.body); sendSuccess(res, await cartService.add(req.user!.sub, data.productId, data.quantity, req.id), 'Item added'); };
  update = async (req: Request, res: Response) => { const data = parse(quantitySchema, req.body); sendSuccess(res, await cartService.setQuantity(req.user!.sub, req.params.productId!, data.quantity, req.id), 'Cart updated'); };
  remove = async (req: Request, res: Response) => sendSuccess(res, await cartService.remove(req.user!.sub, req.params.productId!, req.id), 'Item removed');
  clear = async (req: Request, res: Response) => sendSuccess(res, await cartService.clear(req.user!.sub), 'Cart cleared');
  summary = async (req: Request, res: Response) => sendSuccess(res, await cartService.summary(req.user!.sub!, req.id), 'Cart summary fetched');
  internalClear = async (req: Request, res: Response) => sendSuccess(res, await cartService.clear(req.params.userId!), 'Cart cleared');
}
export const cartController = new CartController();
