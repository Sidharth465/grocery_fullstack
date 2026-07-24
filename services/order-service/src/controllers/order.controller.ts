import type { Request, Response } from 'express';
import { sendSuccess, ValidationError } from '@grocery/shared';
import { orderService } from '../services/order.service.js';
import { checkoutSchema, statusSchema } from '../validators/order.validators.js';
function parse<T>(schema: { safeParse(value: unknown): { success: boolean; data?: T; error?: { issues: Array<{ path: (string | number)[]; message: string }> } } }, value: unknown): T { const r = schema.safeParse(value); if (!r.success) throw new ValidationError('Validation failed', r.error!.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))); return r.data!; }
const pagination = (req: Request) => ({ page: Math.max(1, Number(req.query.page) || 1), limit: Math.min(100, Math.max(1, Number(req.query.limit) || 20)) });
export class OrderController {
  checkout = async (req: Request, res: Response) => sendSuccess(res, await orderService.checkout(req.user!.sub, parse(checkoutSchema, req.body).deliveryAddress, req.id!), 'Order placed', 201);
  list = async (req: Request, res: Response) => { const { page, limit } = pagination(req); sendSuccess(res, await orderService.list(req.user!.sub, page, limit), 'Orders fetched'); };
  get = async (req: Request, res: Response) => sendSuccess(res, await orderService.get(req.params.id!, req.user!.sub, req.user!.role === 'ADMIN'), 'Order fetched');
  listAll = async (req: Request, res: Response) => { const { page, limit } = pagination(req); sendSuccess(res, await orderService.list(req.user!.sub, page, limit, true), 'Orders fetched'); };
  status = async (req: Request, res: Response) => sendSuccess(res, await orderService.status(req.params.id!, parse(statusSchema, req.body).status, req.user!.sub, req.id!), 'Order status updated');
  cancel = async (req: Request, res: Response) => sendSuccess(res, await orderService.cancel(req.params.id!, req.user!.sub, req.id!), 'Order cancelled');
}
export const orderController = new OrderController();
