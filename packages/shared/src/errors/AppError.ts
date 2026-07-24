import { ERROR_CODES, type ErrorCode } from '../constants/index.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: ErrorCode | string;
  public readonly isOperational: boolean;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    statusCode = 500,
    errorCode: ErrorCode | string = ERROR_CODES.INTERNAL_ERROR,
    errors?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', errorCode: ErrorCode | string = ERROR_CODES.BAD_REQUEST) {
    super(message, 400, errorCode);
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    errors?: Array<{ field: string; message: string }>,
  ) {
    super(message, 400, ERROR_CODES.VALIDATION_ERROR, errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', errorCode: ErrorCode | string = ERROR_CODES.UNAUTHORIZED) {
    super(message, 401, errorCode);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', errorCode: ErrorCode | string = ERROR_CODES.FORBIDDEN) {
    super(message, 403, errorCode);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', errorCode: ErrorCode | string = ERROR_CODES.NOT_FOUND) {
    super(message, 404, errorCode);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflict', errorCode: ErrorCode | string = ERROR_CODES.CONFLICT) {
    super(message, 409, errorCode);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429, ERROR_CODES.RATE_LIMITED);
  }
}
