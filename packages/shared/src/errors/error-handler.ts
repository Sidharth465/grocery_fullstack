import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ERROR_CODES } from '../constants/index.js';
import { AppError } from './AppError.js';
import { createLogger } from '../logging/logger.js';

const logger = createLogger('error-handler');

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.id;

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorCode: err.errorCode,
      ...(err.errors ? { errors: err.errors } : {}),
      meta: { requestId },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
      meta: { requestId },
    });
    return;
  }

  logger.error({ err, requestId }, 'Unhandled error');

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    errorCode: ERROR_CODES.INTERNAL_ERROR,
    meta: { requestId },
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorCode: ERROR_CODES.NOT_FOUND,
    meta: { requestId: req.id },
  });
}
