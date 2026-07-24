import { ConflictError, ERROR_CODES, ForbiddenError, NotFoundError } from '@grocery/shared';
import { ORDER_STATUSES } from '../models/order.models.js';
import { orderRepository } from '../repositories/order.repo.js';
import { writeAuditLog } from '../repositories/audit.repo.js';
import { config } from '../config/index.js';
type CartSummary = { id: string; items: Array<{ productId: string; sku: string; name: string; quantity: number; unitPrice: number; lineTotal: number; stock: number }>; subtotal: number; currency: string };
const headers = (requestId: string, userId?: string) => ({ 'x-internal-key': config.INTERNAL_API_KEY, 'x-request-id': requestId, ...(userId ? { 'x-user-id': userId } : {}), 'content-type': 'application/json' });
async function response<T>(url: string, init: RequestInit): Promise<T> { const r = await fetch(url, init); const body = await r.json().catch(() => ({})) as { data?: T; message?: string; errorCode?: string }; if (!r.ok) throw new ConflictError(body.message ?? 'Service request failed', body.errorCode ?? ERROR_CODES.INSUFFICIENT_STOCK); return body.data as T; }
const transitions: Record<string, string[]> = { PLACED: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PACKED', 'CANCELLED'], PACKED: ['OUT_FOR_DELIVERY', 'CANCELLED'], OUT_FOR_DELIVERY: ['DELIVERED'], DELIVERED: [], CANCELLED: [] };
export class OrderService {
  private async cartSummary(userId: string, requestId: string) { return response<CartSummary>(`${config.CART_SERVICE_URL}/cart/summary`, { headers: headers(requestId, userId) }); }
  private async stock(items: Array<{ productId: string; quantity: number }>, requestId: string, action: 'decrement-stock' | 'restock') { return response<unknown>(`${config.PRODUCT_SERVICE_URL}/products/internal/${action}`, { method: 'POST', headers: headers(requestId), body: JSON.stringify({ items }) }); }
  async checkout(userId: string, deliveryAddress: Record<string, unknown>, requestId: string) {
    const cart = await this.cartSummary(userId, requestId); if (!cart.items.length) throw new ConflictError('Cart is empty');
    for (const item of cart.items) { const live = await response<{ stock: number; isActive: boolean }>(`${config.PRODUCT_SERVICE_URL}/products/${item.productId}/stock`, { headers: headers(requestId) }); if (!live.isActive || live.stock < item.quantity) throw new ConflictError('Insufficient stock', ERROR_CODES.INSUFFICIENT_STOCK); }
    const items = cart.items.map(({ productId, quantity }) => ({ productId, quantity })); await this.stock(items, requestId, 'decrement-stock');
    try {
      const order = await orderRepository.create({ orderNumber: `GRD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, userId, sourceCartId: cart.id, status: 'PLACED', items: cart.items.map(({ productId, sku, name, quantity, unitPrice, lineTotal }) => ({ productId, sku, name, quantity, unitPrice, lineTotal })), totals: { subtotal: cart.subtotal, discount: 0, tax: 0, deliveryFee: 0, grandTotal: cart.subtotal }, currency: cart.currency, deliveryAddress, payment: { status: 'COD', provider: null, paymentId: null } });
      try { await response<unknown>(`${config.CART_SERVICE_URL}/cart/internal/${userId}`, { method: 'DELETE', headers: headers(requestId) }); } catch { /* order remains valid; cart clear can be retried */ }
      void writeAuditLog('ORDER_CHECKED_OUT', order._id.toString(), userId, requestId); return order;
    } catch (err) { try { await this.stock(items, requestId, 'restock'); } catch { /* preserve original creation failure */ } throw err; }
  }
  async list(userId: string, page: number, limit: number, admin = false) { const r = admin ? await orderRepository.listAll(page, limit) : await orderRepository.listUser(userId, page, limit); return { ...r, pagination: { page, limit, total: r.total, totalPages: Math.ceil(r.total / limit) } }; }
  async get(id: string, requester: string, admin: boolean) { const order = await orderRepository.find(id); if (!order) throw new NotFoundError('Order not found', ERROR_CODES.ORDER_NOT_FOUND); if (!admin && order.userId.toString() !== requester) throw new ForbiddenError('Order does not belong to you'); return order; }
  async status(id: string, status: (typeof ORDER_STATUSES)[number], actor: string, requestId: string) { const order = await this.get(id, actor, true); if (!transitions[order.status]?.includes(status)) throw new ConflictError('Invalid order status transition', ERROR_CODES.INVALID_ORDER_STATUS); const updated = await orderRepository.updateStatus(id, status); void writeAuditLog('ORDER_STATUS_UPDATED', id, actor, requestId); return updated; }
  async cancel(id: string, userId: string, requestId: string) { const order = await this.get(id, userId, false); if (!['PLACED', 'CONFIRMED'].includes(order.status)) throw new ConflictError('Order cannot be cancelled', ERROR_CODES.INVALID_ORDER_STATUS); await this.stock(order.items.map((i) => ({ productId: i.productId.toString(), quantity: Number(i.quantity) })), requestId, 'restock'); const updated = await orderRepository.updateStatus(id, 'CANCELLED'); void writeAuditLog('ORDER_CANCELLED', id, userId, requestId); return updated; }
}
export const orderService = new OrderService();
