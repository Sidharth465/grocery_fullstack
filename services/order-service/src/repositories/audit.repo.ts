import { AuditLogModel } from '../models/order.models.js';
export function writeAuditLog(action: string, orderId: string, userId: string, requestId: string): Promise<unknown> {
  return AuditLogModel.create({ requestId, actor: { userId, type: 'USER' }, action, resource: { type: 'Order', id: orderId }, outcome: 'SUCCESS' });
}
