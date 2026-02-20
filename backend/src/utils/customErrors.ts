import { ERROR_CODES, ErrorCode } from '../constants/errorCodes';

/**
 * Base application error class
 * All custom errors should extend this class
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: ErrorCode;
  public readonly isOperational: boolean;
  public readonly details?: any;

  constructor(
    message: string,
    statusCode: number,
    errorCode: ErrorCode,
    isOperational = true,
    details?: any
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error - 400 Bad Request
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, ERROR_CODES.VALIDATION_ERROR, true, details);
  }
}

/**
 * Not Found Error - 404 Not Found
 */
export class NotFoundError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 404, ERROR_CODES.NOT_FOUND, true, details);
  }
}

/**
 * Task Not Found Error - 404 Not Found
 */
export class TaskNotFoundError extends AppError {
  constructor(taskId?: string) {
    const message = taskId 
      ? `Task with ID '${taskId}' not found`
      : 'Task not found';
    super(message, 404, ERROR_CODES.TASK_NOT_FOUND, true, { taskId });
  }
}

/**
 * Unauthorized Error - 401 Unauthorized
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access', errorCode?: ErrorCode, details?: any) {
    super(
      message,
      401,
      errorCode || ERROR_CODES.UNAUTHORIZED,
      true,
      details
    );
  }
}

/**
 * Forbidden Error - 403 Forbidden
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Access forbidden', details?: any) {
    super(message, 403, ERROR_CODES.FORBIDDEN, true, details);
  }
}

/**
 * Internal Server Error - 500 Internal Server Error
 */
export class InternalError extends AppError {
  constructor(message: string = 'Internal server error', details?: any) {
    super(message, 500, ERROR_CODES.INTERNAL_ERROR, false, details);
  }
}
