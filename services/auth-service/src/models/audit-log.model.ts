import { Schema, model } from 'mongoose';

const auditLogSchema = new Schema(
  {
    timestamp: { type: Date, default: Date.now, required: true },
    requestId: { type: String, default: null },
    service: { type: String, required: true, default: 'auth-service' },
    actor: {
      userId: { type: Schema.Types.ObjectId, default: null },
      role: { type: String, default: null },
      type: { type: String, enum: ['USER', 'SERVICE', 'SYSTEM'], required: true },
    },
    action: { type: String, required: true },
    resource: {
      type: { type: String, required: true },
      id: { type: String, default: null },
    },
    outcome: { type: String, enum: ['SUCCESS', 'FAILURE'], required: true },
    reasonCode: { type: String, default: null },
    metadata: { type: Map, of: String, default: {} },
  },
  { timestamps: false },
);

auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ 'actor.userId': 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

export const AuditLogModel = model('AuditLog', auditLogSchema);
