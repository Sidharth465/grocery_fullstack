import { AuditLogModel } from '../models/catalog.models.js';
export function writeAuditLog(action: string, id: string | null, requestId?: string, actor?: string): Promise<unknown> {
  return AuditLogModel.create({ requestId: requestId ?? null, actor: { userId: actor ?? null, type: actor ? 'USER' : 'SERVICE' }, action, resource: { type: 'Product', id }, outcome: 'SUCCESS' });
}
