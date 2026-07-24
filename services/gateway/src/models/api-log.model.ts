import { Schema, model } from 'mongoose';
import type { ApiLogDocument } from '@grocery/shared';

const apiLogSchema = new Schema<ApiLogDocument>(
  {
    requestId: { type: String, index: true },
    timestamp: { type: Date, required: true, default: Date.now, index: true },
    service: { type: String, required: true, index: true },
    route: { type: String, required: true },
    method: { type: String, required: true },
    statusCode: { type: Number, required: true },
    durationMs: { type: Number, required: true },
    success: { type: Boolean, required: true },
    userId: { type: String, default: null },
    role: { type: String, default: null },
    ipHash: { type: String, default: null },
    userAgent: { type: String, default: null },
    errorCode: { type: String, default: null },
  },
  { timestamps: false },
);

apiLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });
apiLogSchema.index({ service: 1, timestamp: -1 });

export const ApiLogModel = model<ApiLogDocument>('ApiLog', apiLogSchema);
