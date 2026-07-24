import type { Response } from 'express';
import type { ApiSuccessResponse } from '../types/index.js';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode = 200,
  meta?: Record<string, unknown>,
): void {
  const body: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    meta: {
      requestId: res.req.id,
      ...meta,
    },
  };
  res.status(statusCode).json(body);
}
