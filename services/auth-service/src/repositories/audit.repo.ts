import { AuditLogModel } from '../models/audit-log.model.js';

export async function writeAuditLog(input: {
  requestId?: string;
  actor: { userId?: string | null; role?: string | null; type: 'USER' | 'SERVICE' | 'SYSTEM' };
  action: string;
  resource: { type: string; id?: string | null };
  outcome: 'SUCCESS' | 'FAILURE';
  reasonCode?: string | null;
  metadata?: Record<string, string>;
}): Promise<void> {
  await AuditLogModel.create({
    timestamp: new Date(),
    requestId: input.requestId ?? null,
    service: 'auth-service',
    actor: {
      userId: input.actor.userId ?? null,
      role: input.actor.role ?? null,
      type: input.actor.type,
    },
    action: input.action,
    resource: {
      type: input.resource.type,
      id: input.resource.id ?? null,
    },
    outcome: input.outcome,
    reasonCode: input.reasonCode ?? null,
    metadata: input.metadata ?? {},
  });
}
